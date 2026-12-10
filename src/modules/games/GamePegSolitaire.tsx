import React, { useState } from 'react';
import { RotateCcw, Undo2 } from 'lucide-react';

// -1 invalid, 0 empty, 1 peg
function createBoard(): number[][] {
  return Array.from({ length: 7 }, (_, r) =>
    Array.from({ length: 7 }, (_, c) => {
      const outCorner = (r < 2 || r > 4) && (c < 2 || c > 4);
      if (outCorner) return -1;
      if (r === 3 && c === 3) return 0;
      return 1;
    })
  );
}

function countPegs(b: number[][]): number {
  return b.flat().filter((v) => v === 1).length;
}

function hasAnyMove(b: number[][]): boolean {
  const dirs = [
    [0, 2],
    [0, -2],
    [2, 0],
    [-2, 0],
  ];
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      if (b[r][c] !== 1) continue;
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        const mr = r + dr / 2;
        const mc = c + dc / 2;
        if (nr >= 0 && nr < 7 && nc >= 0 && nc < 7 && b[mr][mc] === 1 && b[nr][nc] === 0) {
          return true;
        }
      }
    }
  }
  return false;
}

export const GamePegSolitaire: React.FC = () => {
  const [board, setBoard] = useState<number[][]>(() => createBoard());
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [history, setHistory] = useState<number[][][]>([]);

  const reset = () => {
    setBoard(createBoard());
    setSelected(null);
    setHistory([]);
  };

  const undo = () => {
    if (history.length === 0) return;
    setBoard(history[history.length - 1]);
    setHistory((h) => h.slice(0, -1));
    setSelected(null);
  };

  const handleCell = (r: number, c: number) => {
    const val = board[r][c];
    if (val === -1) return;

    if (val === 1) {
      setSelected(selected && selected[0] === r && selected[1] === c ? null : [r, c]);
      return;
    }

    if (val === 0 && selected) {
      const [sr, sc] = selected;
      const dr = r - sr;
      const dc = c - sc;
      const isJump = (Math.abs(dr) === 2 && dc === 0) || (Math.abs(dc) === 2 && dr === 0);
      if (!isJump) return;
      const mr = sr + dr / 2;
      const mc = sc + dc / 2;
      if (board[mr][mc] !== 1) return;

      setHistory((h) => [...h, board.map((row) => [...row])]);
      const next = board.map((row) => [...row]);
      next[sr][sc] = 0;
      next[mr][mc] = 0;
      next[r][c] = 1;
      setBoard(next);
      setSelected(null);
    }
  };

  const pegsLeft = countPegs(board);
  const stuck = !hasAnyMove(board);

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🔷 孔明棋 · 独立钻石</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            选一颗棋子跳过相邻棋子落到空位即可吃子，目标是最后只剩 1 颗棋子（中央最佳）
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={undo}
            disabled={history.length === 0}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 disabled:opacity-40"
          >
            <Undo2 className="w-3.5 h-3.5" /> 撤销
          </button>
          <button
            onClick={reset}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 重置
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 flex flex-col items-center gap-4">
        <div className="text-xs text-zinc-500">
          剩余棋子：<strong className="text-zinc-900 dark:text-zinc-100 text-base">{pegsLeft}</strong> 颗 · 已走 {history.length} 步
        </div>

        <div className="grid grid-cols-7 gap-2 p-4 rounded-2xl bg-amber-50/70 dark:bg-zinc-950 border border-amber-200/70 dark:border-zinc-800">
          {board.map((row, r) =>
            row.map((val, c) => {
              if (val === -1) return <div key={`${r}-${c}`} className="w-10 h-10" />;
              const isSel = selected && selected[0] === r && selected[1] === c;
              const isCenter = r === 3 && c === 3;
              return (
                <button
                  key={`${r}-${c}`}
                  onClick={() => handleCell(r, c)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition ${
                    val === 1
                      ? isSel
                        ? 'bg-sky-600 ring-4 ring-sky-300 dark:ring-sky-500/40 scale-105 shadow-md'
                        : 'bg-zinc-800 dark:bg-zinc-200 hover:scale-105 shadow-xs'
                      : `bg-amber-100/80 dark:bg-zinc-800 border ${
                          isCenter ? 'border-amber-500' : 'border-amber-200 dark:border-zinc-700'
                        }`
                  }`}
                />
              );
            })
          )}
        </div>

        {stuck && (
          <div className="w-full rounded-xl p-4 text-center space-y-2 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700">
            <div className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
              {pegsLeft === 1
                ? board[3][3] === 1
                  ? '🏆 完美大师！仅剩 1 颗且稳居正中央！'
                  : '🎉 恭喜通关！仅剩最后 1 颗棋子！'
                : `棋局结束，剩余 ${pegsLeft} 颗棋子（${pegsLeft <= 3 ? '非常接近大师级！' : '可点撤销或重来挑战'}）`}
            </div>
            <button
              onClick={reset}
              className="px-4 py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
            >
              重新挑战
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
