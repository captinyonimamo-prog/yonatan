
import React, { useState } from 'react';
import MathQuiz from './MathQuiz';
import TicTacToe from './TicTacToe';
import SpellingBee from './SpellingBee';
import { Grade, Language } from '../types';

type GameKey = 'none' | 'math' | 'tictactoe' | 'spelling';
// Added language to Props to fix App.tsx error line 150
interface Props { onXP: (amount: number) => void; grade: Grade; language: Language; }

const GamesHub: React.FC<Props> = ({ onXP, grade, language }) => {
  const [activeGame, setActiveGame] = useState<GameKey>('none');

  const games = [
    { key: 'math', title: 'Calculus Prime', desc: `Fun Grade ${grade} math challenges with cool rewards.`, icon: '⚡', color: 'border-emerald-500/10 bg-emerald-500/[0.02] text-emerald-400' },
    { key: 'tictactoe', title: 'Logic Matrix', desc: 'Can you beat the AI in a battle of wits?', icon: '🧠', color: 'border-indigo-500/10 bg-indigo-500/[0.02] text-indigo-400' },
    { key: 'spelling', title: 'Lexicon Core', desc: `Master Grade ${grade} science words and level up!`, icon: '📜', color: 'border-amber-500/10 bg-amber-500/[0.02] text-amber-400' }
  ];

  if (activeGame !== 'none') {
    return (
      <div className="h-full flex flex-col items-center">
        <div className="w-full max-w-2xl mb-8 flex items-center justify-between">
          <button 
            onClick={() => setActiveGame('none')}
            className="flex items-center text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 hover:text-white transition-all group"
          >
            <svg className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7"></path></svg>
            Go Back
          </button>
          <div className="text-[10px] mono text-emerald-500 font-bold uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">Node Active [G{grade}]</div>
        </div>
        <div className="flex-1 w-full max-w-4xl flex items-center justify-center">
          {activeGame === 'math' && <MathQuiz onXP={onXP} grade={grade} />}
          {activeGame === 'tictactoe' && <TicTacToe onXP={onXP} />}
          {/* Passed language to SpellingBee */}
          {activeGame === 'spelling' && <SpellingBee onXP={onXP} grade={grade} language={language} />}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto custom-scrollbar px-4">
      <div className="mb-12 text-center">
        <h2 className="text-5xl font-black text-white italic tracking-tighter mb-3 uppercase">Arcade Node</h2>
        <p className="text-slate-500 font-bold uppercase tracking-[0.4em] text-[10px] mono">Unlock your potential • Grade {grade} Challenges</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 max-w-7xl mx-auto">
        {games.map((game) => (
          <button
            key={game.key}
            onClick={() => setActiveGame(game.key as GameKey)}
            className={`group relative flex flex-col p-10 rounded-[3rem] border-2 transition-all duration-500 hover:scale-[1.03] hover:shadow-[0_0_50px_rgba(16,185,129,0.05)] text-left overflow-hidden ${game.color}`}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-current opacity-[0.03] rounded-bl-[100%] transition-all group-hover:scale-125"></div>
            <div className="w-16 h-16 rounded-2xl glass mb-8 flex items-center justify-center text-3xl shadow-xl transition-transform group-hover:scale-110">{game.icon}</div>
            <h3 className="text-2xl font-black mb-4 italic tracking-tight group-hover:text-white transition-colors">{game.title}</h3>
            <p className="text-sm opacity-60 leading-relaxed font-medium mb-10 text-slate-300">{game.desc}</p>
            <div className="mt-auto flex items-center justify-between">
              <span className="font-black text-[10px] uppercase tracking-[0.3em] text-white/30 group-hover:text-white transition-colors">Start Game</span>
              <div className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-white group-hover:text-black transition-all">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7"></path></svg>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default GamesHub;
