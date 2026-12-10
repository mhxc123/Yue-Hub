import React, { useState, useEffect, useCallback } from 'react';
import { RotateCcw, Trophy, Sparkles, Timer } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

const SIZE = 8;
const GEMS = [
  { emoji: '💎', bg: 'bg-sky-100 dark:bg-sky-500/20 border-sky-300 dark:border-sky-500/40' },
  { emoji: 'RUBY', label: '❤️', bg: 'bg-rose-100 dark:bg-rose-500/20 border-rose-300 dark:border-rose-500/40' },
  { emoji: 'EMERALD', label: '🍀', bg: 'bg-emerald-100 dark:bg-emerald-500/20 border-emerald-300 dark:border-emerald-500/40' },
  { emoji: 'AMBER', label: '⭐', bg: 'bg-amber-100 dark:bg-amber-500/20 border-amber-300 dark:border-amber-500/40' },
  { emoji: 'VIOLET', label: '🔮', bg: 'bg-violet-100 dark:bg-violet-500/20 border-violet-300 dark:border-violet-500/40' },
  { emoji: 'ORANGE', label: '🍊', bg: 'bg-orange-100 dark:bg-orange-500/20 border-orange-300 dark:border-orange-500/40' },
];

const gemIcon = (t: number) => (t < 0 ? '' : GEMS[t].label || GEMS[t].emoji);

function findMatches(board: number[][]): Set<string> {
  const matched = new Set<string>();
  // Horizontal
  for (let r = 0; r < SIZE; r++) {
    let run = 1;
    for (let c = 1; c <= SIZE; c++) {
      if (c < SIZE && board[r][c] >= 0 && board[r][c] === board[r][c - 1]) {
        run++;
      } else {
        if (run >= 3 && board[r][c - 1] >= 0) {
          for (let k = c - run; k < c; k++) matched.add(`${r},${k}`);
        }
        run = 1;
      }
    }
  }
  // Vertical
  for (let c = 0; c < SIZE; c++) {
    let run = 1;
    for (let r = 1; r <= SIZE; r++) {
      if (r < SIZE && board[r][c] >= 0 && board[r][c] === board[r - 1][c]) {
        run++;
      } else {
        if (run >= 3 && board[r - 1][c] >= 0) {
          for (let k = r - run; k < r; k++) matched.add(`${k},${c}`);
        }
        run = 1;
      }
    }
  }
  return matched;
}

function createInitialBoard(): number[][] {
  const board: number[][] = Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => Math.floor(Math.random() * GEMS.length))
  );
  // Clear initial matches so player starts clean
  let guard = 0;
  while (guard++ < 30) {
    const m = findMatches(board);
    if (m.size === 0) break;
    m.forEach((key) => {
      const [r, c] = key.split(',').map(Number);
      board[r][c] = Math.floor(Math.random() * GEMS.length);
    });
  }
  return board;
}

function collapseBoard(board: number[][], matched: Set<string>): number[][] {
  const next = board.map((row) => [...row]);
  matched.forEach((key) => {
    const [r, c] = key.split(',').map(Number);
    next[r][c] = -1;
  });
  for (let c = 0; c < SIZE; c++) {
    let write = SIZE - 1;
    for (let r = SIZE - 1; r >= 0; r--) {
      if (next[r][c] >= 0) {
        next[write][c] = next[r][c];
        write--;
      }
    }
    while (write >= 0) {
      next[write][c] = Math.floor(Math.random() * GEMS.length);
      write--;
    }
  }
  return next;
}

