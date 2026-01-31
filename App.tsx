
import React, { useState, useEffect } from 'react';
import { TabType, GameStats, Grade, Language } from './types';
import GameMaster from './components/GameMaster';
import GamesHub from './components/GamesHub';
import BrandLogo from './components/BrandLogo';
import NeuralLink from './components/NeuralLink';
import ChatAssistant from './components/ChatAssistant';
import BookLibrary from './components/BookLibrary';
import ScienceFacts from './components/ScienceFacts';

const App: React.FC = () => {
  const [userGrade, setUserGrade] = useState<Grade | null>(() => {
    return localStorage.getItem('edup_user_grade') as Grade || null;
  });
  const [language, setLanguage] = useState<Language>(() => {
    return localStorage.getItem('edup_lang') as Language || 'en';
  });
  const [activeTab, setActiveTab] = useState<TabType>('quests');
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [stats, setStats] = useState<GameStats>(() => {
    const saved = localStorage.getItem('ai_arcade_stats');
    return saved ? JSON.parse(saved) : { xp: 0, level: 1, gamesPlayed: 0 };
  });

  useEffect(() => {
    localStorage.setItem('ai_arcade_stats', JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem('edup_lang', language);
  }, [language]);

  const selectSetup = (grade: Grade, lang: Language) => {
    setUserGrade(grade);
    setLanguage(lang);
    localStorage.setItem('edup_user_grade', grade);
    localStorage.setItem('edup_lang', lang);
  };

  const addXP = (amount: number) => {
    setStats(prev => {
      const newXP = prev.xp + amount;
      const nextLevelThreshold = prev.level * 1000;
      if (newXP >= nextLevelThreshold) {
        return { ...prev, xp: newXP, level: prev.level + 1, gamesPlayed: prev.gamesPlayed + 1 };
      }
      return { ...prev, xp: newXP, gamesPlayed: prev.gamesPlayed + 1 };
    });
  };

  if (!userGrade) {
    return (
      <div className="flex flex-col h-screen bg-[#050505] text-white items-center justify-center p-6 text-center overflow-y-auto custom-scrollbar">
        <div className="mb-12 animate-in fade-in zoom-in duration-1000">
           <h1 className="text-7xl font-black italic tracking-tighter mb-4 text-emerald-500">edu p</h1>
           <p className="text-slate-500 font-bold uppercase tracking-[0.5em] text-xs">Initialize Intelligence Node</p>
        </div>

        <div className="glass rounded-[3rem] p-10 border border-white/5 max-w-4xl w-full">
          <div className="flex flex-col md:flex-row gap-10 items-center">
            <div className="flex-1 space-y-6">
              <h2 className="text-xl font-black uppercase tracking-[0.3em] text-emerald-400">Select Grade</h2>
              <div className="grid grid-cols-4 gap-3">
                {(['1', '2', '3', '4', '5', '6', '7', '8'] as Grade[]).map((g) => (
                  <button 
                    key={g} 
                    onClick={() => selectSetup(g, language)}
                    className="h-16 glass rounded-2xl border border-white/10 hover:border-emerald-500 hover:text-emerald-400 transition-all font-black text-2xl italic"
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="w-px h-32 bg-white/5 hidden md:block"></div>

            <div className="space-y-6">
              <h2 className="text-xl font-black uppercase tracking-[0.3em] text-emerald-400">Language</h2>
              <div className="flex gap-4">
                <button 
                  onClick={() => setLanguage('en')}
                  className={`px-8 py-4 rounded-2xl font-black uppercase tracking-widest transition-all ${language === 'en' ? 'bg-emerald-600 text-white' : 'glass text-slate-500'}`}
                >
                  English
                </button>
                <button 
                  onClick={() => setLanguage('am')}
                  className={`px-8 py-4 rounded-2xl font-black uppercase tracking-widest transition-all ${language === 'am' ? 'bg-emerald-600 text-white' : 'glass text-slate-500'}`}
                >
                  አማርኛ
                </button>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-12 text-[10px] mono text-slate-700 font-bold uppercase tracking-[0.3em]">Architect: Yonatan Mamo</p>
      </div>
    );
  }

  const currentLevelXP = stats.xp % (stats.level * 1000);
  const progress = (currentLevelXP / (stats.level * 1000)) * 100;

  return (
    <div className="flex flex-col h-screen bg-[#050505] text-[#e2e8f0] overflow-hidden font-sans">
      <nav className="flex-shrink-0 z-50 glass border-b border-white/5 px-8 py-5 flex items-center justify-between sticky top-0 shadow-2xl">
        <div className="flex items-center space-x-6">
          <BrandLogo />
          <div className="hidden md:block">
            <h1 className="text-2xl font-black tracking-tighter text-white">edu p <span className="text-emerald-500 font-light opacity-50 uppercase text-[10px] tracking-[0.4em] ml-2">Intelligence</span></h1>
          </div>
        </div>

        <div className="hidden md:flex items-center bg-white/5 rounded-full border border-white/5 p-1">
          {(['quests', 'arcade', 'discovery', 'library'] as TabType[]).map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setIsVoiceActive(false); }}
              className={`px-7 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${activeTab === tab && !isVoiceActive ? 'bg-emerald-600 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)] scale-105' : 'text-slate-500 hover:text-slate-200'}`}
            >
              {language === 'am' ? (tab === 'quests' ? 'ተልእኮዎች' : tab === 'arcade' ? 'ጨዋታዎች' : tab === 'discovery' ? 'ግኝት' : 'መጽሐፍት') : (tab === 'discovery' ? 'Discovery' : tab === 'library' ? 'Codex' : tab)}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-6">
          <div className="flex items-center glass rounded-xl border border-white/5 p-1">
             <button onClick={() => setLanguage('en')} className={`px-2 py-1 rounded-lg text-[10px] font-black transition-all ${language === 'en' ? 'bg-emerald-600 text-white' : 'text-slate-500'}`}>EN</button>
             <button onClick={() => setLanguage('am')} className={`px-2 py-1 rounded-lg text-[10px] font-black transition-all ${language === 'am' ? 'bg-emerald-600 text-white' : 'text-slate-500'}`}>አማ</button>
          </div>
          
          <button onClick={() => setUserGrade(null)} className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors">Switch Grade</button>
          
          <button onClick={() => setIsVoiceActive(!isVoiceActive)} className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 border ${isVoiceActive ? 'bg-emerald-500 text-black border-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.4)] rotate-90' : 'bg-white/5 text-slate-400 border-white/5 hover:bg-white/10'}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path></svg>
          </button>
        </div>
      </nav>

      <main className="flex-1 overflow-hidden relative">
        <div className="absolute inset-0 max-w-[1600px] mx-auto px-6 py-10 flex flex-col h-full">
          {isVoiceActive ? (
            <NeuralLink onXP={addXP} onClose={() => setIsVoiceActive(false)} grade={userGrade} />
          ) : (
            <div className="h-full animate-in fade-in duration-700">
              {activeTab === 'quests' && <GameMaster onXP={addXP} grade={userGrade} language={language} />}
              {activeTab === 'arcade' && <GamesHub onXP={addXP} grade={userGrade} language={language} />}
              {activeTab === 'discovery' && (
                <div className="flex flex-col h-full overflow-y-auto custom-scrollbar pb-10">
                  <ScienceFacts grade={userGrade} language={language} />
                  <ChatAssistant grade={userGrade} language={language} />
                </div>
              )}
              {activeTab === 'library' && <BookLibrary grade={userGrade} language={language} />}
            </div>
          )}
        </div>
      </main>

      <footer className="glass border-t border-white/5 px-10 py-4 flex justify-between items-center z-50">
        <div className="flex items-center space-x-3">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-[10px] mono text-slate-500 font-bold uppercase tracking-[0.3em]">Architect: <span className="text-emerald-400">Yonatan Mamo</span></span>
        </div>
        <div className="flex items-center space-x-8">
           <span className="text-[9px] mono text-emerald-400 font-bold uppercase tracking-widest">Level {stats.level} • {stats.xp} XP</span>
           <span className="text-[9px] mono text-slate-700 font-bold uppercase tracking-[0.1em]">© 2025 edu p</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
