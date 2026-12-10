import React, { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Trophy } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import { loadStorage, saveStorage } from '../../utils/storage';

const W = 520;
const H = 380;

interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  color: string;
}

function createBricks(level: number): Brick[] {
  const rows = Math.min(6, 4 + level);
  const cols = 8;
  const pad = 8;
  const bw = (W - 40 - pad * (cols - 1)) / cols;
  const bh = 18;
  const colors = ['#f43f5e', '#f59e0b', '#10b981', '#06b6d4', '#6366f1', '#8b5cf6'];
  const list: Brick[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      list.push({
        x: 20 + c * (bw + pad),
        y: 36 + r * (bh + pad),
        w: bw,
        h: bh,
        hp: r === 0 && level > 1 ? 2 : 1,
        color: colors[r % colors.length],
      });
    }
  }
  return list;
}

export const GameBreakout: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => loadStorage('best_breakout', 0));
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [status, setStatus] = useState<'ready' | 'playing' | 'over'>('ready');

  const stateRef = useRef({
    paddleX: W / 2 - 46,
    paddleW: 92,
    ballX: W / 2,
    ballY: H - 46,
    dx: 3.4,
    dy: -3.6,
    bricks: createBricks(1),
    score: 0,
    lives: 3,
    level: 1,
    left: false,
    right: false,
  });

  const resetGame = (startImmediately = true) => {
    stateRef.current = {
      paddleX: W / 2 - 46,
      paddleW: 92,
      ballX: W / 2,
      ballY: H - 46,
      dx: 3.4,
      dy: -3.6,
      bricks: createBricks(1),
      score: 0,
      lives: 3,
      level: 1,
      left: false,
      right: false,
    };
    setScore(0);
    setLives(3);
    setLevel(1);
    setStatus(startImmediately ? 'playing' : 'ready');
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') stateRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd') stateRef.current.right = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') stateRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd') stateRef.current.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d')!;
      const st = stateRef.current;

      ctx.fillStyle = '#18181b';
      ctx.fillRect(0, 0, W, H);

      if (status === 'playing') {
        if (st.left) st.paddleX = Math.max(8, st.paddleX - 6.5);
        if (st.right) st.paddleX = Math.min(W - st.paddleW - 8, st.paddleX + 6.5);

        st.ballX += st.dx;
        st.ballY += st.dy;

        if (st.ballX < 8 || st.ballX > W - 8) {
          st.dx = -st.dx;
          audioEngine.playSfx('click');
        }
        if (st.ballY < 8) {
          st.dy = -st.dy;
          audioEngine.playSfx('click');
        }

        // Paddle collision
        if (
          st.ballY >= H - 28 &&
          st.ballY <= H - 16 &&
          st.ballX >= st.paddleX &&
          st.ballX <= st.paddleX + st.paddleW &&
          st.dy > 0
        ) {
          const hitPos = (st.ballX - (st.paddleX + st.paddleW / 2)) / (st.paddleW / 2);
          st.dx = hitPos * 4.8;
          st.dy = -Math.abs(st.dy);
          audioEngine.playSfx('move');
        }

        // Bricks collision
        for (const b of st.bricks) {
          if (b.hp <= 0) continue;
          if (st.ballX > b.x && st.ballX < b.x + b.w && st.ballY > b.y && st.ballY < b.y + b.h) {
            st.dy = -st.dy;
            b.hp -= 1;
            st.score += 10;
            setScore(st.score);
            if (st.score > best) {
              setBest(st.score);
              saveStorage('best_breakout', st.score);
            }
            audioEngine.playSfx('pop');
            break;
          }
        }

        // Next level check
        if (st.bricks.every((b) => b.hp <= 0)) {
          st.level += 1;
          setLevel(st.level);
          st.bricks = createBricks(st.level);
          st.ballX = W / 2;
          st.ballY = H - 46;
          st.dx = (st.dx > 0 ? 1 : -1) * Math.min(5.5, 3.4 + st.level * 0.4);
          st.dy = -Math.min(5.8, 3.6 + st.level * 0.4);
          audioEngine.playSfx('win');
        }

        // Bottom miss
        if (st.ballY > H + 10) {
          st.lives -= 1;
          setLives(st.lives);
          if (st.lives <= 0) {
            setStatus('over');
            audioEngine.playSfx('gameover');
          } else {
            st.ballX = W / 2;
            st.ballY = H - 46;
            st.dy = -Math.abs(st.dy);
          }
        }
      }

      // Draw bricks
      st.bricks.forEach((b) => {
        if (b.hp <= 0) return;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, b.w, b.h, 5);
        ctx.fill();
        if (b.hp > 1) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      });

      // Draw paddle
      ctx.fillStyle = '#fafafa';
      ctx.beginPath();
      ctx.roundRect(st.paddleX, H - 22, st.paddleW, 11, 6);
      ctx.fill();

      // Draw ball
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(st.ballX, st.ballY, 7, 0, Math.PI * 2);
      ctx.fill();

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [status, best]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    stateRef.current.paddleX = Math.max(8, Math.min(W - stateRef.current.paddleW - 8, relX - stateRef.current.paddleW / 2));
  };

  return (
    <div className="max-w-xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2.5 text-sm font-semibold">
          <span className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800">得分：{score}</span>
          <span className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800">第 {level} 关</span>
          <span className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800">{'❤️'.repeat(Math.max(0, lives))}</span>
          <span className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-1 text-amber-400">
            <Trophy className="w-3.5 h-3.5" /> {best}
          </span>
        </div>
        <button
          onClick={() => resetGame(true)}
          className="px-3.5 py-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> 重开
        </button>
      </div>

      <div className="relative flex justify-center">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          onMouseMove={handleMouseMove}
          className="rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-lg max-w-full cursor-none"
        />
        {status !== 'playing' && (
          <div className="absolute inset-0 rounded-2xl bg-black/60 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3 text-white">
            <div className="text-3xl">{status === 'over' ? '🧱' : '🏓'}</div>
            <div className="text-xl font-bold">{status === 'over' ? `游戏结束 · 得分 ${score}` : '经典打砖块'}</div>
            <button
              onClick={() => resetGame(true)}
              className="px-5 py-2 rounded-xl bg-white text-zinc-900 font-semibold text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-4 h-4" /> {status === 'over' ? '再来一局' : '开始游戏'}
            </button>
          </div>
        )}
      </div>
      <p className="text-center text-xs text-slate-400">移动鼠标或使用键盘 ← → / A D 控制挡板反弹小球</p>
    </div>
  );
};
