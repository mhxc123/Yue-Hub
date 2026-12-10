import React, { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Trophy } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import { loadStorage, saveStorage } from '../../utils/storage';

const W = 640;
const H = 220;
const GROUND_Y = 176;

export const GameDino: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => loadStorage('best_dino', 0));
  const [status, setStatus] = useState<'ready' | 'playing' | 'over'>('ready');

  const stRef = useRef({
    dinoY: GROUND_Y - 36,
    vy: 0,
    ducking: false,
    speed: 5.5,
    dist: 0,
    obstacles: [] as { x: number; w: number; h: number; y: number }[],
    nextSpawn: 40,
  });

  const jump = () => {
    const st = stRef.current;
    if (status !== 'playing') {
      start();
      return;
    }
    if (st.dinoY >= GROUND_Y - 37) {
      st.vy = -11.8;
      audioEngine.playSfx('move');
    }
  };

  const start = () => {
    stRef.current = {
      dinoY: GROUND_Y - 36,
      vy: 0,
      ducking: false,
      speed: 5.6,
      dist: 0,
      obstacles: [],
      nextSpawn: 45,
    };
    setScore(0);
    setStatus('playing');
  };

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w') {
        e.preventDefault();
        jump();
      }
      if (e.key === 'ArrowDown' || e.key === 's') {
        e.preventDefault();
        stRef.current.ducking = true;
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 's') stRef.current.ducking = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [status]);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d')!;
      const st = stRef.current;

      // Clean minimalist paper canvas
      ctx.fillStyle = '#fafafa';
      ctx.fillRect(0, 0, W, H);

      // Ground line
      ctx.strokeStyle = '#d4d4d8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y);
      ctx.lineTo(W, GROUND_Y);
      ctx.stroke();

      const dinoH = st.ducking ? 22 : 36;
      const dinoW = st.ducking ? 40 : 28;

      if (status === 'playing') {
        st.dist += 1;
        st.speed = Math.min(11.5, 5.6 + st.dist * 0.0022);
        const curScore = Math.floor(st.dist / 6);
        if (curScore !== score) {
          setScore(curScore);
          if (curScore > best) {
            setBest(curScore);
            saveStorage('best_dino', curScore);
          }
        }

        // Physics
        st.vy += 0.65;
        st.dinoY += st.vy;
        if (st.dinoY > GROUND_Y - dinoH) {
          st.dinoY = GROUND_Y - dinoH;
          st.vy = 0;
        }

        // Spawn obstacles
        st.nextSpawn -= 1;
        if (st.nextSpawn <= 0) {
          const isBird = curScore > 80 && Math.random() < 0.28;
          if (isBird) {
            st.obstacles.push({ x: W + 20, w: 30, h: 18, y: GROUND_Y - 46 });
          } else {
            const h = 26 + Math.floor(Math.random() * 20);
            st.obstacles.push({ x: W + 20, w: 18 + Math.floor(Math.random() * 14), h, y: GROUND_Y - h });
          }
          st.nextSpawn = Math.max(36, 85 - st.speed * 3.5 + Math.random() * 35);
        }

        // Move & collide
        st.obstacles.forEach((o) => { o.x -= st.speed; });
        st.obstacles = st.obstacles.filter((o) => o.x + o.w > -10);

        const dx = 60;
        for (const o of st.obstacles) {
          if (
            dx + 4 < o.x + o.w - 3 &&
            dx + dinoW - 4 > o.x + 3 &&
            st.dinoY + 4 < o.y + o.h - 3 &&
            st.dinoY + dinoH - 4 > o.y + 3
          ) {
            setStatus('over');
            audioEngine.playSfx('gameover');
            break;
          }
        }
      }

      // Draw Dino
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.roundRect(60, st.dinoY, dinoW, dinoH, 6);
      ctx.fill();
      // Eye
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(60 + dinoW - 9, st.dinoY + 6, 4, 4);

      // Draw Obstacles
      st.obstacles.forEach((o) => {
        ctx.fillStyle = o.y < GROUND_Y - 38 ? '#ef4444' : '#10b981';
        ctx.beginPath();
        ctx.roundRect(o.x, o.y, o.w, o.h, 4);
        ctx.fill();
      });

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [status, score, best]);

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-2.5 text-sm font-semibold">
          <span className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 font-mono">
            里程：{String(score).padStart(5, '0')}
          </span>
          <span className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-1 text-amber-400 font-mono">
            <Trophy className="w-3.5 h-3.5" /> {String(best).padStart(5, '0')}
          </span>
        </div>
        <button
          onClick={start}
          className="px-3.5 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> 重来
        </button>
      </div>

      <div className="relative flex justify-center">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          onClick={jump}
          className="rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm max-w-full cursor-pointer"
        />
        {status !== 'playing' && (
          <div className="absolute inset-0 rounded-2xl bg-black/45 flex flex-col items-center justify-center gap-2.5 text-white">
            <div className="text-lg font-bold">{status === 'over' ? `撞到障碍啦 · 里程 ${score}` : '极简小恐龙跑酷'}</div>
            <button
              onClick={start}
              className="px-5 py-2 rounded-xl bg-white text-zinc-900 font-semibold text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-4 h-4" /> {status === 'over' ? '再跑一次' : '按空格或点击开始'}
            </button>
          </div>
        )}
      </div>

      <div className="flex justify-center gap-3">
        <button onClick={jump} className="px-6 py-2.5 rounded-xl bg-slate-800 text-sm font-semibold cursor-pointer">
          跳跃 (空格 / ↑)
        </button>
        <button
          onMouseDown={() => { stRef.current.ducking = true; }}
          onMouseUp={() => { stRef.current.ducking = false; }}
          onMouseLeave={() => { stRef.current.ducking = false; }}
          className="px-6 py-2.5 rounded-xl bg-slate-800 text-sm font-semibold cursor-pointer"
        >
          长按下蹲 (↓)
        </button>
      </div>
    </div>
  );
};
