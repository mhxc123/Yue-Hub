import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

function toggleAt(b: boolean[][], r: number, c: number): boolean[][] {
  const next = b.map((row) => [...row]);
  const pts = [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
  pts.forEach(([nr, nc]) => {
    if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5) next[nr][nc] = !next[nr][nc];
  });
  return next;
}

function makeSolvableLights(): boolean[][] {
  let b = Array.from({ length: 5 }, () => Array(5).fill(false));
  for (let i = 0; i < 8; i++) {
    b = toggleAt(b, Math.floor(Math.random() * 5), Math.floor(Math.random() * 5));
  }
  if (b.flat().every((x) => !x)) b = toggleAt(b, 2, 2);
  return b;
}

export const GameLightsOut: React.FC = () => {
  const [board, setBoard] = useState<boolean[][]>(makeSolvableLights);
  const [moves, setMoves] = useState(0);

  const solved = board.flat().every((v) => !v);

  const reset = () => {
    setBoard(makeSolvableLights());
    setMoves(0);
    audioEngine.playSfx('click');
  };

  const click = (r: number, c: number) => {
    if (solved) return;
    const next = toggleAt(board, r, c);
    setBoard(next);
    setMoves((m) => m + 1);
    if (next.flat().every((v) => !v)) audioEngine.playSfx('win');
    else audioEngine.playSfx('pop');
  };

  return (
    <div className="max-w-md mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold">已走步数：{moves}</span>
        <button onClick={reset} className="px-3.5 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1 cursor-pointer">
          <RotateCcw className="w-3.5 h-3.5" /> 新谜题
        </button>
      </div>

      {solved && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-center font-bold text-sm">
          🎉 全部灯光已熄灭！共用 {moves} 步
        </div>
      )}

      <div className="grid grid-cols-5 gap-2.5 p-4 rounded-3xl bg-slate-900 border border-slate-800 aspect-square">
        {board.map((row, r) =>
          row.map((on, c) => (
            <button
              key={`${r}-${c}`}
              onClick={() => click(r, c)}
              className={`rounded-2xl border transition-all cursor-pointer ${
                on
                  ? 'bg-amber-400 border-amber-300 shadow-lg shadow-amber-400/30 scale-[1.02]'
                  : 'bg-slate-800 border-slate-700 hover:border-zinc-500'
              }`}
              aria-label={`灯 ${r + 1}-${c + 1}`}
            />
          ))
        )}
      </div>
      <p className="text-center text-xs text-slate-400">点击任意格子会同时翻转自身及上下左右 4 个相邻格子的亮灭，把灯全部熄灭即过关</p>
    </div>
  );
};
