import React, { useState } from 'react';
import { RotateCcw, Trophy } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import { loadStorage, saveStorage } from '../../utils/storage';

function makeSolvablePuzzle(size: number): number[] {
  const total = size * size;
  const arr = Array.from({ length: total }, (_, i) => (i + 1) % total);
  // Perform 250 random valid blank moves so puzzle is guaranteed 100% solvable
  let blank = total - 1;
  for (let i = 0; i < 250; i++) {
    const r = Math.floor(blank / size);
    const c = blank % size;
    const neighbors: number[] = [];
    if (r > 0) neighbors.push(blank - size);
    if (r < size - 1) neighbors.push(blank + size);
    if (c > 0) neighbors.push(blank - 1);
    if (c < size - 1) neighbors.push(blank + 1);
    const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
    [arr[blank], arr[pick]] = [arr[pick], arr[blank]];
    blank = pick;
  }
  return arr;
}

export const GamePuzzle15: React.FC = () => {
  const [size, setSize] = useState(4);
  const [tiles, setTiles] = useState<number[]>(() => makeSolvablePuzzle(4));
  const [moves, setMoves] = useState(0);
  const [best, setBest] = useState<number>(() => loadStorage('best_puzzle_4', 0));

  const isSolved = tiles.every((v, idx) => v === (idx + 1) % (size * size));

  const reset = (s = size) => {
    setSize(s);
    setTiles(makeSolvablePuzzle(s));
    setMoves(0);
    setBest(loadStorage(`best_puzzle_${s}`, 0));
    audioEngine.playSfx('click');
  };

  const clickTile = (idx: number) => {
    if (isSolved) return;
    const blank = tiles.indexOf(0);
    const r1 = Math.floor(idx / size), c1 = idx % size;
    const r2 = Math.floor(blank / size), c2 = blank % size;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

    const next = [...tiles];
    [next[idx], next[blank]] = [next[blank], next[idx]];
    const nextMoves = moves + 1;
    setTiles(next);
    setMoves(nextMoves);
    audioEngine.playSfx('move');

    if (next.every((v, i) => v === (i + 1) % (size * size))) {
      audioEngine.playSfx('win');
      if (best === 0 || nextMoves < best) {
        setBest(nextMoves);
        saveStorage(`best_puzzle_${size}`, nextMoves);
      }
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {[3, 4].map((s) => (
            <button
              key={s}
              onClick={() => reset(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                size === s ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
              }`}
            >
              {s}×{s} 华容道
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-sm font-bold">
          <span>步数：{moves}</span>
          <span className="text-amber-500 flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" /> {best || '--'}
          </span>
          <button onClick={() => reset(size)} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs flex items-center gap-1 cursor-pointer">
            <RotateCcw className="w-3.5 h-3.5" /> 打乱
          </button>
        </div>
      </div>

      {isSolved && moves > 0 && (
        <div className="p-3 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-center font-bold text-sm">
          🎉 复原成功！共使用 {moves} 步
        </div>
      )}

      <div
        className="grid gap-2.5 p-3.5 rounded-3xl bg-slate-900 border border-slate-800 aspect-square shadow-sm"
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
      >
        {tiles.map((v, idx) => (
          <button
            key={idx}
            onClick={() => clickTile(idx)}
            className={`rounded-2xl font-extrabold text-2xl sm:text-3xl flex items-center justify-center transition-all select-none ${
              v === 0
                ? 'bg-transparent cursor-default'
                : v === idx + 1
                ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-600 dark:text-emerald-400 cursor-pointer hover:scale-[1.02]'
                : 'bg-slate-800 border border-slate-700 cursor-pointer hover:scale-[1.02]'
            }`}
          >
            {v || ''}
          </button>
        ))}
      </div>
      <p className="text-center text-xs text-slate-400">点击与空格相邻的数字方块，按 1 ~ {size * size - 1} 顺序排列即通关</p>
    </div>
  );
};
