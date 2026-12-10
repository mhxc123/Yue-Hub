import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

const DISK_COLORS = ['#ef4444', '#f59e0b', '#10b981', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'];

function makeTowers(n: number): number[][] {
  return [Array.from({ length: n }, (_, i) => n - i), [], []];
}

export const GameHanoi: React.FC = () => {
  const [n, setN] = useState(4);
  const [towers, setTowers] = useState<number[][]>(() => makeTowers(4));
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);

  const minMoves = (1 << n) - 1;
  const solved = towers[2].length === n;

  const reset = (nextN = n) => {
    setN(nextN);
    setTowers(makeTowers(nextN));
    setSelected(null);
    setMoves(0);
    audioEngine.playSfx('click');
  };

  const clickTower = (idx: number) => {
    if (solved) return;
    if (selected === null) {
      if (towers[idx].length > 0) {
        setSelected(idx);
        audioEngine.playSfx('click');
      }
      return;
    }
    if (selected === idx) {
      setSelected(null);
      return;
    }
    const from = towers[selected];
    const to = towers[idx];
    const disk = from[from.length - 1];
    if (to.length > 0 && to[to.length - 1] < disk) {
      audioEngine.playSfx('gameover');
      setSelected(null);
      return;
    }
    const next = towers.map((t) => [...t]);
    next[idx].push(next[selected].pop()!);
    setTowers(next);
    setSelected(null);
    setMoves((m) => m + 1);
    if (next[2].length === n) audioEngine.playSfx('win');
    else audioEngine.playSfx('move');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {[3, 4, 5, 6].map((cnt) => (
            <button
              key={cnt}
              onClick={() => reset(cnt)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                n === cnt ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
              }`}
            >
              {cnt} 层
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-xs font-bold">
          <span>当前步数：<strong className="text-blue-500">{moves}</strong></span>
          <span className="text-slate-400">理论最少：{minMoves} 步</span>
          <button onClick={() => reset(n)} className="px-3 py-1.5 rounded-xl bg-slate-800 flex items-center gap-1 cursor-pointer">
            <RotateCcw className="w-3.5 h-3.5" /> 重置
          </button>
        </div>
      </div>

      {solved && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-center font-bold text-sm">
          🎉 恭喜完成 {n} 层汉诺塔！共用 {moves} 步（理论最少 {minMoves} 步）
        </div>
      )}

      <div className="grid grid-cols-3 gap-4 p-6 rounded-3xl bg-slate-900 border border-slate-800">
        {towers.map((peg, idx) => (
          <button
            key={idx}
            onClick={() => clickTower(idx)}
            className={`relative h-56 rounded-2xl border-2 flex flex-col-reverse items-center justify-start pb-3 pt-6 transition-all cursor-pointer ${
              selected === idx
                ? 'border-blue-500 bg-blue-500/10'
                : 'border-slate-800 bg-slate-950/60 hover:border-zinc-400'
            }`}
          >
            {/* Vertical rod */}
            <div className="absolute bottom-3 top-8 w-2 rounded-full bg-zinc-300 dark:bg-zinc-700 pointer-events-none" />
            <div className="relative z-10 w-full flex flex-col-reverse items-center gap-1.5 px-2">
              {peg.map((disk) => (
                <div
                  key={disk}
                  style={{
                    width: `${34 + (disk / n) * 62}%`,
                    backgroundColor: DISK_COLORS[(disk - 1) % DISK_COLORS.length],
                  }}
                  className="h-6 rounded-lg text-white text-xs font-bold flex items-center justify-center shadow-sm"
                >
                  {disk}
                </div>
              ))}
            </div>
            <span className="absolute top-2 text-[11px] font-bold text-slate-400">
              {['A 起始柱', 'B 辅助柱', 'C 目标柱'][idx]}
            </span>
          </button>
        ))}
      </div>
      <p className="text-center text-xs text-slate-400">将全部圆盘从 A 柱完整移到 C 柱，每次只能移动一个顶层圆盘且大盘不能压在小盘上</p>
    </div>
  );
};
