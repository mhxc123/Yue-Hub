import React, { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Trophy } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import { loadStorage, saveStorage } from '../../utils/storage';

const W = 420;
const H = 500;

export const GameSpaceShooter: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => loadStorage('best_shooter', 0));
  const [status, setStatus] = useState<'ready' | 'playing' | 'over'>('ready');

  const stRef = useRef({
    px: W / 2,
    bullets: [] as { x: number; y: number }[],
    enemies: [] as { x: number; y: number; r: number; speed: number; color: string }[],
    frame: 0,
    score: 0,
  });

  const start = () => {
    stRef.current = { px: W / 2, bullets: [], enemies: [], frame: 0, score: 0 };
    setScore(0);
    setStatus('playing');
  };

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d')!;
      const st = stRef.current;

      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, W, H);

      // Subtle starfield
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      for (let i = 0; i < 24; i++) {
        const sx = (i * 97) % W;
        const sy = (i * 53 + st.frame * 1.2) % H;
        ctx.fillRect(sx, sy, 2, 2);
      }

      if (status === 'playing') {
        st.frame += 1;
        if (st.frame % 10 === 0) {
          st.bullets.push({ x: st.px, y: H - 46 });
        }
        const spawnRate = Math.max(16, 42 - Math.floor(st.score / 120));
        if (st.frame % spawnRate === 0) {
          const colors = ['#f43f5e', '#f59e0b', '#38bdf8', '#a855f7'];
          st.enemies.push({
            x: 24 + Math.random() * (W - 48),
            y: -16,
            r: 13 + Math.random() * 6,
            speed: 1.8 + Math.random() * 1.6 + st.score * 0.002,
            color: colors[Math.floor(Math.random() * colors.length)],
          });
        }

        st.bullets.forEach((b) => { b.y -= 8; });
        st.bullets = st.bullets.filter((b) => b.y > -10);

        st.enemies.forEach((e) => { e.y += e.speed; });

        // Collisions
        for (let ei = st.enemies.length - 1; ei >= 0; ei--) {
          const e = st.enemies[ei];
          // Hit player or bottom
          if (e.y > H - 20 || Math.hypot(e.x - st.px, e.y - (H - 36)) < e.r + 14) {
            setStatus('over');
            audioEngine.playSfx('gameover');
            break;
          }
          for (let bi = st.bullets.length - 1; bi >= 0; bi--) {
            const b = st.bullets[bi];
            if (Math.hypot(e.x - b.x, e.y - b.y) < e.r + 5) {
              st.enemies.splice(ei, 1);
              st.bullets.splice(bi, 1);
              st.score += 10;
              setScore(st.score);
              if (st.score > best) {
                setBest(st.score);
                saveStorage('best_shooter', st.score);
              }
              audioEngine.playSfx('pop');
              break;
            }
          }
        }
      }

      // Draw bullets
      ctx.fillStyle = '#38bdf8';
      st.bullets.forEach((b) => {
        ctx.fillRect(b.x - 2, b.y - 8, 4, 12);
      });

      // Draw enemies
      st.enemies.forEach((e) => {
        ctx.fillStyle = e.color;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw player ship
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(st.px, H - 52);
      ctx.lineTo(st.px - 16, H - 22);
      ctx.lineTo(st.px + 16, H - 22);
      ctx.closePath();
      ctx.fill();

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [status, best]);

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    stRef.current.px = Math.max(20, Math.min(W - 20, x));
  };

  return (
    <div className="max-w-md mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-2.5 text-sm font-bold">
          <span className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800">得分：{score}</span>
          <span className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-amber-500 flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" /> {best}
          </span>
        </div>
        <button onClick={start} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer">
          <RotateCcw className="w-3.5 h-3.5" /> 重开
        </button>
      </div>

      <div className="relative flex justify-center">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          onPointerMove={onMove}
          className="rounded-2xl border border-zinc-800 shadow-lg max-w-full touch-none cursor-crosshair"
        />
        {status !== 'playing' && (
          <div className="absolute inset-0 rounded-2xl bg-black/60 flex flex-col items-center justify-center gap-3 text-white">
            <div className="text-3xl">🚀</div>
            <div className="text-lg font-bold">{status === 'over' ? `战机被击落 · 得分 ${score}` : '星际飞机大战'}</div>
            <button onClick={start} className="px-5 py-2 rounded-xl bg-white text-zinc-900 font-bold text-sm flex items-center gap-1.5 cursor-pointer">
              <Play className="w-4 h-4" /> {status === 'over' ? '再来一局' : '开始出击'}
            </button>
          </div>
        )}
      </div>
      <p className="text-center text-xs text-slate-400">左右移动鼠标或手指操控战机，自动发射激光击落陨石</p>
    </div>
  );
};
