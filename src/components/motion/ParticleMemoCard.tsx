import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Sparkles, Trash2 } from 'lucide-react';

// Effect 02 — Variant B: Production 3px Curl-Turbulence Particle Dissolve + 1.35x Exact Undo
interface ParticleMemoCardProps {
  darkMode: boolean;
}

interface Particle {
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  seed: number;
  delay: number;
  color: string;
}

const PRESETS = [
  '今天也要保持好心情，把高数作业和实验报告稳稳搞定 ✨',
  '把焦虑写下来然后点击粉碎，看着它化成粒子随风飘散 🍃',
  '提醒自己：晚上 11 点前放下手机，早睡是最好的效率外挂 🌙',
];

export const ParticleMemoCard: React.FC<ParticleMemoCardProps> = ({ darkMode }) => {
  const [noteIdx, setNoteIdx] = useState(0);
  const [status, setStatus] = useState<'idle' | 'dissolving' | 'gone' | 'rewinding'>('idle');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<'idle' | 'dissolving' | 'gone' | 'rewinding'>('idle');
  const progressRef = useRef(0);
  const particlesRef = useRef<Particle[]>([]);
  const srcCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const W = 340;
  const H = 132;
  const stride = 3;

  // Render card bitmap & sample 3px grid whenever theme or note changes
  useEffect(() => {
    const src = document.createElement('canvas');
    src.width = W;
    src.height = H;
    const sc = src.getContext('2d');
    if (!sc) return;

    // Background
    sc.fillStyle = darkMode ? '#18181b' : '#ffffff';
    sc.beginPath();
    sc.roundRect(1, 1, W - 2, H - 2, 14);
    sc.fill();
    sc.strokeStyle = darkMode ? '#27272a' : '#e4e4e7';
    sc.lineWidth = 1.5;
    sc.stroke();

    // Accent strip
    const grad = sc.createLinearGradient(14, 14, 14, H - 14);
    grad.addColorStop(0, '#38bdf8');
    grad.addColorStop(1, '#818cf8');
    sc.fillStyle = grad;
    sc.beginPath();
    sc.roundRect(14, 16, 6, H - 32, 3);
    sc.fill();

    // Title
    sc.fillStyle = darkMode ? '#f4f4f5' : '#18181b';
    sc.font = 'bold 14px "PingFang SC", "Microsoft YaHei", sans-serif';
    sc.fillText('每日减压便签', 32, 36);

    // Wrapped note text
    sc.fillStyle = darkMode ? '#a1a1aa' : '#52525b';
    sc.font = '12.5px "PingFang SC", "Microsoft YaHei", sans-serif';
    const text = PRESETS[noteIdx];
    const line1 = text.slice(0, 20);
    const line2 = text.slice(20);
    sc.fillText(line1, 32, 66);
    if (line2) sc.fillText(line2, 32, 88);

    srcCanvasRef.current = src;

    const data = sc.getImageData(0, 0, W, H).data;
    const list: Particle[] = [];
    for (let y = 0; y < H; y += stride) {
      for (let x = 0; x < W; x += stride) {
        const idx = (y * W + x) * 4;
        if (data[idx + 3] > 30) {
          const rightNorm = (W - x) / W;
          list.push({
            ox: x,
            oy: y,
            vx: 45 + Math.random() * 80,
            vy: -(28 + Math.random() * 68),
            seed: Math.random() * Math.PI * 2,
            delay: rightNorm * 0.42 + Math.random() * 0.1,
            color: `rgb(${data[idx]},${data[idx + 1]},${data[idx + 2]})`,
          });
        }
      }
    }
    particlesRef.current = list;

    // Paint static idle frame immediately without keeping rAF running
    if (stateRef.current === 'idle' && canvasRef.current) {
      const c = canvasRef.current.getContext('2d');
      if (c) {
        c.clearRect(0, 0, W, H);
        c.drawImage(src, 0, 0);
      }
    }
  }, [darkMode, noteIdx]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const c = canvas.getContext('2d');
    if (!c) return;

    if (status === 'idle') {
      c.clearRect(0, 0, W, H);
      if (srcCanvasRef.current) c.drawImage(srcCanvasRef.current, 0, 0);
      return;
    }
    if (status === 'gone') {
      c.clearRect(0, 0, W, H);
      return;
    }

    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.035, (now - last) / 1000);
      last = now;
      c.clearRect(0, 0, W, H);

      const st = stateRef.current;
      if (st === 'dissolving') {
        progressRef.current += dt * 1.65;
        if (progressRef.current >= 1.56) {
          progressRef.current = 1.56;
          stateRef.current = 'gone';
          setStatus('gone');
          return;
        }
      } else if (st === 'rewinding') {
        progressRef.current -= dt * 1.65 * 1.35;
        if (progressRef.current <= 0) {
          progressRef.current = 0;
          stateRef.current = 'idle';
          if (srcCanvasRef.current) c.drawImage(srcCanvasRef.current, 0, 0);
          setStatus('idle');
          return;
        }
      }

      const ps = particlesRef.current;
      const prog = progressRef.current;
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        const localT = Math.max(0, prog - p.delay);
        if (localT <= 0) {
          c.fillStyle = p.color;
          c.fillRect(p.ox, p.oy, stride, stride);
        } else if (localT < 1) {
          const ease = localT * localT;
          const px = p.ox + p.vx * ease + Math.sin(localT * 8 + p.seed) * 10 * localT;
          const py = p.oy + p.vy * ease + Math.cos(localT * 6 + p.seed) * 5 * localT;
          c.globalAlpha = 1 - localT;
          c.fillStyle = p.color;
          const sz = Math.max(1.2, stride * (1 - localT * 0.35));
          c.fillRect(px, py, sz, sz);
        }
      }
      c.globalAlpha = 1;

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [status]);

  const triggerDissolve = () => {
    stateRef.current = 'dissolving';
    setStatus('dissolving');
  };

  const triggerUndo = () => {
    stateRef.current = 'rewinding';
    setStatus('rewinding');
  };

  return (
    <div
      className={`rounded-2xl p-4 border flex flex-col justify-between gap-3 ${
        darkMode ? 'bg-zinc-900/70 border-zinc-800' : 'bg-white border-zinc-200/90'
      }`}
    >
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-sky-500" />
          减压便签
        </span>
        <button
          type="button"
          onClick={() => {
            if (status === 'idle') setNoteIdx((i) => (i + 1) % PRESETS.length);
          }}
          className="text-[11px] text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
        >
          换一句
        </button>
      </div>

      <div className="flex justify-center overflow-hidden">
        <canvas ref={canvasRef} width={W} height={H} className="w-full max-w-[340px] h-auto" />
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={triggerDissolve}
          disabled={status !== 'idle'}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-500 hover:bg-rose-600 disabled:opacity-40 text-white transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>粉碎便签</span>
        </button>
        <button
          type="button"
          onClick={triggerUndo}
          disabled={status === 'idle' || status === 'rewinding'}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-sky-500 hover:bg-sky-600 disabled:opacity-40 text-white transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>撤销恢复</span>
        </button>
      </div>
    </div>
  );
};
