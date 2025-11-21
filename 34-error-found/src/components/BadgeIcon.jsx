import React from 'react';

const BadgeIcon = ({ badge, earned }) => {
  const Icon = badge.icon;
  return (
    <div className={`flex flex-col items-center p-2 ${earned ? 'opacity-100' : 'opacity-30 grayscale'}`}>
      <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 mb-2 ${earned ? 'bg-amber-500/20 border-amber-500 text-amber-400' : 'bg-slate-800 border-slate-600 text-slate-500'}`}>
        <Icon size={24} />
      </div>
      <span className="text-xs font-bold text-center">{badge.name.en}</span> 
    </div>
  );
};

export default BadgeIcon;
