import React, { useState, useRef } from 'react';
import { Crosshair, RotateCcw, Trophy } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

const TOTAL_TARGETS = 25;

export const GameAimTrainer: React.FC = () => {
  const [status, setStatus] = useState<'idle' | 'playing' | 'done'>('idle');
  const [remaining, setRemaining] = useState(TOTAL_TARGETS);
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [avgMs, setAvgMs] = useState(0);
  const [bestMs, setBestMs] = useState(() => loadStorage('aim_best_ms', 0));
  const startTimeRef = useRef<number>(0);

  const randomPos = () => ({
    x: 10 + Math.random() * 80,
    y: 12 + Math.random() * 76,
  });

  const start = () => {
    setStatus('playing');
    setRemaining(TOTAL_TARGETS);
    setHits(0);
    setMisses(0);
    setAvgMs(0);
    setPos(randomPos());
    startTimeRef.current = performance.now();
  };

  const hitTarget = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (status !== 'playing') return;
    const nextHits = hits + 1;
    const nextRem = remaining - 1;
    setHits(nextHits);
    setRemaining(nextRem);

    if (nextRem <= 0) {
      const elapsed = performance.now() - startTimeRef.current;
      const avg = Math.round(elapsed / TOTAL_TARGETS);
      setAvgMs(avg);
      setStatus('done');
      if (bestMs === 0 || avg < bestMs) {
        setBestMs(avg);
        saveStorage('aim_best_ms', avg);
      }
    } else {
      setPos(randomPos());
    }
  };

  const missClick = () => {
    if (status === 'playing') setMisses((m) => m + 1);
  };

  const accuracy = hits + misses > 0 ? Math.round((hits / (hits + misses)) * 100) : 100;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🎯 FPS 靶场瞄准训练</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            以最快速度连续精准点中 {TOTAL_TARGETS} 个红色靶心，测量你的平均单靶反应毫秒数
          </p>
        </div>
        <button
          onClick={start}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
        >
          <RotateCcw className="w-3.5 h-3.5" /> {status === 'idle' ? '开始测试' : '重新测试'}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs text-zinc-500">剩余目标</span>
          <span className="text-lg font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">{remaining}</span>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs text-zinc-500">命中率</span>
          <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{accuracy}%</span>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs text-zinc-500 inline-flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5 text-amber-500" /> 最佳均速
          </span>
          <span className="text-lg font-bold text-amber-600 dark:text-amber-400 tabular-nums">
            {bestMs > 0 ? `${bestMs}ms` : '--'}
          </span>
        </div>
      </div>

      <div
        onClick={missClick}
        className="relative h-[400px] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden cursor-crosshair select-none"
      >
        {status === 'playing' && (
          <button
            onClick={hitTarget}
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-rose-500 hover:bg-rose-600 border-4 border-white dark:border-zinc-900 shadow-md flex items-center justify-center active:scale-90 transition-transform"
            aria-label="目标靶心"
          >
            <span className="w-3.5 h-3.5 rounded-full bg-white" />
          </button>
        )}

        {status !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-zinc-50/70 dark:bg-zinc-950/70">
            <Crosshair className="w-10 h-10 text-rose-500" />
            {status === 'idle' ? (
              <>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">准备好了吗？</h3>
                <p className="text-xs text-zinc-500">点击下方按钮立即开始，依次消灭 {TOTAL_TARGETS} 个目标靶</p>
              </>
            ) : (
              <>
                <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
                  平均每靶耗时 <span className="text-rose-600">{avgMs} ms</span>
                </h3>
                <p className="text-xs text-zinc-500">
                  命中 {hits} 次 · 空枪 {misses} 次 · 准确率 {accuracy}% ·{' '}
                  {avgMs < 350 ? '职业哥水准！' : avgMs < 500 ? '黄金狙击手！' : '稳健发挥，继续提速！'}
                </p>
              </>
            )}
            <button
              onClick={start}
              className="mt-1 px-5 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-semibold"
            >
              {status === 'idle' ? '开始靶场训练' : '再来一轮'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
