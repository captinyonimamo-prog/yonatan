
import React, { useState, useEffect } from 'react';
import { Grade } from '../types';

interface Props { onXP: (amount: number) => void; grade: Grade; }

const MathQuiz: React.FC<Props> = ({ onXP, grade }) => {
  const [question, setQuestion] = useState({ q: '', a: 0 });
  const [userAnswer, setUserAnswer] = useState('');
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'none' | 'correct' | 'wrong'>('none');
  const [encouragement, setEncouragement] = useState('Solve the puzzle!');

  const generateQuestion = () => {
    const g = parseInt(grade);
    let n1, n2, a = 0, q = '';
    const ops = g <= 2 ? ['+', '-'] : ['+', '-', '*'];
    const op = ops[Math.floor(Math.random() * ops.length)];

    if (g <= 2) {
      n1 = Math.floor(Math.random() * 10) + 1;
      n2 = Math.floor(Math.random() * 10) + 1;
      if (op === '-') { n1 = Math.max(n1, n2); n2 = Math.min(n1, n2); }
    } else if (g <= 5) {
      n1 = Math.floor(Math.random() * 50) + 10;
      n2 = Math.floor(Math.random() * 20) + 5;
      if (op === '*') { n1 = Math.floor(Math.random() * 9) + 2; n2 = Math.floor(Math.random() * 9) + 2; }
    } else {
      n1 = Math.floor(Math.random() * 100) + 50;
      n2 = Math.floor(Math.random() * 100) + 10;
      if (op === '*') { n1 = Math.floor(Math.random() * 15) + 5; n2 = Math.floor(Math.random() * 12) + 2; }
    }

    switch(op) {
      case '+': a = n1 + n2; q = `${n1} + ${n2}`; break;
      case '-': a = n1 - n2; q = `${n1} - ${n2}`; break;
      case '*': a = n1 * n2; q = `${n1} × ${n2}`; break;
    }
    
    setQuestion({ q, a });
    setUserAnswer('');
    setFeedback('none');
  };

  useEffect(() => { generateQuestion(); }, [grade]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parseInt(userAnswer) === question.a) {
      setScore(s => s + 1);
      onXP(40);
      setFeedback('correct');
      const phrases = ["Awesome!", "You're a star! ⭐", "Math master!", "Correct! High five! ✋"];
      setEncouragement(phrases[Math.floor(Math.random() * phrases.length)]);
      setTimeout(generateQuestion, 800);
    } else {
      setFeedback('wrong');
      setEncouragement("Almost there! Try again! 💪");
      setTimeout(() => setFeedback('none'), 800);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-slate-900 rounded-[2.5rem] p-10 shadow-2xl border border-white/10 text-center">
      <div className="flex justify-between items-center mb-10">
        <div className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Math Node [G{grade}]</div>
        <div className="bg-emerald-600 text-white px-4 py-1 rounded-full text-[10px] font-black shadow-lg">
          STREAK: {score}
        </div>
      </div>

      <div className="mb-12">
        <div className="text-7xl font-black text-white mb-4 tracking-tighter italic">
          {question.q}
        </div>
        <div className={`text-xs font-bold uppercase tracking-widest transition-colors ${feedback === 'correct' ? 'text-emerald-400' : feedback === 'wrong' ? 'text-rose-400' : 'text-slate-500'}`}>
          {encouragement}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <input
          type="number"
          value={userAnswer}
          onChange={(e) => setUserAnswer(e.target.value)}
          autoFocus
          className={`w-full text-center text-4xl font-black p-8 rounded-3xl border-4 transition-all focus:outline-none bg-black/40 ${
            feedback === 'correct' ? 'border-emerald-500 text-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.3)]' : 
            feedback === 'wrong' ? 'border-rose-500 text-rose-400 animate-shake' : 
            'border-white/5 focus:border-cyan-500 text-white'
          }`}
          placeholder="?"
        />
        <button type="submit" className="w-full bg-white text-slate-900 py-6 rounded-3xl font-black text-sm uppercase tracking-[0.3em] hover:bg-emerald-400 transition-all shadow-xl active:scale-95">
          Check
        </button>
      </form>
      
      <style>{`
        @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-8px); } 75% { transform: translateX(8px); } }
        .animate-shake { animation: shake 0.1s linear 3; }
      `}</style>
    </div>
  );
};

export default MathQuiz;
