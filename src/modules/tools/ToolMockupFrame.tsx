import React, { useState, useRef, useEffect } from 'react';
import { Upload, Download } from 'lucide-react';

const BG_PRESETS = [
  { name: '晨雾灰白', c1: '#f4f4f5', c2: '#e4e4e7' },
  { name: '晴空淡蓝', c1: '#e0f2fe', c2: '#bae6fd' },
  { name: '薄荷青绿', c1: '#d1fae5', c2: '#a7f3d0' },
  { name: '暖阳杏色', c1: '#fef3c7', c2: '#fde68a' },
  { name: '暮光深蓝', c1: '#1e293b', c2: '#0f172a' },
];

export const ToolMockupFrame: React.FC = () => {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [bgIdx, setBgIdx] = useState(1);
  const [padding, setPadding] = useState(56);
  const [radius, setRadius] = useState(14);
  const [showWindowBar, setShowWindowBar] = useState(true);
  const [titleText, setTitleText] = useState('campus-hub.local');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setImgEl(img);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const baseW = imgEl ? Math.min(imgEl.width, 1200) : 720;
    const baseH = imgEl ? Math.round((imgEl.height / imgEl.width) * baseW) : 420;
    const barH = showWindowBar ? 36 : 0;
    const winW = baseW;
    const winH = baseH + barH;

    canvas.width = winW + padding * 2;
    canvas.height = winH + padding * 2;

    // Background gradient
    const preset = BG_PRESETS[bgIdx];
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, preset.c1);
    grad.addColorStop(1, preset.c2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Shadow & rounded card
    const x = padding;
    const y = padding;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 14;
    ctx.beginPath();
    ctx.roundRect(x, y, winW, winH, radius);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();

    // Clip to rounded window
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, winW, winH, radius);
    ctx.clip();

    if (showWindowBar) {
      ctx.fillStyle = '#f4f4f5';
      ctx.fillRect(x, y, winW, barH);
      ctx.fillStyle = '#e4e4e7';
      ctx.fillRect(x, y + barH - 1, winW, 1);
      // Traffic lights
      const dots = ['#ef4444', '#f59e0b', '#22c55e'];
      dots.forEach((color, idx) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x + 18 + idx * 18, y + barH / 2, 5.5, 0, Math.PI * 2);
        ctx.fill();
      });
      if (titleText) {
        ctx.fillStyle = '#71717a';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(titleText, x + winW / 2, y + barH / 2);
      }
    }

    if (imgEl) {
      ctx.drawImage(imgEl, x, y + barH, baseW, baseH);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, y + barH, baseW, baseH);
      ctx.fillStyle = '#a1a1aa';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('上传任意截图，一键套上 macOS 精致展示边框', x + baseW / 2, y + barH + baseH / 2);
    }

    ctx.restore();
  }, [imgEl, bgIdx, padding, radius, showWindowBar, titleText]);

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `screenshot-mockup-${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🖼️ 截图套壳美化器</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            给实验报告、答辩 PPT 或博客截图一键套上 macOS 窗口框、柔和阴影与高级背景并导出 PNG
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 text-xs font-medium cursor-pointer hover:bg-zinc-50">
            <Upload className="w-3.5 h-3.5" /> 上传截图
            <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
          </label>
          <button
            onClick={downloadPng}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
          >
            <Download className="w-3.5 h-3.5" /> 导出高清 PNG
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-zinc-500">背景：</span>
          {BG_PRESETS.map((p, idx) => (
            <button
              key={p.name}
              onClick={() => setBgIdx(idx)}
              style={{ background: `linear-gradient(135deg, ${p.c1}, ${p.c2})` }}
              className={`w-7 h-7 rounded-full border ${
                bgIdx === idx ? 'ring-2 ring-zinc-900 dark:ring-white scale-110' : 'border-zinc-300'
              }`}
              title={p.name}
            />
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
          <span>留白 {padding}px</span>
          <input type="range" min={16} max={100} value={padding} onChange={(e) => setPadding(Number(e.target.value))} className="w-24 accent-zinc-900" />
        </div>
        <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
          <span>圆角 {radius}px</span>
          <input type="range" min={0} max={28} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="w-20 accent-zinc-900" />
        </div>
        <label className="inline-flex items-center gap-1.5 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
          <input type="checkbox" checked={showWindowBar} onChange={(e) => setShowWindowBar(e.target.checked)} />
          显示 macOS 顶栏
        </label>
        {showWindowBar && (
          <input
            value={titleText}
            onChange={(e) => setTitleText(e.target.value)}
            placeholder="窗口标题"
            className="text-xs px-2.5 py-1 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 w-36"
          />
        )}
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex justify-center overflow-auto">
        <canvas ref={canvasRef} className="max-w-full h-auto rounded-xl border border-zinc-100 dark:border-zinc-800" />
      </div>
    </div>
  );
};
