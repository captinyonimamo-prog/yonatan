
import React, { useState, useEffect } from 'react';
import { geminiService } from '../services/geminiService';
import { TriviaQuestion, Grade, Language } from '../types';

// Updated Props interface to include grade and language
interface Props { onXP: (amount: number) => void; grade: Grade; language: Language; }

const TriviaQuest: React.FC<Props> = ({ onXP, grade, language }) => {
  const [trivia, setTrivia] = useState<TriviaQuestion | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);

  // Added language parameter to the generateTrivia call to fix error line 20
  const fetchTrivia = async () => {
    setLoading(true);
    setSelected(null);
    setShowResult(false);
    const result = await geminiService.generateTrivia(grade, language);
    setTrivia(result.data);
    setLoading(false);
  };

  useEffect(() => { fetchTrivia(); }, [grade, language]);

  const handleSelect = (option: string) => {
    if (showResult) return;
    setSelected(option);
    setShowResult(true);
    if (option === trivia?.correctAnswer) {
      onXP(100);
    }
  };

  return (
    <div className="h-full flex flex-col max-w-3xl mx-auto py-4">
      <div className="mb-8 text-center">
        <h2 className="text-4xl font-black italic text-white tracking-tighter uppercase mb-2">Discovery Link</h2>
        <p className="text-slate-500 font-black uppercase tracking-widest text-[10px]">Verify your knowledge matrix</p>
      </div>

      <div className={`flex-1 glass rounded-[3rem] p-10 shadow-2xl relative flex flex-col transition-all duration-500 ${loading ? 'opacity-50 scale-95' : 'opacity-100 scale-100'}`}>
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
             <div className="w-12 h-12 border-4 border-fuchsia-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : trivia && (
          <div className="space-y-8 flex-1 flex flex-col">
            <span className="self-start px-4 py-1.5 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-black uppercase tracking-widest rounded-full">
              Category: {trivia.category}
            </span>

            <h3 className="text-3xl font-bold text-white leading-tight">
              {trivia.question}
            </h3>

            <div className="grid grid-cols-1 gap-4">
              {trivia.options.map((option, i) => {
                const isCorrect = option === trivia.correctAnswer;
                const isSelected = option === selected;
                let btnClass = "border-white/5 bg-white/5 hover:bg-white/10 text-slate-300";
                
                if (showResult) {
                  if (isCorrect) btnClass = "border-emerald-500/50 bg-emerald-500/10 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]";
                  else if (isSelected) btnClass = "border-rose-500/50 bg-rose-500/10 text-rose-400";
                  else btnClass = "opacity-30 border-white/5 bg-transparent text-slate-600";
                }

                return (
                  <button
                    key={i}
                    onClick={() => handleSelect(option)}
                    disabled={showResult}
                    className={`p-6 rounded-2xl border transition-all text-left font-bold text-lg ${btnClass} ${!showResult && 'active:scale-95'}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            {showResult && (
              <div className="mt-auto pt-8 border-t border-white/10 animate-in fade-in slide-in-from-bottom-4">
                <div className="bg-white/5 rounded-2xl p-6 mb-6">
                  <p className="text-slate-400 text-sm leading-relaxed">
                    {trivia.explanation}
                  </p>
                </div>
                
                <button
                  onClick={fetchTrivia}
                  className="w-full bg-white text-black py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-xs transition-all hover:bg-fuchsia-500 hover:text-white"
                >
                  Next Challenge
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TriviaQuest;
