import React, { useState, useEffect, useMemo } from 'react';
import { onAuthStateChanged, signInAnonymously, signInWithCustomToken, updateProfile } from 'firebase/auth';
import { collection, addDoc, getDocs, doc, setDoc, onSnapshot, serverTimestamp, writeBatch, increment } from 'firebase/firestore';
import { auth, db, appId } from './firebase';
import { BACKGROUNDS } from './constants/backgrounds';
import { QUESTION_BANK } from './constants/questions';
import { TRANSLATIONS } from './constants/translations';
import LoadingSpinner from './components/LoadingSpinner';
import WelcomeView from './components/WelcomeView';
import MenuView from './components/MenuView';
import QuizView from './components/QuizView';
import ResultsView from './components/ResultsView';
import ReviewView from './components/ReviewView';
import LeaderboardView from './components/LeaderboardView';
import ProfileView from './components/ProfileView';
import { Moon, User } from 'lucide-react';

export default function ArabianNightsQuiz() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('welcome'); 
  const [lang, setLang] = useState('en'); // en, ar
  
  // Quiz State
  const [currentQuestions, setCurrentQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]); 
  const [quizConfig, setQuizConfig] = useState({ category: 'All', difficulty: 'All' });
  
  // Feedback State
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  
  // Data State
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [userName, setUserName] = useState('');
  const [dbQuestions, setDbQuestions] = useState([]); 
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [userStats, setUserStats] = useState(null); 


    // --- Auth & Init ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setUserName(currentUser.displayName || 'Traveler');
      } else {
        // If no user, attempt anonymous sign-in
        signInAnonymously(auth).catch(error => console.error("Anonymous sign-in failed", error));
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // --- Data Fetching ---
  useEffect(() => {
    if (!user) return;

    const qLeaderboard = collection(db, 'artifacts', appId, 'public', 'data', 'leaderboard');
    const unsubscribeLeaderboard = onSnapshot(qLeaderboard, (snapshot) => {
      const scores = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      scores.sort((a, b) => b.score - a.score || b.timestamp - a.timestamp);
      setLeaderboardData(scores);
    }, (err) => console.error("Leaderboard fetch error:", err));

    const userStatsRef = doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'stats');
    const unsubscribeStats = onSnapshot(userStatsRef, (doc) => {
      if (doc.exists()) setUserStats(doc.data());
      else setUserStats({ totalXp: 0, categoryCounts: {} });
    });

    const initQuestions = async () => {
      try {
        const questionsRef = collection(db, 'artifacts', appId, 'public', 'data', 'questions');
        const snapshot = await getDocs(questionsRef);
        if (snapshot.empty) {
          const batch = writeBatch(db);
          QUESTION_BANK.forEach((q) => {
            const newDocRef = doc(questionsRef);
            batch.set(newDocRef, q);
          });
          await batch.commit();
          setDbQuestions(QUESTION_BANK);
        } else {
          const fetchedQuestions = snapshot.docs.map(d => d.data());
          setDbQuestions(fetchedQuestions);
        }
      } catch (e) {
        setDbQuestions(QUESTION_BANK); 
      }
    };

    initQuestions();
    return () => { unsubscribeLeaderboard(); unsubscribeStats(); };
  }, [user]);

  // --- Logic: Start Quiz ---
  const startQuiz = () => {
    const sourceData = dbQuestions.length > 0 ? dbQuestions : QUESTION_BANK;
    let filtered = sourceData.filter(q => {
      const catMatch = quizConfig.category === 'All' || q.category === quizConfig.category;
      const diffMatch = quizConfig.difficulty === 'All' || q.difficulty === quizConfig.difficulty;
      return catMatch && diffMatch;
    });

    filtered = filtered.sort(() => 0.5 - Math.random()).slice(0, 20);
    
    if (filtered.length === 0) {
      alert("No questions match these filters! Try 'All'.");
      return;
    }

    setCurrentQuestions(filtered);
    setCurrentQuestionIndex(0);
    setScore(0);
    setUserAnswers([]);
    setIsAnswered(false);
    setSelectedOption(null);
    setView('quiz');
  };

  // --- Logic: Answer Handling ---
  const handleAnswer = (option) => {
    if (isAnswered) return;
    
    setSelectedOption(option);
    setIsAnswered(true);
    
    const currentQ = currentQuestions[currentQuestionIndex];
    const isCorrect = option === currentQ.correct;
    
    if (isCorrect) {
      setScore(s => s + 10);
    }

    const answerRecord = { question: currentQ, selected: option, isCorrect: isCorrect };
    setUserAnswers(prev => [...prev, answerRecord]);
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < currentQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setIsAnswered(false);
      setSelectedOption(null);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    setView('results');
    if (user) {
      try {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'leaderboard'), {
          userId: user.uid,
          userName: userName,
          score: score, 
          difficulty: quizConfig.difficulty,
          timestamp: serverTimestamp()
        });

        const statsRef = doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'stats');
        const categoryCounts = {};
        currentQuestions.forEach(q => {
          categoryCounts[q.category] = (categoryCounts[q.category] || 0) + 1;
        });
        
        const currentCounts = userStats?.categoryCounts || {};
        Object.keys(categoryCounts).forEach(k => {
          currentCounts[k] = (currentCounts[k] || 0) + categoryCounts[k];
        });

        await setDoc(statsRef, {
          totalXp: increment(score),
          categoryCounts: currentCounts,
          lastPlayed: serverTimestamp()
        }, { merge: true });

      } catch (error) {
        console.error("Error saving score:", error);
        alert(`Failed to save your score. Please check your Firebase security rules. Error: ${error.message}`);
      }
    }
  };

  // --- Logic: Profile Update ---
  const updateUserName = async (newName) => {
    if (!user) return;
    setIsUpdatingProfile(true);
    try {
      await updateProfile(user, { displayName: newName });
      setUserName(newName);
      await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'profile'), {
        displayName: newName,
        lastSeen: serverTimestamp()
      });
    } catch (e) {
      console.error("Error updating profile", e);
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  // --- Main Render ---
  return (
    <div className="min-h-screen text-slate-200 font-sans selection:bg-amber-500/30 flex flex-col overflow-hidden relative">
      {/* Background Rendering */}
      <div className="absolute inset-0 z-0 w-full h-full bg-black">
        {view === 'welcome' ? (
          <img 
            src={BACKGROUNDS.welcome}
            alt="Background" 
            className="w-full h-full object-cover opacity-80"
          />
        ) : (view === 'quiz') ? (
            <img 
              src={BACKGROUNDS.quiz}
              alt="Background" 
              className="w-full h-full object-cover opacity-80"
            />
        ) : (['results', 'review'].includes(view)) ? (
            <img 
              src={BACKGROUNDS.results}
              alt="Background" 
              className="w-full h-full object-cover opacity-80"
            />
        ) : (
            <img 
              src={BACKGROUNDS.menu}
              alt="Background" 
              className="w-full h-full object-cover opacity-80"
            />
        )}
        {/* Lighter shared overlay for text readability, allowing image to be seen */}
        <div className="absolute inset-0 bg-black/40"></div>
      </div>
      {view !== 'welcome' && (
        <header className="p-4 md:p-6 flex justify-between items-center border-b border-slate-800/50 backdrop-blur-sm z-10" dir={lang==='ar'?'rtl':'ltr'}>
          <div className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition" onClick={() => setView('menu')}>
            <Moon className="text-amber-400" size={24} />
            <span className="font-serif text-lg font-bold text-amber-100 hidden md:inline">{lang==='ar'?'ألف ليلة وليلة':'Arabian Nights'}</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-slate-400 bg-slate-900/50 px-3 py-1 rounded-full border border-slate-800">
              <User size={14} />
              <span className="max-w-[100px] truncate">{userName}</span>
            </div>
          </div>
        </header>
      )}

      <main className="flex-1 relative z-10 p-4 md:p-8 flex flex-col justify-center">
        {loading ? (
          <LoadingSpinner />
        ) : (
          <>
            {view === 'welcome' && (
              <WelcomeView 
                userName={userName}
                setUserName={setUserName}
                updateUserName={updateUserName}
                setView={setView}
                isUpdatingProfile={isUpdatingProfile}
                lang={lang}
                setLang={setLang}
              />
            )}
            {view === 'menu' && (
              <MenuView 
                userName={userName}
                setView={setView}
                quizConfig={quizConfig}
                setQuizConfig={setQuizConfig}
                startQuiz={startQuiz}
                lang={lang}
                userStats={userStats}
              />
            )}
            {view === 'quiz' && (
              <QuizView 
                currentQuestions={currentQuestions}
                currentQuestionIndex={currentQuestionIndex}
                score={score}
                isAnswered={isAnswered}
                selectedOption={selectedOption}
                handleAnswer={handleAnswer}
                nextQuestion={nextQuestion}
                lang={lang}
              />
            )}
            {view === 'results' && (
              <ResultsView 
                score={score}
                totalQuestions={currentQuestions.length}
                setView={setView}
                lang={lang}
              />
            )}
            {view === 'review' && (
              <ReviewView 
                userAnswers={userAnswers}
                setView={setView}
                lang={lang}
              />
            )}
            {view === 'leaderboard' && (
              <LeaderboardView 
                leaderboardData={leaderboardData}
                setView={setView}
                lang={lang}
              />
            )}
            {view === 'profile' && (
              <ProfileView 
                userName={userName}
                setUserName={setUserName}
                updateUserName={updateUserName}
                setView={setView}
                isUpdatingProfile={isUpdatingProfile}
                lang={lang}
                userStats={userStats}
              />
            )}
          </>
        )}
      </main>

      <footer className="p-4 text-center text-slate-300 text-xs z-10 relative drop-shadow-md">
        <p>© {new Date().getFullYear()} Tales of the East.</p>
      </footer>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out forwards;
        }
        .animate-bounce-short {
          animation: bounceShort 1s infinite;
        }
        @keyframes bounceShort {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(5px); }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(30, 41, 59, 0.5); 
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(245, 158, 11, 0.3); 
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(245, 158, 11, 0.5); 
        }
      `}</style>
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 z-0 pointer-events-none"></div>
    </div>
  );
}
