import React, { useState, useEffect } from 'react';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { CheckCircle } from 'lucide-react';
import { TRANSLATIONS } from '../constants/translations';
import QuestionTimer from './QuestionTimer';

const MultiplayerGame = ({ room, user, isHost, db, appId, setView, lang }) => {
  const t = (key) => TRANSLATIONS[lang][key];
  const isRTL = lang === 'ar';
  const [selected, setSelected] = useState(null);
  const question = room.questions[room.currentQuestionIndex];
  const [hasAnswered, setHasAnswered] = useState(false);

  useEffect(() => {
    setSelected(null);
    setHasAnswered(false);
  }, [room.currentQuestionIndex]);

  const submitAnswer = async (option) => {
    if (hasAnswered) return;
    setSelected(option);
    setHasAnswered(true);
    const isCorrect = option === question.correct;
    const points = isCorrect ? 100 : 0;
    const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', room.id);
    const updatedPlayers = room.players.map(p => {
      if (p.uid === user.uid) {
        return { ...p, score: p.score + points };
      }
      return p;
    });
    await updateDoc(roomRef, { players: updatedPlayers });
  };

  const nextQ = async () => {
    const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', room.id);
    if (room.currentQuestionIndex < room.questions.length - 1) {
      await updateDoc(roomRef, { currentQuestionIndex: increment(1) });
    } else {
      await updateDoc(roomRef, { status: 'finished' });
    }
  };

  if (room.status === 'finished') {
    const winners = [...room.players].sort((a,b) => b.score - a.score);
    return (
      <div className="w-full max-w-md mx-auto text-center animate-fadeIn space-y-8 relative z-10" dir={isRTL ? 'rtl' : 'ltr'}>
        <h2 className="text-4xl font-serif text-amber-400 drop-shadow-md">{t('results')}</h2>
        <div className="bg-slate-900/80 backdrop-blur-md p-6 rounded-xl border border-amber-500/30 shadow-2xl">
          {winners.map((p, i) => (
            <div key={i} className={`flex justify-between items-center p-4 rounded mb-2 ${i===0?'bg-amber-500/20 border border-amber-500/50': 'bg-slate-800/50'}`}>
              <div className="flex items-center gap-3 text-slate-200">
                <span className="font-bold text-xl w-8">{i+1}</span>
                <span className="text-lg">{p.name}</span>
              </div>
              <span className="font-mono font-bold text-amber-400">{p.score}</span>
            </div>
          ))}
        </div>
        <button onClick={() => setView('menu')} className="px-8 py-3 bg-slate-700 rounded-lg hover:bg-slate-600 text-white">{t('home')}</button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto animate-fadeIn relative z-10" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="flex gap-2 overflow-x-auto pb-4 mb-4">
        {room.players.sort((a,b)=>b.score-a.score).map(p => (
          <div key={p.uid} className={`flex-shrink-0 px-3 py-1 rounded-full text-xs border ${p.uid === user.uid ? 'bg-indigo-500/40 border-indigo-500 text-indigo-100' : 'bg-slate-900/60 border-slate-600 text-slate-300'}`}>
            {p.name}: {p.score}
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center mb-4">
        <span className="text-slate-200 font-medium">{t('question')} {room.currentQuestionIndex + 1} / {room.questions.length}</span>
        <QuestionTimer duration={30} active={!hasAnswered} onTimeUp={() => { if(!hasAnswered) submitAnswer(null); }} />
      </div>

      <div className="bg-slate-900/80 backdrop-blur-md border border-indigo-500/30 rounded-2xl p-6 md:p-10 mb-6 shadow-2xl">
        <h2 className="text-2xl md:text-3xl font-serif text-white leading-relaxed mb-8 drop-shadow-md">
          {question.question}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {question.options.map((opt, idx) => {
            let style = "bg-slate-800 text-slate-200 hover:bg-slate-700 border-slate-600";
            if (hasAnswered) {
              if (opt === question.correct) style = "bg-green-900/60 text-green-100 border-green-500/50";
              else if (opt === selected) style = "bg-red-900/60 text-red-100 border-red-500/50";
              else style = "opacity-50 bg-slate-800 border-slate-700";
            }
            
            return (
              <button
                key={idx}
                onClick={() => submitAnswer(opt)}
                disabled={hasAnswered}
                className={`p-4 rounded-xl border-2 text-left transition-all ${style}`}
              >
                <div className="flex justify-between items-center">
                  <span>{opt}</span>
                  {hasAnswered && opt === question.correct && <CheckCircle size={20} className="text-green-400" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {isHost && (
        <div className="flex justify-end">
          <button onClick={nextQ} className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-900 rounded-lg font-bold shadow-lg">
            {room.currentQuestionIndex < room.questions.length - 1 ? t('next') : t('finish')}
          </button>
        </div>
      )}
      {!isHost && hasAnswered && <p className="text-center text-slate-300 animate-pulse shadow-black drop-shadow-md">{t('waitingForHost')}</p>}
    </div>
  );
};

export default MultiplayerGame;
