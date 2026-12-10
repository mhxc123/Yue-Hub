import React, { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Trophy } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import { loadStorage, saveStorage } from '../../utils/storage';

const W = 400;
const H = 480;
const GAP = 122;

export const GameFlappy: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => loadStorage('best_flappy', 0));
  const [status, setStatus] = useState<'ready' | 'playing' | 'over'>('ready');

  const stRef = useRef({
    y: H / 2,
    vy: 0,
    pipes: [] as { x: number; topH: number; passed: boolean }[],
    frame: 0,
    score: 0,
  });

  const flap = () => {
    if (status !== 'playing') {
      start();
      return;
    }
    stRef.current.vy = -6.8;
    audioEngine.playSfx('move');
  };

  const start = () => {
    stRef.current = { y: H / 2, vy: -5, pipes: [], frame: 0, score: 0 };
    setScore(0);
    setStatus('playing');
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'ArrowUp') {
        e.preventDefault();
        flap();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [status]);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d')!;
      const st = stRef.current;

      // Clean sky background
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#86efac';
      ctx.fillRect(0, H - 28, W, 28);

      if (status === 'playing') {
        st.frame += 1;
        st.vy += 0.36;
        st.y += st.vy;

        if (st.frame % 95 === 0) {
          const topH = 65 + Math.random() * (H - GAP - 150);
          st.pipes.push({ x: W + 20, topH, passed: false });
        }

        for (const p of st.pipes) {
          p.x -= 2.5;
          if (!p.passed && p.x + 48 < 90) {
            p.passed = true;
            st.score += 1;
            setScore(st.score);
            audioEngine.playSfx('score');
            if (st.score > best) {
              setBest(st.score);
              saveStorage('best_flappy', st.score);
            }
          }
          // Collision
          if (90 + 13 > p.x && 90 - 13 < p.x + 48) {
            if (st.y - 13 < p.topH || st.y + 13 > p.topH + GAP) {
              setStatus('over');
              audioEngine.playSfx('gameover');
            }
          }
        }
        st.pipes = st.pipes.filter((p) => p.x > -60);

        if (st.y < 14 || st.y > H - 40) {
          setStatus('over');
          audioEngine.playSfx('gameover');
        }
      }

      // Draw pipes
      ctx.fillStyle = '#16a34a';
      st.pipes.forEach((p) => {
        ctx.beginPath();
        ctx.roundRect(p.x, 0, 48, p.topH, [0, 0, 8, 8]);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(p.x, p.topH + GAP, 48, H - (p.topH + GAP) - 28, [8, 8, 0, 0]);
        ctx.fill();
      });

      // Draw bird
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(90, st.y, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(95, st.y - 4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.arc(96, st.y - 4, 2, 0, Math.PI * 2);
      ctx.fill();

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [status, best]);

  return (
    <div className="max-w-md mx-auto space-y-4">
      <div className="flex items-center justify-between text-sm font-bold">
        <span>得分：{score}</span>
        <span className="text-amber-500 flex items-center gap-1"><Trophy className="w-4 h-4" /> 最高：{best}</span>
        <button onClick={start} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs flex items-center gap-1 cursor-pointer">
          <RotateCcw className="w-3.5 h-3.5" /> 重来
        </button>
      </div>

      <div className="relative flex justify-center">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          onClick={flap}
          className="rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-lg max-w-full cursor-pointer"
        />
        {status !== 'playing' && (
          <div className="absolute inset-0 rounded-2xl bg-black/50 flex flex-col items-center justify-center gap-3 text-white">
            <div className="text-3xl">🐤</div>
            <div className="text-lg font-bold">{status === 'over' ? `坠落啦 · 得分 ${score}` : '极简飞翔小鸟'}</div>
            <button onClick={start} className="px-5 py-2 rounded-xl bg-white text-zinc-900 font-bold text-sm flex items-center gap-1.5 cursor-pointer">
              <Play className="w-4 h-4" /> {status === 'over' ? '再来一局' : '点击或按空格起飞'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
