import React from 'react';
import { User, X } from 'lucide-react';
import { TRANSLATIONS } from '../constants/translations';
import { BADGES } from '../constants/badges';
import BadgeIcon from './BadgeIcon';

const ProfileView = ({ userName, setUserName, updateUserName, setView, isUpdatingProfile, lang, userStats }) => {
  const t = (key) => TRANSLATIONS[lang][key];
  const isRTL = lang === 'ar';
  const totalXp = userStats?.totalXp || 0;
  const currentLevel = Math.floor(totalXp / 100) + 1;

  const handleSave = async () => {
    await updateUserName(userName);
    setView('menu');
  };

  return (
    <div className="max-w-md mx-auto animate-fadeIn relative z-10" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="bg-slate-900/80 backdrop-blur-md border border-amber-500/30 rounded-xl p-8 relative shadow-2xl">
         <button onClick={() => setView('menu')} className={`absolute top-4 text-slate-400 hover:text-white ${isRTL ? 'left-4' : 'right-4'}`}>
          <X size={24} />
        </button>
        <div className="flex flex-col items-center mb-6">
          <div className="w-24 h-24 bg-slate-700 rounded-full flex items-center justify-center mb-4 border-2 border-amber-500 text-amber-500">
            <User size={48} />
          </div>
          <h2 className="text-2xl text-white font-serif">{t('profile')}</h2>
          <div className="mt-2 flex gap-4 text-sm text-slate-400">
              <span>{t('level')} {currentLevel}</span>
              <span className="text-amber-400">{totalXp} {t('xp')}</span>
          </div>
        </div>

        {/* Badges Section */}
        <div className="mb-8">
          <h3 className="text-slate-400 text-sm mb-3 text-center">{t('badges')}</h3>
          <div className="flex justify-center gap-2 flex-wrap">
            {BADGES.map(badge => (
              <BadgeIcon key={badge.id} badge={badge} earned={totalXp >= badge.minXp} />
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <input 
              type="text" 
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:border-amber-500 outline-none text-center"
            />
          </div>
          <button 
            onClick={handleSave}
            disabled={isUpdatingProfile}
            className="w-full py-3 rounded-lg font-semibold bg-amber-500 hover:bg-amber-400 text-slate-900"
          >
            {isUpdatingProfile ? t('saving') : t('save')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileView;
