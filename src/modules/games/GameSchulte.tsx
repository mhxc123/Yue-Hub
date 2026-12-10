import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Trophy } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import { loadStorage, saveStorage } from '../../utils/storage';

function shuffleNums(n: number): number[] {
  const arr = Array.from({ length: n * n }, (_, i) => i + 1);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const GameSchulte: React.FC = () => {
  const [size, setSize] = useState<5 | 6>(5);
  const [nums, setNums] = useState<number[]>(() => shuffleNums(5));
  const [nextNum, setNextNum] = useState(1);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [best, setBest] = useState<number>(() => loadStorage('best_schulte_5', 0));
  const startRef = useRef<number>(0);

  const reset = (s: 5 | 6 = size) => {
    setSize(s);
    setNums(shuffleNums(s));
    setNextNum(1);
    setRunning(false);
    setDone(false);
    setElapsed(0);
    setBest(loadStorage(`best_schulte_${s}`, 0));
    audioEngine.playSfx('click');
  };

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    const tick = () => {
      setElapsed(Math.round(performance.now() - startRef.current));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  const click = (val: number) => {
    if (done) return;
    if (val !== nextNum) {
      audioEngine.playSfx('gameover');
      return;
    }
    if (val === 1) {
      startRef.current = performance.now();
      setRunning(true);
    }
    audioEngine.playSfx('pop');
    if (val === size * size) {
      const total = Math.round(performance.now() - startRef.current);
      setElapsed(total);
      setRunning(false);
      setDone(true);
      audioEngine.playSfx('win');
      if (best === 0 || total < best) {
        setBest(total);
        saveStorage(`best_schulte_${size}`, total);
      }
    } else {
      setNextNum(val + 1);
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {([5, 6] as const).map((s) => (
            <button
              key={s}
              onClick={() => reset(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                size === s ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
              }`}
            >
              {s}×{s} 方格
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-sm font-bold font-mono">
          <span>{(elapsed / 1000).toFixed(2)}s</span>
          <span className="text-amber-500 flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" /> {best ? `${(best / 1000).toFixed(2)}s` : '--'}
          </span>
          <button onClick={() => reset(size)} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-sans flex items-center gap-1 cursor-pointer">
            <RotateCcw className="w-3.5 h-3.5" /> 重洗
          </button>
        </div>
      </div>

      {done ? (
        <div className="p-4 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-center font-bold text-sm">
          🎉 完成 {size}×{size} 舒尔特方格！用时 {(elapsed / 1000).toFixed(2)} 秒
        </div>
      ) : (
        <div className="text-center text-xs text-slate-400">
          请按顺序点击数字 1 → {size * size}，当前需要找：<strong className="text-base text-blue-600 dark:text-blue-400">{nextNum}</strong>
        </div>
      )}

      <div
        className="grid gap-2 p-3 rounded-3xl bg-slate-900 border border-slate-800 aspect-square"
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
      >
        {nums.map((n) => {
          const hit = n < nextNum || done;
          return (
            <button
              key={n}
              onClick={() => click(n)}
              className={`rounded-xl font-extrabold text-lg sm:text-xl flex items-center justify-center transition-all cursor-pointer select-none ${
                hit
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                  : 'bg-slate-800 hover:border-zinc-400 border border-slate-700 active:scale-95'
              }`}
            >
              {n}
            </button>
          );
        })}
      </div>
    </div>
  );
};
