import React, { useState, useEffect } from 'react';

const QuestionTimer = ({ duration, onTimeUp, active }) => {
  const [timeLeft, setTimeLeft] = useState(duration);

  useEffect(() => {
    if (!active) return;
    setTimeLeft(duration);
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [duration, active, onTimeUp]);

  return (
    <div className="w-full h-2 bg-slate-700 rounded-full mb-4 overflow-hidden">
      <div 
        className={`h-full transition-all duration-1000 ease-linear ${timeLeft < 10 ? 'bg-red-500' : 'bg-amber-400'}`}
        style={{ width: `${(timeLeft / duration) * 100}%` }}
      />
    </div>
  );
};

export default QuestionTimer;
