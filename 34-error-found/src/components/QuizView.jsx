import React, { useState, useEffect } from 'react';
import { Star, ArrowRight, CheckCircle, XCircle, Sparkles } from 'lucide-react';
import { TRANSLATIONS } from '../constants/translations';
import { callGemini } from '../services/gemini';
import QuestionTimer from './QuestionTimer';

const QuizView = ({ currentQuestions, currentQuestionIndex, score, isAnswered, selectedOption, handleAnswer, nextQuestion, lang }) => {
  const t = (key) => TRANSLATIONS[lang][key];
  const isRTL = lang === 'ar';
  const question = currentQuestions[currentQuestionIndex];
  const [hint, setHint] = useState(null);
  const [hintLoading, setHintLoading] = useState(false);

  // Reset hint on question change
  useEffect(() => {
    setHint(null);
    setHintLoading(false);
  }, [currentQuestionIndex]);

  const getHint = async () => {
    if (hint) return;
    setHintLoading(true);
    const prompt = `You are a mystical Djinn from the Arabian Nights. The user is stuck on this quiz question: "${question.question}". 
    The correct answer is "${question.correct}". 
    The other options are ${question.options.join(', ')}.
    Provide a short, cryptic, rhyming hint that guides them to the correct answer without explicitly stating it. Keep it under 20 words.`
    
    const hintText = await callGemini(prompt);
    setHint(hintText);
    setHintLoading(false);
  };
  
  const getOptionStyle = (opt) => {
    if (!isAnswered) return "bg-slate-800 text-slate-200 hover:bg-slate-700 border-slate-600";
    if (opt === question.correct) return "bg-green-900/60 text-green-100 border-green-500/50";
    if (opt === selectedOption) return "bg-red-900/60 text-red-100 border-red-500/50";
    return "bg-slate-800 text-slate-500 border-slate-700 opacity-50";
  };

  return (
    <div className="w-full max-w-3xl mx-auto animate-fadeIn relative z-10" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="flex justify-between items-center mb-4">
        <span className="text-slate-200 font-medium drop-shadow-sm">{t('question')} {currentQuestionIndex + 1} / {currentQuestions.length}</span>
        <div className="flex items-center gap-2 text-amber-400 font-mono text-lg drop-shadow-sm">
          <Star size={20} fill="currentColor" />
          <span>{score}</span>
        </div>
      </div>

      <QuestionTimer 
        duration={30} 
        active={!isAnswered} 
        onTimeUp={() => {
            if (!isAnswered) handleAnswer(null); 
        }} 
      />

      <div className="bg-slate-900/80 backdrop-blur-md border border-amber-500/30 rounded-2xl p-6 md:p-10 mb-6 relative overflow-hidden shadow-2xl">
        <div className="mb-8">
          <div className="flex justify-between items-start mb-4">
              <span className="inline-block px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold tracking-wider border border-amber-500/30">
                {question.category.toUpperCase()}
              </span>
            {/* Hint Button - NEW */}
            <button 
              onClick={getHint} 
              disabled={isAnswered || hint || hintLoading}
              className="flex items-center gap-2 text-sm text-indigo-300 hover:text-white disabled:opacity-50 transition-colors"
            >
              <Sparkles size={16} /> {t('askDjinn')}
            </button>
          </div>

          {/* Hint Display Area */}
          {(hint || hintLoading) && (
            <div className="mb-4 p-3 bg-indigo-900/40 border border-indigo-500/30 rounded-lg text-indigo-100 italic text-sm animate-fadeIn">
              {hintLoading ? t('djinnThinking') : `🧞‍♂️ "${hint}"`}
            </div>
          )}

          <h2 className="text-2xl md:text-3xl font-serif text-white leading-relaxed drop-shadow-md">
            {question.question}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {question.options.map((opt, idx) => (
            <button
              key={idx}
              onClick={() => handleAnswer(opt)}
              disabled={isAnswered}
              className={`p-4 rounded-xl border-2 text-left transition-all duration-300 relative overflow-hidden group ${getOptionStyle(opt)}`}
            >
              <div className="relative z-10 flex justify-between items-center">
                <span className="font-medium">{opt}</span>
                {isAnswered && opt === question.correct && <CheckCircle size={20} className="text-green-400" />}
                {isAnswered && opt === selectedOption && opt !== question.correct && <XCircle size={20} className="text-red-400" />}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="h-20 flex justify-end items-center">
        {isAnswered && (
          <button onClick={nextQuestion} className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-900 rounded-lg font-bold shadow-lg flex items-center gap-2 animate-bounce-short">
            {currentQuestionIndex === currentQuestions.length - 1 ? t('finish') : t('next')} <ArrowRight size={20} className={isRTL ? 'rotate-180' : ''}/>
          </button>
        )}
      </div>
    </div>
  );
};

export default QuizView;
