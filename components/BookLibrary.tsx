
import React, { useState } from 'react';
import { geminiService } from '../services/geminiService';
import { BookAnalysis, Grade, Language } from '../types';

// Added language to Props to fix App.tsx error line 157
interface Props { grade: Grade; language: Language; }

const BookLibrary: React.FC<Props> = ({ grade, language }) => {
  const [query, setQuery] = useState('');
  const [analysis, setAnalysis] = useState<BookAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (e?: React.FormEvent, manualQuery?: string) => {
    if (e) e.preventDefault();
    const finalQuery = manualQuery || query;
    if (!finalQuery.trim() || isLoading) return;

    setIsLoading(true);
    // Added language as the 3rd argument to fix error line 19
    const result = await geminiService.getBookAnalysis(finalQuery, grade, language);
    if (result) {
      setAnalysis(result);
    }
    setIsLoading(false);
  };

  const getFeaturedBook = () => {
    switch(grade) {
      case '1': return "Grade 1 Environmental Science: My Family & School";
      case '2': return "Grade 2 Environmental Science: Healthy Living";
      case '3': return "Grade 3 Environmental Science: Local Community";
      case '4': return "Grade 4 Environmental Science: Human Body & Air";
      case '5': return "Grade 5 Environmental Science: Ecosystems & History";
      case '6': return "Grade 6 Environmental Science: East African Geography";
      case '7': return "Grade 7 Integrated Science: The Cell & Motion";
      case '8': return "Grade 8 Integrated Science: Chemistry & Optics";
      default: return "Science & Discovery Journal";
    }
  };

  return (
    <div className="h-full flex flex-col space-y-8 max-w-5xl mx-auto custom-scrollbar overflow-y-auto pb-20 px-4">
      <div className="text-center pt-6">
        <h2 className="text-5xl font-black text-white italic tracking-tighter mb-2 uppercase">LITERARY CODEX</h2>
        <p className="text-slate-500 font-bold uppercase tracking-[0.3em] text-[10px] mono">Exploring the Grade {grade} Knowledge Matrix</p>
      </div>

      {!analysis && !isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-4">
          <div 
            onClick={() => handleSearch(undefined, getFeaturedBook())}
            className="group relative h-80 rounded-[3rem] overflow-hidden border border-white/10 cursor-pointer hover:border-emerald-500/50 transition-all hover:scale-[1.02]"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/60 to-black/80 z-10"></div>
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000')] bg-cover bg-center group-hover:scale-110 transition-transform duration-1000"></div>
            <div className="relative z-20 h-full p-10 flex flex-col justify-end">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 mb-2">NEURAL ARCHIVE FEATURED</span>
              <h3 className="text-3xl font-black text-white italic leading-none mb-4">{getFeaturedBook()}</h3>
              <p className="text-slate-400 text-xs font-medium leading-relaxed max-w-[250px]">Dive into the standard curriculum for your school year.</p>
            </div>
          </div>

          <div className="flex flex-col space-y-4">
            <div className="flex-1 glass rounded-[2.5rem] p-8 border border-white/5 flex flex-col justify-center">
              <p className="text-slate-500 italic text-sm leading-relaxed mb-6">
                "Hi friend! I'm tracking the best lessons for Grade {grade} students just for you."
              </p>
            </div>
            <div className="h-24 bg-emerald-600/10 border border-emerald-500/20 rounded-[2rem] flex items-center px-8 space-x-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-black italic">!</div>
              <p className="text-[10px] font-bold text-emerald-300 uppercase tracking-widest leading-tight">Ready to explore G{grade} node with you!</p>
            </div>
          </div>
        </div>
      )}

      <div className="glass rounded-[2.5rem] p-8 border border-white/10 shadow-xl">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Ask about any Grade ${grade} lesson topic...`}
            className="flex-1 bg-white/5 border border-white/5 focus:border-emerald-500/50 rounded-2xl px-6 py-4 text-white outline-none"
          />
          <button type="submit" disabled={isLoading} className="bg-emerald-600 text-white px-10 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-emerald-500 shadow-lg transition-all active:scale-95">
            {isLoading ? 'Searching...' : 'Analyze'}
          </button>
        </form>
      </div>

      {analysis && !isLoading && (
        <div className="animate-in fade-in slide-in-from-bottom-12 duration-1000 space-y-8">
          <div className="glass rounded-[3.5rem] p-12 border border-white/10 relative overflow-hidden shadow-2xl">
            <div className="relative z-10">
              <div className="flex flex-col md:flex-row md:items-baseline md:space-x-6 mb-12 border-b border-white/5 pb-8">
                <h3 className="text-5xl font-black text-white tracking-tighter italic mb-2 md:mb-0">{analysis.title}</h3>
                <span className="text-emerald-400 font-black uppercase tracking-widest text-xs">Origin: {analysis.author}</span>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                <div className="lg:col-span-8 space-y-12">
                  <section>
                    <div className="flex items-center space-x-4 mb-6"><div className="w-8 h-px bg-emerald-500"></div><h4 className="text-emerald-400 text-[10px] font-black uppercase tracking-[0.3em]">Quick Summary</h4></div>
                    <p className="text-slate-200 text-xl leading-relaxed font-medium tracking-tight">{analysis.summary}</p>
                  </section>
                </div>
                <div className="lg:col-span-4 space-y-10">
                   <button onClick={() => { setAnalysis(null); setQuery(''); }} className="w-full py-4 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-all">New Search</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookLibrary;
