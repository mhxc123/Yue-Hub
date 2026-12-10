import React, { useEffect, useState } from 'react';
import { Pause, Play, Shuffle, StepForward, Trash2 } from 'lucide-react';

const ROWS = 24;
const COLS = 36;

const emptyGrid = () => Array.from({ length: ROWS }, () => Array(COLS).fill(false));

function stepGrid(g: boolean[][]): boolean[][] {
  return g.map((row, r) =>
    row.map((alive, c) => {
      let n = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = (r + dr + ROWS) % ROWS;
          const nc = (c + dc + COLS) % COLS;
          if (g[nr][nc]) n++;
        }
      }
      return alive ? n === 2 || n === 3 : n === 3;
    })
  );
}

function makeGlider(): boolean[][] {
  const g = emptyGrid();
  const pts = [[1, 2], [2, 3], [3, 1], [3, 2], [3, 3], [10, 15], [10, 16], [10, 17], [11, 14], [11, 15], [11, 16]];
  pts.forEach(([r, c]) => { g[r][c] = true; });
  return g;
}

export const GameLife: React.FC = () => {
  const [grid, setGrid] = useState<boolean[][]>(makeGlider);
  const [running, setRunning] = useState(false);
  const [gen, setGen] = useState(0);
  const [speedMs, setSpeedMs] = useState(140);

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      setGrid((prev) => stepGrid(prev));
      setGen((g) => g + 1);
    }, speedMs);
    return () => clearInterval(t);
  }, [running, speedMs]);

  const toggleCell = (r: number, c: number) => {
    setGrid((prev) => prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? !v : v)) : row)));
  };

  const randomize = () => {
    setGrid(Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => Math.random() < 0.28)));
    setGen(0);
  };

  const aliveCount = grid.flat().filter(Boolean).length;

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setRunning((r) => !r)}
            className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {running ? '暂停演化' : '开始演化'}
          </button>
          <button
            onClick={() => { setGrid((g) => stepGrid(g)); setGen((n) => n + 1); }}
            className="px-3 py-2 rounded-xl bg-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <StepForward className="w-3.5 h-3.5" /> 单步
          </button>
          <button onClick={randomize} className="px-3 py-2 rounded-xl bg-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer">
            <Shuffle className="w-3.5 h-3.5" /> 随机宇宙
          </button>
          <button onClick={() => { setGrid(makeGlider()); setGen(0); }} className="px-3 py-2 rounded-xl bg-slate-800 text-xs font-semibold cursor-pointer">
            滑翔机预设
          </button>
          <button onClick={() => { setRunning(false); setGrid(emptyGrid()); setGen(0); }} className="px-3 py-2 rounded-xl bg-rose-500/15 text-rose-500 text-xs font-semibold flex items-center gap-1 cursor-pointer">
            <Trash2 className="w-3.5 h-3.5" /> 清空
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span>第 <strong>{gen}</strong> 代 · 存活 <strong>{aliveCount}</strong></span>
          <select value={speedMs} onChange={(e) => setSpeedMs(Number(e.target.value))} className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800">
            <option value={260}>慢速</option>
            <option value={140}>标准</option>
            <option value={60}>极速</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto flex justify-center">
        <div
          className="inline-grid gap-[1px] p-2 rounded-2xl bg-slate-900 border border-slate-800"
          style={{ gridTemplateColumns: `repeat(${COLS}, 16px)` }}
        >
          {grid.map((row, r) =>
            row.map((alive, c) => (
              <button
                key={`${r}-${c}`}
                onClick={() => toggleCell(r, c)}
                className={`w-4 h-4 rounded-[2px] transition-colors cursor-pointer ${
                  alive ? 'bg-emerald-500' : 'bg-zinc-200/70 dark:bg-zinc-800/80 hover:bg-zinc-300 dark:hover:bg-zinc-700'
                }`}
              />
            ))
          )}
        </div>
      </div>
      <p className="text-center text-xs text-slate-400">点击格子绘制活细胞，点击「开始演化」观察康威元胞自动机奇观</p>
    </div>
  );
};
