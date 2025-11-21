import React from 'react';
import { CheckCircle, XCircle, BookOpen } from 'lucide-react';
import { TRANSLATIONS } from '../constants/translations';

const ReviewView = ({ userAnswers, setView, lang }) => {
  const t = (key) => TRANSLATIONS[lang][key];
  const isRTL = lang === 'ar';
  return (
    <div className="w-full max-w-3xl mx-auto animate-fadeIn h-[80vh] flex flex-col relative z-10" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-serif text-amber-400 drop-shadow-md">{t('review')}</h2>
        <button onClick={() => setView('results')} className="px-4 py-2 bg-slate-700 rounded hover:bg-slate-600 text-white">{t('results')}</button>
      </div>
      
      <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar">
        {userAnswers.map((ans, idx) => (
          <div key={idx} className={`p-6 rounded-xl border backdrop-blur-sm shadow-lg ${ans.isCorrect ? 'border-green-900/50 bg-green-900/20' : 'border-red-900/50 bg-red-900/20'}`}>
            <div className="flex gap-4">
              <div className="mt-1">
                {ans.isCorrect ? <CheckCircle className="text-green-500" size={24} /> : <XCircle className="text-red-500" size={24} />}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-medium text-slate-200 mb-2">{ans.question.question}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mb-4">
                  <div className={`p-2 rounded ${ans.selected === ans.question.correct ? 'bg-green-900/40 text-green-200' : 'bg-red-900/40 text-red-200'}`}>
                    <span className="block text-xs opacity-70 mb-1">You Selected:</span>
                    {ans.selected || 'Time Up'}
                  </div>
                  <div className="p-2 rounded bg-green-900/40 text-green-200">
                    <span className="block text-xs opacity-70 mb-1">Correct Answer:</span>
                    {ans.question.correct}
                  </div>
                </div>
                <div className="bg-slate-900/60 p-3 rounded border border-slate-700 text-slate-300 text-sm italic flex gap-2">
                  <BookOpen size={16} className="shrink-0 mt-1" />
                  {ans.question.explanation}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReviewView;
