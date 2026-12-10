import React, { useState, useCallback } from 'react';
import { RotateCcw, Trophy } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

const PALETTE = [
  { name: '玫瑰红', bg: 'bg-rose-500', ring: 'ring-rose-300' },
  { name: '晴空蓝', bg: 'bg-sky-500', ring: 'ring-sky-300' },
  { name: '翡翠绿', bg: 'bg-emerald-500', ring: 'ring-emerald-300' },
  { name: '琥珀黄', bg: 'bg-amber-400', ring: 'ring-amber-200' },
  { name: '紫罗兰', bg: 'bg-violet-500', ring: 'ring-violet-300' },
  { name: '珊瑚橙', bg: 'bg-orange-500', ring: 'ring-orange-300' },
];

const SIZES = [
  { label: '10×10 (简单)', size: 10, maxMoves: 19 },
  { label: '12×12 (标准)', size: 12, maxMoves: 23 },
  { label: '14×14 (困难)', size: 14, maxMoves: 26 },
];

function createBoard(size: number): number[][] {
  return Array.from({ length: size }, () =>
    Array.from({ length: size }, () => Math.floor(Math.random() * PALETTE.length))
  );
}

function floodFill(board: number[][], newColor: number): number[][] {
  const n = board.length;
  const oldColor = board[0][0];
  if (oldColor === newColor) return board;
  const next = board.map((r) => [...r]);
  const stack: [number, number][] = [[0, 0]];
  const visited = new Set<string>(['0,0']);

  while (stack.length > 0) {
    const [r, c] = stack.pop()!;
    next[r][c] = newColor;
    const dirs: [number, number][] = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      const key = `${nr},${nc}`;
      if (nr >= 0 && nr < n && nc >= 0 && nc < n && !visited.has(key) && next[nr][nc] === oldColor) {
        visited.add(key);
        stack.push([nr, nc]);
      }
    }
  }
  return next;
}

function isUnified(board: number[][]): boolean {
  const target = board[0][0];
  return board.every((row) => row.every((cell) => cell === target));
}

export const GameFloodFill: React.FC = () => {
  const [diffIdx, setDiffIdx] = useState(1);
  const diff = SIZES[diffIdx];
  const [board, setBoard] = useState<number[][]>(() => createBoard(diff.size));
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);
  const [lost, setLost] = useState(false);
  const [bestWins, setBestWins] = useState(() => loadStorage('flood_wins', 0));

  const reset = useCallback((idx = diffIdx) => {
    setDiffIdx(idx);
    setBoard(createBoard(SIZES[idx].size));
    setMoves(0);
    setWon(false);
    setLost(false);
  }, [diffIdx]);

  const pickColor = (colorIdx: number) => {
    if (won || lost || board[0][0] === colorIdx) return;
    const next = floodFill(board, colorIdx);
    const nextMoves = moves + 1;
    setBoard(next);
    setMoves(nextMoves);

    if (isUnified(next)) {
      setWon(true);
      const nw = bestWins + 1;
      setBestWins(nw);
      saveStorage('flood_wins', nw);
    } else if (nextMoves >= diff.maxMoves) {
      setLost(true);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🎨 色彩同化 · Flood-It</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            从左上角开始选择颜色向外染色同化，在限定步数内将整张棋盘染成同一色即可通关
          </p>
        </div>
        <button
          onClick={() => reset(diffIdx)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50"
        >
          <RotateCcw className="w-3.5 h-3.5" /> 新开一局
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3">
        <div className="flex gap-1.5">
          {SIZES.map((s, i) => (
            <button
              key={s.label}
              onClick={() => reset(i)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                diffIdx === i
                  ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'bg-zinc-50 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="text-zinc-500">
            步数：<strong className={`tabular-nums ${moves >= diff.maxMoves - 3 ? 'text-rose-600' : 'text-zinc-900 dark:text-zinc-100'}`}>{moves}</strong> / {diff.maxMoves}
          </span>
          <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
            <Trophy className="w-3.5 h-3.5" /> 胜场 {bestWins}
          </span>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 flex flex-col items-center gap-5">
        <div
          className="grid gap-0.5 w-full max-w-[400px] aspect-square rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 p-1 bg-zinc-100 dark:bg-zinc-950"
          style={{ gridTemplateColumns: `repeat(${diff.size}, minmax(0, 1fr))` }}
        >
          {board.map((row, r) =>
            row.map((val, c) => (
              <div
                key={`${r}-${c}`}
                onClick={() => pickColor(val)}
                className={`${PALETTE[val].bg} rounded-[2px] transition-colors duration-200 cursor-pointer ${
                  r === 0 && c === 0 ? 'ring-2 ring-white/90' : ''
                }`}
              />
            ))
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {PALETTE.map((p, idx) => {
            const active = board[0][0] === idx;
            return (
              <button
                key={p.name}
                onClick={() => pickColor(idx)}
                disabled={active || won || lost}
                className={`w-11 h-11 rounded-full ${p.bg} transition transform hover:scale-105 active:scale-95 shadow-xs ${
                  active ? 'ring-4 ring-zinc-900/30 dark:ring-white/40 opacity-50 cursor-not-allowed' : ''
                }`}
                title={p.name}
              />
            );
          })}
        </div>

        {(won || lost) && (
          <div
            className={`w-full rounded-xl p-4 text-center space-y-2 border ${
              won
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-200'
                : 'bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-500/10 dark:border-rose-500/30 dark:text-rose-200'
            }`}
          >
            <div className="font-bold text-base">
              {won ? `🎉 太棒了！仅用 ${moves} 步完成同化！` : `😅 步数用尽（${diff.maxMoves} 步），再挑战一次吧！`}
            </div>
            <button
              onClick={() => reset(diffIdx)}
              className="px-4 py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
            >
              再来一局
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
