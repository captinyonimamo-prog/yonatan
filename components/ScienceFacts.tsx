
import React, { useState, useEffect } from 'react';
import { geminiService } from '../services/geminiService';
import { ScienceFact, Grade, Language } from '../types';

interface Props { grade: Grade; language: Language; }

const ScienceFacts: React.FC<Props> = ({ grade, language }) => {
  const [fact, setFact] = useState<ScienceFact | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchFact = async () => {
    setIsLoading(true);
    const newFact = await geminiService.getRandomScienceFact(grade, language);
    setFact(newFact);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchFact();
  }, [grade, language]);

  const labels = {
    title: language === 'en' ? 'Discovery Center: Astronomy' : 'የግኝት ማዕከል: አስትሮኖሚ',
    sync: language === 'en' ? 'New Discovery' : 'አዲስ ግኝት',
    cta: language === 'en' ? 'If you have a further question, please ask me below!' : 'ተጨማሪ ጥያቄ ካለዎት እባክዎ ከታች ይጠይቁኝ።',
    scanning: language === 'en' ? 'Scanning Deep Space...' : 'ጥልቅ ጠፈርን በመቃኘት ላይ...'
  };

  return (
    <div className="w-full flex flex-col items-center mb-10 px-4">
      <div className={`w-full max-w-4xl glass rounded-[2.5rem] p-8 md:p-10 shadow-2xl border border-white/10 relative overflow-hidden transition-all duration-500 ${isLoading ? 'opacity-50 scale-[0.98]' : 'opacity-100 scale-100'}`}>
        
        <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 rounded-bl-full pointer-events-none"></div>

        {isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-black/40 backdrop-blur-sm">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest animate-pulse">{labels.scanning}</p>
          </div>
        )}
        
        {fact && !isLoading && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between mb-8">
              <span className="inline-block px-5 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-widest rounded-full">
                {labels.title}
              </span>
              <button 
                onClick={fetchFact} 
                className="text-slate-500 hover:text-emerald-400 text-[9px] font-black uppercase tracking-[0.3em] transition-all flex items-center group"
              >
                {labels.sync} <svg className="w-3 h-3 ml-2 group-hover:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
              </button>
            </div>

            <h3 className="text-3xl md:text-4xl font-black text-white mb-6 italic tracking-tight">
              {fact.title}
            </h3>
            <p className="text-slate-200 text-lg md:text-xl leading-relaxed font-medium mb-10 border-l-4 border-emerald-500/30 pl-6">
              {fact.content}
            </p>

            <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center space-x-3 text-emerald-400 bg-emerald-400/5 px-6 py-3 rounded-2xl border border-emerald-400/10">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <p className="text-[11px] font-black uppercase tracking-widest">
                  {labels.cta}
                </p>
              </div>
              <span className="text-[10px] mono text-slate-600 font-bold uppercase tracking-widest">G{grade} Intelligence Node</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScienceFacts;
