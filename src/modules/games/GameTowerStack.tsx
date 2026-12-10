import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RotateCcw, Trophy } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

interface Block {
  x: number;
  width: number;
  hue: number;
}

const CANVAS_W = 360;
const CANVAS_H = 440;
const BLOCK_H = 26;

export const GameTowerStack: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => loadStorage('stack_best', 0));
  const [status, setStatus] = useState<'idle' | 'playing' | 'over'>('idle');
  const [perfectText, setPerfectText] = useState('');

  const stateRef = useRef<{
    stack: Block[];
    current: { x: number; width: number; dir: number; speed: number; hue: number };
    running: boolean;
  }>({
    stack: [{ x: 90, width: 180, hue: 205 }],
    current: { x: 20, width: 180, dir: 1, speed: 2.6, hue: 217 },
    running: false,
  });

  const start = useCallback(() => {
    stateRef.current = {
      stack: [{ x: 90, width: 180, hue: 205 }],
      current: { x: 20, width: 180, dir: 1, speed: 2.6, hue: 217 },
      running: true,
    };
    setScore(0);
    setPerfectText('');
    setStatus('playing');
  }, []);

  const drop = useCallback(() => {
    const st = stateRef.current;
    if (!st.running) return;
    const prev = st.stack[st.stack.length - 1];
    const cur = st.current;

    const overlapStart = Math.max(prev.x, cur.x);
    const overlapEnd = Math.min(prev.x + prev.width, cur.x + cur.width);
    let overlapW = overlapEnd - overlapStart;

    if (overlapW <= 2) {
      st.running = false;
      setStatus('over');
      return;
    }

    let placedX = overlapStart;
    // Perfect snap tolerance
    if (Math.abs(cur.x - prev.x) <= 6) {
      placedX = prev.x;
      overlapW = Math.min(200, prev.width + 4);
      setPerfectText('PERFECT! +宽度');
      window.setTimeout(() => setPerfectText(''), 700);
    }

    const nextHue = (cur.hue + 14) % 360;
    st.stack.push({ x: placedX, width: overlapW, hue: cur.hue });
    const nextScore = st.stack.length - 1;
    setScore(nextScore);
    if (nextScore > best) {
      setBest(nextScore);
      saveStorage('stack_best', nextScore);
    }

    st.current = {
      x: Math.random() < 0.5 ? 10 : CANVAS_W - overlapW - 10,
      width: overlapW,
      dir: Math.random() < 0.5 ? 1 : -1,
      speed: Math.min(6.4, 2.6 + nextScore * 0.12),
      hue: nextHue,
    };
  }, [best]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (status === 'playing') drop();
        else start();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [status, drop, start]);

  useEffect(() => {
    let rafId = 0;
    const render = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      const st = stateRef.current;

      if (st.running) {
        st.current.x += st.current.dir * st.current.speed;
        if (st.current.x <= 0) {
          st.current.x = 0;
          st.current.dir = 1;
        } else if (st.current.x + st.current.width >= CANVAS_W) {
          st.current.x = CANVAS_W - st.current.width;
          st.current.dir = -1;
        }
      }

      if (ctx) {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        const visibleOffset = Math.max(0, st.stack.length - 11);
        const drawBlock = (b: { x: number; width: number; hue: number }, index: number) => {
          const y = CANVAS_H - (index - visibleOffset + 1) * BLOCK_H - 16;
          if (y > CANVAS_H || y < -BLOCK_H) return;
          ctx.fillStyle = `hsl(${b.hue}, 72%, 56%)`;
          ctx.beginPath();
          ctx.roundRect(b.x, y, b.width, BLOCK_H - 2, 5);
          ctx.fill();
        };

        st.stack.forEach((b, i) => drawBlock(b, i));
        if (st.running) {
          drawBlock(st.current, st.stack.length);
        }
      }

      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🏗️ 极简叠叠高塔</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            点击画布或按空格键精准落块，完美对齐触发加宽奖励，挑战极限高度
          </p>
        </div>
        <button
          onClick={start}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200"
        >
          <RotateCcw className="w-3.5 h-3.5" /> 重来
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs text-zinc-500">当前层数</span>
          <span className="text-lg font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">{score} 层</span>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs text-zinc-500 inline-flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5 text-amber-500" /> 最高记录
          </span>
          <span className="text-lg font-bold text-amber-600 dark:text-amber-400 tabular-nums">{best} 层</span>
        </div>
      </div>

      <div className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex justify-center">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onClick={() => (status === 'playing' ? drop() : start())}
          className="rounded-xl border border-zinc-200 cursor-pointer max-w-full"
        />

        {perfectText && (
          <div className="pointer-events-none absolute top-10 px-3 py-1 rounded-full bg-amber-400 text-zinc-950 text-xs font-black shadow-md">
            {perfectText}
          </div>
        )}

        {status !== 'playing' && (
          <div className="absolute inset-4 rounded-xl bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xs flex flex-col items-center justify-center gap-3 text-center">
            <div className="text-4xl">🏗️</div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              {status === 'over' ? `高塔封顶：${score} 层！` : '点击或按空格开始盖楼'}
            </h3>
            <button
              onClick={start}
              className="px-5 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-semibold"
            >
              {status === 'over' ? '再来一局' : '开始堆叠'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
