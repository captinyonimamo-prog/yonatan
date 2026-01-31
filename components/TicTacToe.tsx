
import React, { useState, useEffect } from 'react';

interface Props { onXP: (amount: number) => void; }

const TicTacToe: React.FC<Props> = ({ onXP }) => {
  const [board, setBoard] = useState<Array<string | null>>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [winner, setWinner] = useState<string | null>(null);

  const calculateWinner = (squares: Array<string | null>) => {
    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) return squares[a];
    }
    return null;
  };

  const handleClick = (i: number) => {
    if (winner || board[i]) return;
    const newBoard = board.slice();
    newBoard[i] = 'X';
    setBoard(newBoard);
    setIsXNext(false);
  };

  useEffect(() => {
    const win = calculateWinner(board);
    if (win) {
      setWinner(win);
      if (win === 'X') onXP(250);
    } else if (board.every(cell => cell !== null)) {
      setWinner('Draw');
      onXP(50);
    } else if (!isXNext) {
      const timer = setTimeout(aiMove, 500);
      return () => clearTimeout(timer);
    }
  }, [board, isXNext]);

  const aiMove = () => {
    const available = board.map((v, i) => v === null ? i : null).filter(v => v !== null) as number[];
    if (available.length === 0) return;
    let move = available.includes(4) ? 4 : available[Math.floor(Math.random() * available.length)];
    const newBoard = board.slice();
    newBoard[move] = 'O';
    setBoard(newBoard);
    setIsXNext(true);
  };

  return (
    <div className="max-w-md mx-auto bg-slate-900 rounded-[2.5rem] p-10 shadow-2xl border border-white/10 text-center">
      <div className="mb-10">
        <h3 className="text-xl font-black text-white italic tracking-tighter uppercase">Neural Matrix</h3>
        <p className={`text-[10px] font-black mt-1 uppercase tracking-widest ${winner ? 'text-fuchsia-400' : 'text-slate-500'}`}>
          {winner ? (winner === 'Draw' ? "Matrix Exhausted" : `${winner} Dominance Established`) : (isXNext ? 'Input Required (X)' : 'AI Calculating...') }
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-10">
        {board.map((cell, i) => (
          <button
            key={i}
            onClick={() => handleClick(i)}
            disabled={!!winner || !isXNext}
            className={`h-24 sm:h-28 text-4xl font-black rounded-3xl transition-all flex items-center justify-center border-2 ${
              cell ? 'bg-white/5 border-white/10' : 'bg-black/40 border-white/5 hover:border-fuchsia-500/50'
            } ${cell === 'X' ? 'text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]' : 'text-fuchsia-500 drop-shadow-[0_0_8px_rgba(217,70,239,0.5)]'}`}
          >
            {cell}
          </button>
        ))}
      </div>

      <button
        onClick={() => { setBoard(Array(9).fill(null)); setIsXNext(true); setWinner(null); }}
        className="w-full bg-white text-slate-900 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-fuchsia-400 transition-all"
      >
        Reboot System
      </button>
    </div>
  );
};

export default TicTacToe;
