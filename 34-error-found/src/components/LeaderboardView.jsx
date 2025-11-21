import React, { useMemo, useState } from 'react';
import { Trophy } from 'lucide-react';
import { TRANSLATIONS } from '../constants/translations';

const LeaderboardView = ({ leaderboardData, setView, lang }) => {
  const t = (key) => TRANSLATIONS[lang][key];
  const isRTL = lang === 'ar';

  return (
    <div className="w-full max-w-2xl mx-auto animate-fadeIn flex flex-col h-[80vh] relative z-10" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-serif text-amber-400 flex items-center gap-2 drop-shadow-md">
          <Trophy className="text-amber-500" /> {t('leaderboard')}
        </h2>
        <button onClick={() => setView('menu')} className="text-sm px-4 py-2 bg-slate-700 rounded hover:bg-slate-600 text-white">
          Exit
        </button>
      </div>

      <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700 rounded-xl overflow-hidden flex-1 overflow-y-auto custom-scrollbar shadow-2xl">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-800/90 text-slate-300 font-medium">
            <tr>
              <th className="p-4">{t('rank')}</th>
              <th className="p-4">Traveler</th>
              <th className="p-4 text-right">{t('score')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50">
            {leaderboardData.map((entry, idx) => (
              <tr key={entry.id} className="hover:bg-slate-700/30 transition-colors">
                <td className="p-4">
                  <span className="font-bold text-amber-500">#{idx + 1}</span>
                </td>
                <td className="p-4 text-slate-200 font-medium">{entry.userName || 'Anonymous'}</td>
                <td className="p-4 text-right font-mono text-amber-400 font-bold">{entry.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LeaderboardView;
