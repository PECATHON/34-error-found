import React from 'react';
import { Moon } from 'lucide-react';
import { TRANSLATIONS } from '../constants/translations';

const WelcomeView = ({ userName, setUserName, updateUserName, setView, isUpdatingProfile, lang, setLang }) => {
  const t = (key) => TRANSLATIONS[lang][key];
  const isRTL = lang === 'ar';
  const [localName, setLocalName] = React.useState('');

  const handleEnter = async () => {
    if (localName.trim()) {
      await updateUserName(localName);
    } else {
      // If user proceeds without entering a name, ensure the main state is updated to the default
      await updateUserName('Traveler');
    }
    setView('menu');
  };

  return (
    <div className="flex flex-col items-center text-center space-y-8 animate-fadeIn h-full justify-center" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="absolute top-4 right-4 flex gap-2 z-20">
        <button onClick={() => setLang('en')} className={`px-3 py-1 rounded ${lang === 'en' ? 'bg-amber-500 text-black' : 'bg-slate-800/80 text-slate-400'}`}>EN</button>
        <button onClick={() => setLang('ar')} className={`px-3 py-1 rounded ${lang === 'ar' ? 'bg-amber-500 text-black' : 'bg-slate-800/80 text-slate-400'}`}>عربي</button>
      </div>

      <div className="bg-slate-900/40 backdrop-blur-md p-10 rounded-2xl border border-amber-500/30 shadow-2xl max-w-lg mx-4">
        <div className="bg-amber-500/10 p-6 rounded-full border-2 border-amber-500/50 mb-4 shadow-[0_0_50px_rgba(245,158,11,0.2)] w-24 h-24 mx-auto flex items-center justify-center">
          <Moon size={48} className="text-amber-400" />
        </div>
        <h1 className="text-5xl md:text-6xl font-serif font-bold text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] mb-4">
          {t('title')}
        </h1>
        <p className="text-xl text-amber-100 font-light mb-8 drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
          {t('subtitle')}
        </p>
        <div className="w-full space-y-4">
          <input 
            type="text" 
            placeholder={t('enterName')}
            value={localName}
            onChange={(e) => setLocalName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleEnter()}
            className="w-full px-4 py-3 rounded bg-slate-950/70 border border-amber-500/30 focus:border-amber-500 text-white placeholder-slate-400 outline-none text-center backdrop-blur-md"
          />
          <button 
            onClick={handleEnter}
            disabled={isUpdatingProfile}
            className="w-full px-6 py-3 rounded-lg font-semibold bg-amber-500 hover:bg-amber-400 text-slate-900 shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all hover:scale-105"
          >
            {isUpdatingProfile ? t('entering') : t('enterBtn')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default WelcomeView;
