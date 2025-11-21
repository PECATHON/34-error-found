import React, { useMemo } from 'react';
import { Scroll, Star, ArrowRight, Flame, Users, Trophy, User } from 'lucide-react';
import { TRANSLATIONS } from '../constants/translations';

const MenuView = ({ userName, setView, quizConfig, setQuizConfig, startQuiz, lang, userStats }) => {
  const t = (key) => TRANSLATIONS[lang][key];
  const isRTL = lang === 'ar';
  const recommendedCategory = useMemo(() => {
    if (!userStats || !userStats.categoryCounts) return 'Aladdin';
    const counts = userStats.categoryCounts;
    return Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b, 'Aladdin');
  }, [userStats]);

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 animate-fadeIn relative z-10" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-serif text-amber-400 drop-shadow-md">{t('welcome')}, {userName}</h2>
        <p className="text-slate-200 drop-shadow-sm">{t('path')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="col-span-1 md:col-span-2 bg-slate-900/80 backdrop-blur-sm p-6 rounded-xl border border-slate-600 shadow-xl">
          <h3 className="text-amber-400 font-semibold mb-4 flex items-center gap-2">
            <Scroll size={20} /> {t('title')}
          </h3>
          {userStats && (
            <div onClick={() => { setQuizConfig(p => ({...p, category: recommendedCategory})); startQuiz(); }} className="mb-4 p-3 bg-amber-500/20 border border-amber-500/40 rounded-lg cursor-pointer hover:bg-amber-500/30 transition-colors flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Star size={16} className="text-amber-400" />
                <span className="text-sm text-amber-100 font-medium">{t('recommended')}: {recommendedCategory}</span>
              </div>
              <ArrowRight size={16} className={`text-amber-400 ${isRTL ? 'rotate-180' : ''}`} />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-300 mb-2">{t('difficulty')}</label>
              <div className="flex flex-col gap-2">
                {['All', 'Easy', 'Medium', 'Hard'].map(d => (
                  <button
                    key={d}
                    onClick={() => setQuizConfig(p => ({...p, difficulty: d}))}
                    className={`px-3 py-2 rounded text-sm text-left transition-colors ${
                      quizConfig.difficulty === d 
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50' 
                        : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-2">{t('theme')}</label>
              <div className="flex flex-col gap-2">
                {['All', 'Aladdin', 'Sinbad', 'Ali Baba'].map(c => (
                  <button
                    key={c}
                    onClick={() => setQuizConfig(p => ({...p, category: c}))}
                    className={`px-3 py-2 rounded text-sm text-left transition-colors ${
                      quizConfig.category === c
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50' 
                        : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <button 
            onClick={startQuiz} 
            className="w-full mt-6 py-3 rounded-lg font-semibold bg-amber-500 hover:bg-amber-400 text-slate-900 shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
          >
            <Flame size={20} /> {t('begin')}
          </button>
        </div>


        <button 
          onClick={() => setView('leaderboard')}
          className="p-6 bg-slate-900/80 backdrop-blur-sm hover:bg-slate-800/80 border border-slate-600 rounded-xl flex flex-col items-center justify-center gap-3 transition-all hover:border-amber-500/50 group shadow-lg"
        >
          <Trophy className="text-slate-400 group-hover:text-amber-400 transition-colors" size={32} />
          <span className="text-lg font-semibold text-slate-200">{t('leaderboard')}</span>
        </button>

        <button 
          onClick={() => setView('profile')}
          className="p-6 bg-slate-900/80 backdrop-blur-sm hover:bg-slate-800/80 border border-slate-600 rounded-xl flex flex-col items-center justify-center gap-3 transition-all hover:border-amber-500/50 group shadow-lg"
        >
          <User className="text-slate-400 group-hover:text-amber-400 transition-colors" size={32} />
          <span className="text-lg font-semibold text-slate-200">{t('profile')}</span>
        </button>
      </div>
    </div>
  );
};

export default MenuView;
