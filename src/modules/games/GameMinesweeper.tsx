import React, { useEffect, useState } from 'react';
import { Flag, RotateCcw, Timer } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import { useApp } from '../../context/AppContext';

type Level = 'easy' | 'medium' | 'hard';
const LEVELS: Record<Level, { rows: number; cols: number; mines: number; label: string }> = {
  easy: { rows: 9, cols: 9, mines: 10, label: '初级 9×9' },
  medium: { rows: 12, cols: 12, mines: 24, label: '中级 12×12' },
  hard: { rows: 14, cols: 16, mines: 40, label: '高级 14×16' },
};

interface Cell {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  count: number;
}

function createEmptyGrid(rows: number, cols: number): Cell[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ mine: false, revealed: false, flagged: false, count: 0 }))
  );
}

function plantMines(rows: number, cols: number, mines: number, safeR: number, safeC: number): Cell[][] {
  const grid = createEmptyGrid(rows, cols);
  let placed = 0;
  while (placed < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    if (grid[r][c].mine || (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1)) continue;
    grid[r][c].mine = true;
    placed++;
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c].mine) continue;
      let cnt = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc].mine) cnt++;
        }
      }
      grid[r][c].count = cnt;
    }
  }
  return grid;
}

const NUM_COLORS = ['', 'text-blue-400', 'text-emerald-400', 'text-rose-400', 'text-indigo-400', 'text-amber-500', 'text-cyan-400', 'text-purple-400', 'text-slate-300'];

export const GameMinesweeper: React.FC = () => {
  const { darkMode } = useApp();
  const [level, setLevel] = useState<Level>('easy');
  const cfg = LEVELS[level];
  const [grid, setGrid] = useState<Cell[][]>(() => createEmptyGrid(cfg.rows, cfg.cols));
  const [started, setStarted] = useState(false);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [seconds, setSeconds] = useState(0);
  const [flagMode, setFlagMode] = useState(false);

  const reset = (lv: Level = level) => {
    const c = LEVELS[lv];
    setLevel(lv);
    setGrid(createEmptyGrid(c.rows, c.cols));
    setStarted(false);
    setStatus('playing');
    setSeconds(0);
  };

  useEffect(() => {
    if (!started || status !== 'playing') return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [started, status]);

  const floodReveal = (g: Cell[][], r: number, c: number) => {
    const stack: [number, number][] = [[r, c]];
    while (stack.length) {
      const [cr, cc] = stack.pop()!;
      if (cr < 0 || cr >= cfg.rows || cc < 0 || cc >= cfg.cols) continue;
      const cell = g[cr][cc];
      if (cell.revealed || cell.flagged) continue;
      cell.revealed = true;
      if (cell.count === 0 && !cell.mine) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr !== 0 || dc !== 0) stack.push([cr + dr, cc + dc]);
          }
        }
      }
    }
  };

  const handleClick = (r: number, c: number) => {
    if (status !== 'playing') return;
    if (flagMode) {
      toggleFlag(r, c);
      return;
    }
    let work = grid.map((row) => row.map((cell) => ({ ...cell })));
    if (!started) {
      work = plantMines(cfg.rows, cfg.cols, cfg.mines, r, c);
      setStarted(true);
    }
    const target = work[r][c];
    if (target.flagged || target.revealed) return;

    if (target.mine) {
      work.forEach((row) => row.forEach((cell) => { if (cell.mine) cell.revealed = true; }));
      setGrid(work);
      setStatus('lost');
      audioEngine.playSfx('gameover');
      return;
    }

    floodReveal(work, r, c);
    audioEngine.playSfx('click');

    const unrevealedSafe = work.flat().filter((cell) => !cell.mine && !cell.revealed).length;
    if (unrevealedSafe === 0) {
      setStatus('won');
      audioEngine.playSfx('win');
    }
    setGrid(work);
  };

  const toggleFlag = (r: number, c: number) => {
    if (status !== 'playing') return;
    setGrid((prev) => {
      const next = prev.map((row) => row.map((cell) => ({ ...cell })));
      if (!next[r][c].revealed) {
        next[r][c].flagged = !next[r][c].flagged;
        audioEngine.playSfx('move');
      }
      return next;
    });
  };

  const flagsUsed = grid.flat().filter((c) => c.flagged).length;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {(['easy', 'medium', 'hard'] as Level[]).map((lv) => (
            <button
              key={lv}
              onClick={() => reset(lv)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                level === lv
                  ? 'bg-indigo-500 text-white'
                  : darkMode
                  ? 'bg-slate-900 border border-slate-800 text-slate-300'
                  : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              {LEVELS[lv].label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs flex items-center gap-1.5 text-rose-400 font-bold">
            💣 {cfg.mines - flagsUsed}
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs flex items-center gap-1.5 text-cyan-400 font-bold">
            <Timer className="w-3.5 h-3.5" /> {seconds}s
          </div>
          <button
            onClick={() => setFlagMode((f) => !f)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer ${
              flagMode ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-200'
            }`}
          >
            <Flag className="w-3.5 h-3.5" /> {flagMode ? '插旗模式' : '排雷模式'}
          </button>
          <button
            onClick={() => reset(level)}
            className="px-3 py-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 重开
          </button>
        </div>
      </div>

      {status !== 'playing' && (
        <div
          className={`p-3 rounded-2xl text-center font-bold text-sm ${
            status === 'won' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
          }`}
        >
          {status === 'won' ? `🎉 排雷成功！用时 ${seconds} 秒` : '💥 踩到地雷了！点击重开再战'}
        </div>
      )}

      <div className="overflow-x-auto flex justify-center">
        <div
          className={`inline-grid gap-1 p-3 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-200 border-slate-300'}`}
          style={{ gridTemplateColumns: `repeat(${cfg.cols}, minmax(28px, 34px))` }}
        >
          {grid.map((row, r) =>
            row.map((cell, c) => (
              <button
                key={`${r}-${c}`}
                onClick={() => handleClick(r, c)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  toggleFlag(r, c);
                }}
                className={`aspect-square rounded-lg font-extrabold text-sm flex items-center justify-center select-none transition-all cursor-pointer ${
                  cell.revealed
                    ? cell.mine
                      ? 'bg-rose-600 text-white'
                      : darkMode
                      ? 'bg-slate-800/70'
                      : 'bg-slate-100'
                    : darkMode
                    ? 'bg-slate-700 hover:bg-slate-600 shadow-inner'
                    : 'bg-white hover:bg-slate-50 shadow-xs'
                } ${cell.revealed && !cell.mine ? NUM_COLORS[cell.count] : ''}`}
              >
                {cell.revealed ? (cell.mine ? '💣' : cell.count || '') : cell.flagged ? '🚩' : ''}
              </button>
            ))
          )}
        </div>
      </div>
      <p className="text-center text-xs text-slate-400">左键翻开格子，右键插旗标记地雷（首次点击保证安全）</p>
    </div>
  );
};