export const GameMatch3: React.FC = () => {
  const [board, setBoard] = useState<number[][]>(() => createInitialBoard());
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => loadStorage('match3_best', 0));
  const [combo, setCombo] = useState(0);
  const [mode, setMode] = useState<'timed' | 'zen'>('timed');
  const [timeLeft, setTimeLeft] = useState(60);
  const [active, setActive] = useState(false);
  const [over, setOver] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [flashKeys, setFlashKeys] = useState<Set<string>>(new Set());

  const resetGame = useCallback((nextMode: 'timed' | 'zen' = mode) => {
    setMode(nextMode);
    setBoard(createInitialBoard());
    setSelected(null);
    setScore(0);
    setCombo(0);
    setTimeLeft(60);
    setActive(false);
    setOver(false);
    setResolving(false);
    setFlashKeys(new Set());
  }, [mode]);

  useEffect(() => {
    if (mode !== 'timed' || !active || over) return;
    if (timeLeft <= 0) {
      setOver(true);
      return;
    }
    const id = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(id);
  }, [mode, active, over, timeLeft]);

  useEffect(() => {
    if (score > best) {
      setBest(score);
      saveStorage('match3_best', score);
    }
  }, [score, best]);

  const resolveChain = useCallback((startBoard: number[][]) => {
    setResolving(true);
    let current = startBoard;
    let chain = 0;

    const step = () => {
      const m = findMatches(current);
      if (m.size === 0) {
        setFlashKeys(new Set());
        setResolving(false);
        return;
      }
      chain++;
      setCombo(chain);
      setFlashKeys(m);
      const gained = m.size * 10 * chain;
      setScore((s) => s + gained);

      window.setTimeout(() => {
        current = collapseBoard(current, m);
        setBoard(current);
        setFlashKeys(new Set());
        window.setTimeout(step, 140);
      }, 170);
    };

    step();
  }, []);

  const handleCellClick = (r: number, c: number) => {
    if (resolving || over) return;
    if (!active) setActive(true);

    if (!selected) {
      setSelected([r, c]);
      return;
    }

    const [sr, sc] = selected;
    if (sr === r && sc === c) {
      setSelected(null);
      return;
    }

    const isAdjacent = Math.abs(sr - r) + Math.abs(sc - c) === 1;
    if (!isAdjacent) {
      setSelected([r, c]);
      return;
    }

    const swapped = board.map((row) => [...row]);
    [swapped[sr][sc], swapped[r][c]] = [swapped[r][c], swapped[sr][sc]];
    const matched = findMatches(swapped);

    if (matched.size > 0) {
      setSelected(null);
      setBoard(swapped);
      resolveChain(swapped);
    } else {
      // Invalid swap, keep new selection
      setSelected(null);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">💎 经典三消宝石</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            点击交换相邻宝石，凑齐 3 个及以上即可消除，支持连锁 Combo 加倍计分
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => resetGame('timed')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
              mode === 'timed'
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-white text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
            }`}
          >
            60秒限时
          </button>
          <button
            onClick={() => resetGame('zen')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
              mode === 'zen'
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-white text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
            }`}
          >
            无尽禅模式
          </button>
          <button
            onClick={() => resetGame(mode)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-50 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-200"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 重开
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs text-zinc-500">当前得分</span>
          <span className="text-lg font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">{score}</span>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs text-zinc-500 inline-flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5 text-amber-500" /> 最高分
          </span>
          <span className="text-lg font-bold text-amber-600 dark:text-amber-400 tabular-nums">{best}</span>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs text-zinc-500 inline-flex items-center gap-1">
            {mode === 'timed' ? <Timer className="w-3.5 h-3.5 text-sky-500" /> : <Sparkles className="w-3.5 h-3.5 text-violet-500" />}
            {mode === 'timed' ? '剩余时间' : '最近连击'}
          </span>
          <span className={`text-lg font-bold tabular-nums ${mode === 'timed' && timeLeft <= 10 ? 'text-rose-600' : 'text-zinc-900 dark:text-zinc-100'}`}>
            {mode === 'timed' ? `${timeLeft}s` : `${combo}x`}
          </span>
        </div>
      </div>

      <div className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-3 sm:p-4 shadow-sm">
        <div className="grid grid-cols-8 gap-1.5 sm:gap-2 aspect-square max-w-[460px] mx-auto">
          {board.map((row, r) =>
            row.map((val, c) => {
              const isSelected = selected && selected[0] === r && selected[1] === c;
              const isFlashing = flashKeys.has(`${r},${c}`);
              return (
                <button
                  key={`${r}-${c}`}
                  onClick={() => handleCellClick(r, c)}
                  disabled={over}
                  className={`rounded-xl border flex items-center justify-center text-xl sm:text-2xl select-none transition-all duration-150 ${
                    val >= 0 ? GEMS[val].bg : 'bg-zinc-100 dark:bg-zinc-800 border-transparent'
                  } ${
                    isSelected
                      ? 'ring-2 ring-zinc-900 dark:ring-white scale-105 shadow-md z-10'
                      : 'hover:scale-105'
                  } ${isFlashing ? 'scale-75 opacity-30' : ''}`}
                >
                  {gemIcon(val)}
                </button>
              );
            })
          )}
        </div>

        {over && (
          <div className="absolute inset-0 bg-white/85 dark:bg-zinc-950/85 backdrop-blur-xs rounded-2xl flex flex-col items-center justify-center gap-3 p-6 text-center">
            <div className="text-4xl">🎉</div>
            <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">时间到！本局得分 {score}</h3>
            <p className="text-sm text-zinc-500">历史最高分：{best} · 最高连击：{combo}x</p>
            <button
              onClick={() => resetGame(mode)}
              className="mt-1 px-5 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-sm font-medium hover:opacity-90"
            >
              再来一局
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
