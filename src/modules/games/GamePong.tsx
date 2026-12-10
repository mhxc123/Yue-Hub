import React, { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

const W = 560;
const H = 340;
const PADDLE_H = 74;

export const GamePong: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [pScore, setPScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [status, setStatus] = useState<'ready' | 'playing' | 'over'>('ready');

  const stRef = useRef({
    py: H / 2 - PADDLE_H / 2,
    aiY: H / 2 - PADDLE_H / 2,
    bx: W / 2,
    by: H / 2,
    vx: 4.6,
    vy: 2.8,
    ps: 0,
    as: 0,
  });

  const resetBall = (dir: number) => {
    stRef.current.bx = W / 2;
    stRef.current.by = H / 2;
    stRef.current.vx = dir * 4.6;
    stRef.current.vy = (Math.random() - 0.5) * 5;
  };

  const start = () => {
    stRef.current = { py: H / 2 - PADDLE_H / 2, aiY: H / 2 - PADDLE_H / 2, bx: W / 2, by: H / 2, vx: 4.6, vy: 2.8, ps: 0, as: 0 };
    setPScore(0);
    setAiScore(0);
    setStatus('playing');
  };

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d')!;
      const st = stRef.current;

      ctx.fillStyle = '#18181b';
      ctx.fillRect(0, 0, W, H);

      // Center dashed line
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(W / 2, 0);
      ctx.lineTo(W / 2, H);
      ctx.stroke();
      ctx.setLineDash([]);

      if (status === 'playing') {
        st.bx += st.vx;
        st.by += st.vy;

        if (st.by < 8 || st.by > H - 8) {
          st.vy = -st.vy;
          audioEngine.playSfx('click');
        }

        // AI tracking
        const aiCenter = st.aiY + PADDLE_H / 2;
        if (aiCenter < st.by - 10) st.aiY = Math.min(H - PADDLE_H, st.aiY + 3.9);
        else if (aiCenter > st.by + 10) st.aiY = Math.max(0, st.aiY - 3.9);

        // Left player paddle
        if (st.bx <= 24 && st.bx >= 12 && st.by >= st.py && st.by <= st.py + PADDLE_H && st.vx < 0) {
          st.vx = Math.min(8.5, -st.vx * 1.05);
          st.vy = ((st.by - (st.py + PADDLE_H / 2)) / (PADDLE_H / 2)) * 5.2;
          audioEngine.playSfx('pop');
        }
        // Right AI paddle
        if (st.bx >= W - 24 && st.bx <= W - 12 && st.by >= st.aiY && st.by <= st.aiY + PADDLE_H && st.vx > 0) {
          st.vx = -Math.min(8.5, st.vx * 1.05);
          st.vy = ((st.by - (st.aiY + PADDLE_H / 2)) / (PADDLE_H / 2)) * 5.2;
          audioEngine.playSfx('move');
        }

        if (st.bx < 0) {
          st.as += 1;
          setAiScore(st.as);
          audioEngine.playSfx('gameover');
          if (st.as >= 7) setStatus('over');
          else resetBall(1);
        } else if (st.bx > W) {
          st.ps += 1;
          setPScore(st.ps);
          audioEngine.playSfx('score');
          if (st.ps >= 7) {
            setStatus('over');
            audioEngine.playSfx('win');
          } else resetBall(-1);
        }
      }

      // Draw paddles & ball
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.roundRect(12, st.py, 10, PADDLE_H, 5); ctx.fill();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.roundRect(W - 22, st.aiY, 10, PADDLE_H, 5); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(st.bx, st.by, 7, 0, Math.PI * 2); ctx.fill();

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [status]);

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const y = ((e.clientY - rect.top) / rect.height) * H;
    stRef.current.py = Math.max(0, Math.min(H - PADDLE_H, y - PADDLE_H / 2));
  };

  return (
    <div className="max-w-xl mx-auto space-y-4">
      <div className="flex items-center justify-between text-sm font-bold">
        <span className="text-sky-500">你：{pScore}</span>
        <span className="text-xs text-slate-400">先得 7 分获胜</span>
        <span className="text-rose-500">AI：{aiScore}</span>
        <button onClick={start} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs flex items-center gap-1 cursor-pointer">
          <RotateCcw className="w-3.5 h-3.5" /> 重来
        </button>
      </div>

      <div className="relative flex justify-center">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          onPointerMove={onMove}
          className="rounded-2xl border border-zinc-800 shadow-lg max-w-full touch-none cursor-none"
        />
        {status !== 'playing' && (
          <div className="absolute inset-0 rounded-2xl bg-black/60 flex flex-col items-center justify-center gap-3 text-white">
            <div className="text-lg font-bold">
              {status === 'over' ? (pScore >= 7 ? '🎉 恭喜击败 AI！' : '🤖 AI 赢下本局') : '经典乒乓球 Pong'}
            </div>
            <button onClick={start} className="px-5 py-2 rounded-xl bg-white text-zinc-900 font-bold text-sm flex items-center gap-1.5 cursor-pointer">
              <Play className="w-4 h-4" /> 开始对打
            </button>
          </div>
        )}
      </div>
      <p className="text-center text-xs text-slate-400">上下移动鼠标或手指控制左侧蓝色球拍</p>
    </div>
  );
};
