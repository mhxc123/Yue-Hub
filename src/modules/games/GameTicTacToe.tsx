import React, { useState } from 'react';
import { Bot, RotateCcw, Users } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

type Mark = '' | 'X' | 'O';
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

function getWinner(b: Mark[]): { winner: Mark | 'D'; line: number[] } {
  for (const line of LINES) {
    const [a, c, d] = line;
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { winner: b[a], line };
  }
  if (b.every(Boolean)) return { winner: 'D', line: [] };
  return { winner: '', line: [] };
}

function minimax(b: Mark[], isMax: boolean): number {
  const { winner } = getWinner(b);
  if (winner === 'O') return 10;
  if (winner === 'X') return -10;
  if (winner === 'D') return 0;

  let best = isMax ? -Infinity : Infinity;
  for (let i = 0; i < 9; i++) {
    if (!b[i]) {
      b[i] = isMax ? 'O' : 'X';
      const val = minimax(b, !isMax);
      b[i] = '';
      best = isMax ? Math.max(best, val) : Math.min(best, val);
    }
  }
  return best;
}

function bestAiMove(b: Mark[]): number {
  let bestVal = -Infinity;
  let move = -1;
  for (let i = 0; i < 9; i++) {
    if (!b[i]) {
      b[i] = 'O';
      const v = minimax(b, false);
      b[i] = '';
      if (v > bestVal) {
        bestVal = v;
        move = i;
      }
    }
  }
  return move;
}

export const GameTicTacToe: React.FC = () => {
  const [board, setBoard] = useState<Mark[]>(Array(9).fill(''));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [vsAi, setVsAi] = useState(true);
  const [score, setScore] = useState({ X: 0, O: 0, D: 0 });

  const { winner, line } = getWinner(board);

  const reset = () => {
    setBoard(Array(9).fill(''));
    setTurn('X');
    audioEngine.playSfx('click');
  };

  const click = (idx: number) => {
    if (board[idx] || winner) return;
    const next = [...board];
    next[idx] = turn;
    audioEngine.playSfx('pop');

    const res = getWinner(next);
    if (res.winner) {
      setBoard(next);
      setScore((s) => ({ ...s, [res.winner]: s[res.winner as 'X' | 'O' | 'D'] + 1 }));
      audioEngine.playSfx(res.winner === 'X' ? 'win' : 'gameover');
      return;
    }

    if (vsAi && turn === 'X') {
      const aiIdx = bestAiMove([...next]);
      if (aiIdx !== -1) {
        next[aiIdx] = 'O';
        const aiRes = getWinner(next);
        if (aiRes.winner) {
          setScore((s) => ({ ...s, [aiRes.winner]: s[aiRes.winner as 'X' | 'O' | 'D'] + 1 }));
          audioEngine.playSfx(aiRes.winner === 'D' ? 'click' : 'gameover');
        }
      }
      setBoard(next);
    } else {
      setBoard(next);
      setTurn(turn === 'X' ? 'O' : 'X');
    }
  };

  return (
    <div className="max-w-sm mx-auto space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1.5">
          <button
            onClick={() => { setVsAi(true); reset(); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer ${
              vsAi ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
            }`}
          >
            <Bot className="w-3.5 h-3.5" /> 无敌 AI
          </button>
          <button
            onClick={() => { setVsAi(false); reset(); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer ${
              !vsAi ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> 双人
          </button>
        </div>
        <button onClick={reset} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer">
          <RotateCcw className="w-3.5 h-3.5" /> 重开
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
        <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">X 胜：{score.X}</div>
        <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">平局：{score.D}</div>
        <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">{vsAi ? 'AI 胜' : 'O 胜'}：{score.O}</div>
      </div>

      <div className="grid grid-cols-3 gap-3 aspect-square">
        {board.map((m, i) => (
          <button
            key={i}
            onClick={() => click(i)}
            className={`rounded-2xl border text-5xl font-black flex items-center justify-center transition-all cursor-pointer ${
              line.includes(i)
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-500 scale-105'
                : 'bg-slate-900 border-slate-800 hover:border-zinc-400'
            } ${m === 'X' ? 'text-blue-600 dark:text-blue-400' : 'text-rose-500'}`}
          >
            {m}
          </button>
        ))}
      </div>

      <div className="text-center text-sm font-bold">
        {winner === 'D' ? '🤝 旗鼓相当，平局！' : winner ? `🎉 ${winner} 获胜！` : `当前回合：${turn}`}
      </div>
    </div>
  );
};
