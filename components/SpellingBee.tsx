
import React, { useState, useEffect } from 'react';
import { geminiService } from '../services/geminiService';
import { Grade, Language } from '../types';

// Updated Props to include language to fix service call error
interface Props { onXP: (amount: number) => void; grade: Grade; language: Language; }

const SpellingBee: React.FC<Props> = ({ onXP, grade, language }) => {
  const [wordData, setWordData] = useState<{ word: string, hint: string } | null>(null);
  const [userValue, setUserValue] = useState('');
  const [status, setStatus] = useState<'playing' | 'correct' | 'wrong' | 'loading'>('loading');

  const fetchWord = async () => {
    setStatus('loading');
    // Added language argument to fix error line 15
    const data = await geminiService.getSpellingWord(grade, language);
    setWordData(data);
    setUserValue('');
    setStatus('playing');
  };

  useEffect(() => { fetchWord(); }, [grade, language]);

  const speak = () => {
    if (!wordData) return;
    const utterance = new SpeechSynthesisUtterance(wordData.word);
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  };

  const check = () => {
    if (!wordData || !userValue) return;
    if (userValue.toLowerCase().trim() === wordData.word.toLowerCase()) {
      setStatus('correct');
      onXP(150);
      setTimeout(fetchWord, 1500);
    } else {
      setStatus('wrong');
      setTimeout(() => setStatus('playing'), 1000);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-slate-900 rounded-[2.5rem] p-10 shadow-2xl border border-white/10 text-center">
      <div className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-10">Lexicon Core [G{grade}]</div>

      <div className="mb-10">
        <button 
          onClick={speak}
          className="w-24 h-24 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-full flex items-center justify-center text-4xl mx-auto hover:scale-110 transition-all shadow-[0_0_40px_rgba(16,185,129,0.3)] mb-4 active:scale-95"
        >
          🔊
        </button>
        <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Acoustic Signal Extraction</p>
      </div>

      {wordData && (
        <div className="mb-10 p-6 bg-black/40 rounded-3xl border border-white/5 text-slate-400 text-sm italic">
           "{wordData.hint}"
        </div>
      )}

      <div className="space-y-6">
        <input
          type="text"
          value={userValue}
          onChange={(e) => setUserValue(e.target.value)}
          disabled={status !== 'playing'}
          autoFocus
          className={`w-full text-center text-3xl font-black p-6 rounded-3xl border-4 transition-all focus:outline-none bg-black/40 ${
            status === 'correct' ? 'border-emerald-500 text-emerald-400' : 
            status === 'wrong' ? 'border-rose-500 text-rose-400' : 
            'border-white/5 focus:border-emerald-500 text-white'
          }`}
          placeholder="Orthography..."
          onKeyDown={(e) => e.key === 'Enter' && check()}
        />
        <button
          onClick={check}
          disabled={status !== 'playing'}
          className="w-full bg-white text-slate-900 py-6 rounded-3xl font-black text-sm uppercase tracking-[0.3em] hover:bg-emerald-400 transition-all shadow-xl disabled:opacity-50"
        >
          {status === 'loading' ? 'Deciphering...' : 'Submit String'}
        </button>
      </div>
    </div>
  );
};

export default SpellingBee;
