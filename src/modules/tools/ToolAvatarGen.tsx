import React, { useEffect, useRef, useState } from 'react';
import { Download, Shuffle } from 'lucide-react';

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const BG_COLORS = ['#18181b', '#2563eb', '#059669', '#e11d48', '#d97706', '#7c3aed', '#0891b2'];

export const ToolAvatarGen: React.FC = () => {
  const [seed, setSeed] = useState('CampusHub');
  const [style, setStyle] = useState<'identicon' | 'monogram'>('identicon');
  const [bg, setBg] = useState('#18181b');
  const [fg, setFg] = useState('#34d399');
  const [round, setRound] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    const S = 320;
    ctx.clearRect(0, 0, S, S);

    ctx.save();
    ctx.beginPath();
    if (round) ctx.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2);
    else ctx.roundRect(0, 0, S, S, 36);
    ctx.clip();

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, S, S);

    if (style === 'identicon') {
      const h = hashStr(seed || 'x');
      const pad = 48;
      const cell = (S - pad * 2) / 5;
      ctx.fillStyle = fg;
      for (let r = 0; r < 5; r++) {
        for (let col = 0; col < 3; col++) {
          const bit = (h >> ((r * 3 + col) % 28)) & 1;
          if (bit) {
            ctx.beginPath();
            ctx.roundRect(pad + col * cell + 3, pad + r * cell + 3, cell - 6, cell - 6, 8);
            ctx.fill();
            if (col !== 2) {
              ctx.beginPath();
              ctx.roundRect(pad + (4 - col) * cell + 3, pad + r * cell + 3, cell - 6, cell - 6, 8);
              ctx.fill();
            }
          }
        }
      }
    } else {
      ctx.fillStyle = fg;
      ctx.font = 'bold 124px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const txt = (seed.trim() || '满').slice(0, 2).toUpperCase();
      ctx.fillText(txt, S / 2, S / 2 + 6);
    }
    ctx.restore();
  }, [seed, style, bg, fg, round]);

  const download = () => {
    const c = canvasRef.current;
    if (!c) return;
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = `avatar-${seed || 'icon'}.png`;
    a.click();
  };

  return (
    <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex gap-2">
          <button
            onClick={() => setStyle('identicon')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              style === 'identicon' ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
            }`}
          >
            🧩 像素几何头像
          </button>
          <button
            onClick={() => setStyle('monogram')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              style === 'monogram' ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
            }`}
          >
            🔤 极简文字头像
          </button>
        </div>

        <div>
          <label className="text-xs text-slate-400">输入昵称 / 学号 / 种子词</label>
          <div className="flex gap-2 mt-1">
            <input
              value={seed}
              onChange={(e) => setSeed(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none"
            />
            <button
              onClick={() => setSeed(Math.random().toString(36).slice(2, 8).toUpperCase())}
              className="px-3 py-2 rounded-xl bg-slate-800 cursor-pointer"
              title="随机种子"
            >
              <Shuffle className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <label className="flex items-center gap-2">
            背景色 <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
          </label>
          <label className="flex items-center gap-2">
            图案色 <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={round} onChange={(e) => setRound(e.target.checked)} /> 圆形
          </label>
        </div>

        <div className="flex gap-1.5">
          {BG_COLORS.map((c) => (
            <button key={c} onClick={() => setBg(c)} style={{ backgroundColor: c }} className="w-6 h-6 rounded-full cursor-pointer" />
          ))}
        </div>

        <button
          onClick={download}
          className="w-full py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Download className="w-4 h-4" /> 下载高清 PNG 头像
        </button>
      </div>

      <div className="flex justify-center">
        <canvas ref={canvasRef} width={320} height={320} className="w-64 h-64 drop-shadow-md" />
      </div>
    </div>
  );
};
