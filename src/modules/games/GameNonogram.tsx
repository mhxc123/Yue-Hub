import React, { useState, useMemo } from 'react';
import { RotateCcw, Lightbulb, CheckCircle2, Eraser, Paintbrush } from 'lucide-react';

interface PuzzleDef {
  id: string;
  name: string;
  emoji: string;
  grid: number[][];
}

const PUZZLES: PuzzleDef[] = [
  {
    id: 'heart',
    name: '像素爱心 (5×5)',
    emoji: '❤️',
    grid: [
      [0, 1, 0, 1, 0],
      [1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1],
      [0, 1, 1, 1, 0],
      [0, 0, 1, 0, 0],
    ],
  },
  {
    id: 'smile',
    name: '笑脸徽章 (5×5)',
    emoji: '😊',
    grid: [
      [0, 1, 0, 1, 0],
      [0, 1, 0, 1, 0],
      [0, 0, 0, 0, 0],
      [1, 0, 0, 0, 1],
      [0, 1, 1, 1, 0],
    ],
  },
  {
    id: 'note',
    name: '八分音符 (5×5)',
    emoji: '🎵',
    grid: [
      [0, 0, 1, 1, 1],
      [0, 0, 1, 0, 1],
      [0, 0, 1, 0, 0],
      [1, 1, 1, 0, 0],
      [1, 1, 1, 0, 0],
    ],
  },
  {
    id: 'cup',
    name: '自习咖啡 (6×6)',
    emoji: '☕',
    grid: [
      [0, 1, 0, 1, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [1, 1, 1, 1, 1, 0],
      [1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 0],
      [0, 1, 1, 1, 0, 0],
    ],
  },
  {
    id: 'cat',
    name: '像素小猫 (6×6)',
    emoji: '🐱',
    grid: [
      [1, 0, 0, 0, 0, 1],
      [1, 1, 1, 1, 1, 1],
      [1, 0, 1, 1, 0, 1],
      [1, 1, 1, 1, 1, 1],
      [0, 1, 0, 0, 1, 0],
      [0, 1, 1, 1, 1, 0],
    ],
  },
  {
    id: 'rocket',
    name: '探索火箭 (7×7)',
    emoji: '🚀',
    grid: [
      [0, 0, 0, 1, 0, 0, 0],
      [0, 0, 1, 1, 1, 0, 0],
      [0, 0, 1, 0, 1, 0, 0],
      [0, 0, 1, 1, 1, 0, 0],
      [0, 1, 1, 1, 1, 1, 0],
      [1, 1, 0, 1, 0, 1, 1],
      [0, 0, 1, 0, 1, 0, 0],
    ],
  },
];

function getRuns(line: number[]): number[] {
  const runs: number[] = [];
  let cur = 0;
  for (const v of line) {
    if (v === 1) cur++;
    else if (cur > 0) {
      runs.push(cur);
      cur = 0;
    }
  }
  if (cur > 0) runs.push(cur);
  return runs.length ? runs : [0];
}

// 0 = empty, 1 = filled, 2 = marked X
export const GameNonogram: React.FC = () => {
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const puzzle = PUZZLES[puzzleIdx];
  const size = puzzle.grid.length;

  const [cells, setCells] = useState<number[][]>(() =>
    Array.from({ length: size }, () => Array(size).fill(0))
  );
  const [tool, setTool] = useState<'fill' | 'mark'>('fill');

  const switchPuzzle = (idx: number) => {
    const nextSize = PUZZLES[idx].grid.length;
    setPuzzleIdx(idx);
    setCells(Array.from({ length: nextSize }, () => Array(nextSize).fill(0)));
  };

  const rowClues = useMemo(() => puzzle.grid.map((row) => getRuns(row)), [puzzle]);
  const colClues = useMemo(
    () =>
      Array.from({ length: size }, (_, c) =>
        getRuns(puzzle.grid.map((row) => row[c]))
      ),
    [puzzle, size]
  );

  const isSolved = useMemo(() => {
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const filled = cells[r]?.[c] === 1 ? 1 : 0;
        if (filled !== puzzle.grid[r][c]) return false;
      }
    }
    return true;
  }, [cells, puzzle, size]);

  const toggleCell = (r: number, c: number, forceMark = false) => {
    if (isSolved) return;
    setCells((prev) => {
      const next = prev.map((row) => [...row]);
      if (forceMark || tool === 'mark') {
        next[r][c] = next[r][c] === 2 ? 0 : 2;
      } else {
        next[r][c] = next[r][c] === 1 ? 0 : 1;
      }
      return next;
    });
  };

  const giveHint = () => {
    if (isSolved) return;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const expected = puzzle.grid[r][c];
        const actual = cells[r][c] === 1 ? 1 : 0;
        if (actual !== expected) {
          setCells((prev) => {
            const next = prev.map((row) => [...row]);
            next[r][c] = expected === 1 ? 1 : 2;
            return next;
          });
          return;
        }
      }
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🖼️ 数织像素解谜 (Nonogram)</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            根据每行/每列的连续涂黑数字提示还原隐藏像素画，右键可快捷打叉排除
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={giveHint}
            disabled={isSolved}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-50 border border-amber-200 text-amber-800 hover:bg-amber-100 disabled:opacity-50 dark:bg-amber-500/15 dark:border-amber-500/30 dark:text-amber-300"
          >
            <Lightbulb className="w-3.5 h-3.5" /> 提示一格
          </button>
          <button
            onClick={() => switchPuzzle(puzzleIdx)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-50 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-200"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 清空
          </button>
        </div>
      </div>

      {/* Level picker & tool switch */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3">
        <div className="flex flex-wrap gap-1.5">
          {PUZZLES.map((p, idx) => (
            <button
              key={p.id}
              onClick={() => switchPuzzle(idx)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
                puzzleIdx === idx
                  ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'bg-zinc-50 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setTool('fill')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border ${
              tool === 'fill'
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300'
            }`}
          >
            <Paintbrush className="w-3.5 h-3.5" /> 涂黑
          </button>
          <button
            onClick={() => setTool('mark')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border ${
              tool === 'mark'
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300'
            }`}
          >
            <Eraser className="w-3.5 h-3.5" /> 标叉 ×
          </button>
        </div>
      </div>

      {/* Board */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 flex flex-col items-center overflow-x-auto">
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: `72px repeat(${size}, minmax(36px, 44px))` }}
        >
          {/* Top-left empty corner */}
          <div />
          {/* Column clues */}
          {colClues.map((clues, c) => (
            <div
              key={c}
              className="flex flex-col items-center justify-end pb-1.5 text-xs font-bold text-zinc-600 dark:text-zinc-400 leading-tight"
            >
              {clues.map((n, i) => (
                <span key={i}>{n}</span>
              ))}
            </div>
          ))}

          {/* Rows */}
          {puzzle.grid.map((_, r) => (
            <React.Fragment key={r}>
              <div className="flex items-center justify-end pr-2.5 gap-1.5 text-xs font-bold text-zinc-600 dark:text-zinc-400">
                {rowClues[r].map((n, i) => (
                  <span key={i}>{n}</span>
                ))}
              </div>
              {puzzle.grid[r].map((_, c) => {
                const state = cells[r]?.[c] ?? 0;
                return (
                  <button
                    key={`${r}-${c}`}
                    onClick={() => toggleCell(r, c)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      toggleCell(r, c, true);
                    }}
                    className={`w-9 h-9 sm:w-11 sm:h-11 rounded-lg border text-sm font-bold flex items-center justify-center transition ${
                      state === 1
                        ? 'bg-zinc-900 border-zinc-900 dark:bg-zinc-100 dark:border-zinc-100'
                        : state === 2
                        ? 'bg-zinc-50 border-zinc-200 text-zinc-400 dark:bg-zinc-800/60 dark:border-zinc-700'
                        : 'bg-white border-zinc-200 hover:bg-zinc-50 dark:bg-zinc-900 dark:border-zinc-700 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {state === 2 ? '×' : ''}
                  </button>
                );
              })}
            </React.Fragment>
          ))}
        </div>

        {isSolved && (
          <div className="mt-5 w-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200 text-sm font-semibold">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              恭喜解开隐藏图案：{puzzle.emoji} {puzzle.name}！
            </div>
            <button
              onClick={() => switchPuzzle((puzzleIdx + 1) % PUZZLES.length)}
              className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700"
            >
              下一关 →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
