import React from 'react';
import { Star } from 'lucide-react';
import { TRANSLATIONS } from '../constants/translations';

const ResultsView = ({ score, totalQuestions, setView, lang }) => {
  const t = (key) => TRANSLATIONS[lang][key];
  
  return (
    <div className="text-center space-y-8 animate-fadeIn max-w-lg mx-auto relative z-10">
      <div className="bg-slate-900/80 backdrop-blur-md p-8 rounded-2xl border border-amber-500/30 shadow-2xl">
        <h2 className="text-3xl font-serif text-amber-400 mb-2 drop-shadow-md">{t('results')}</h2>
        
        <div className="flex justify-center items-center mb-8">
          <div className="relative">
            <div className="w-32 h-32 rounded-full border-4 border-slate-700 flex items-center justify-center bg-slate-800">
              <span className="text-4xl font-bold text-white">{score}</span>
            </div>
            <Star className="absolute -top-2 -right-2 text-amber-400 fill-amber-400 drop-shadow-lg" size={40} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button onClick={() => setView('review')} className="px-4 py-2 border-2 border-amber-500 text-amber-500 rounded-lg hover:bg-amber-500/10 font-semibold">
            {t('review')}
          </button>
          <button onClick={() => setView('menu')} className="px-4 py-2 bg-amber-500 text-slate-900 rounded-lg hover:bg-amber-400 font-semibold">
            {t('home')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultsView;
