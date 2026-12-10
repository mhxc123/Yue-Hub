import React, { useState, useRef, useEffect } from 'react';
import { Download, Copy, Check } from 'lucide-react';

export const ToolBadgeGen: React.FC = () => {
  const [tab, setTab] = useState<'badge' | 'seal'>('badge');

  // Shields-style SVG badge
  const [label, setLabel] = useState('Campus Hub');
  const [message, setMessage] = useState('110-in-1');
  const [labelColor, setLabelColor] = useState('#27272a');
  const [msgColor, setMsgColor] = useState('#059669');
  const [radius, setRadius] = useState(6);
  const [copiedSvg, setCopiedSvg] = useState(false);

  // Circular Seal
  const [sealTop, setSealTop] = useState('小满校园工作室');
  const [sealCenter, setSealCenter] = useState('★');
  const [sealBottom, setSealBottom] = useState('专用电子印章');
  const [sealColor, setSealColor] = useState('#dc2626');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const labelW = Math.max(44, label.length * 9 + 20);
  const msgW = Math.max(44, message.length * 9 + 20);
  const totalW = labelW + msgW;

  const badgeSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="28" role="img" aria-label="${label}: ${message}">
  <clipPath id="r"><rect width="${totalW}" height="28" rx="${radius}" fill="#fff"/></clipPath>
  <g clip-path="url(#r)">
    <rect width="${labelW}" height="28" fill="${labelColor}"/>
    <rect x="${labelW}" width="${msgW}" height="28" fill="${msgColor}"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,sans-serif" font-size="12" font-weight="600">
    <text x="${labelW / 2}" y="18">${label}</text>
    <text x="${labelW + msgW / 2}" y="18">${message}</text>
  </g>
</svg>`;

  useEffect(() => {
    if (tab !== 'seal') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const size = 320;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;
    const r = 136;

    // Outer & inner rings
    ctx.strokeStyle = sealColor;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 11, 0, Math.PI * 2);
    ctx.stroke();

    // Center symbol
    ctx.fillStyle = sealColor;
    ctx.font = 'bold 58px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sealCenter || '★', cx, cy - 4);

    // Top curved text
    const chars = Array.from(sealTop.trim());
    if (chars.length > 0) {
      ctx.font = 'bold 24px serif';
      const totalAngle = Math.min(Math.PI * 1.15, chars.length * 0.28);
      const startAngle = -Math.PI / 2 - totalAngle / 2;
      const step = chars.length > 1 ? totalAngle / (chars.length - 1) : 0;
      chars.forEach((ch, idx) => {
        const ang = chars.length === 1 ? -Math.PI / 2 : startAngle + idx * step;
        ctx.save();
        ctx.translate(cx + Math.cos(ang) * (r - 36), cy + Math.sin(ang) * (r - 36));
        ctx.rotate(ang + Math.PI / 2);
        ctx.fillText(ch, 0, 0);
        ctx.restore();
      });
    }

    // Bottom text
    if (sealBottom.trim()) {
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(sealBottom.trim(), cx, cy + 72);
    }
  }, [tab, sealTop, sealCenter, sealBottom, sealColor]);

  const downloadSvg = () => {
    const blob = new Blob([badgeSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `badge-${label}-${message}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadSeal = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `seal-${sealTop || 'stamp'}.png`;
    a.click();
  };

  const copySvg = async () => {
    await navigator.clipboard.writeText(badgeSvg);
    setCopiedSvg(true);
    window.setTimeout(() => setCopiedSvg(false), 1400);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🏷️ 扁平徽章 & 电子印章生成</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            一键制作 GitHub/简历/PPT 扁平徽章 SVG，或生成透明底圆形社团/个人趣味电子印章 PNG
          </p>
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => setTab('badge')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
              tab === 'badge'
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-white text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
            }`}
          >
            扁平徽章 SVG
          </button>
          <button
            onClick={() => setTab('seal')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
              tab === 'seal'
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-white text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
            }`}
          >
            圆形电子印章 PNG
          </button>
        </div>
      </div>

      {tab === 'badge' ? (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-5">
          <div className="p-8 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center">
            <div dangerouslySetInnerHTML={{ __html: badgeSvg }} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-zinc-500 block mb-1">左侧标签文字</label>
              <input
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-zinc-500 block mb-1">右侧数值/状态</label>
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-zinc-500">左背景色</label>
              <input type="color" value={labelColor} onChange={(e) => setLabelColor(e.target.value)} className="w-9 h-8 rounded cursor-pointer" />
              <label className="text-xs font-semibold text-zinc-500 ml-2">右背景色</label>
              <input type="color" value={msgColor} onChange={(e) => setMsgColor(e.target.value)} className="w-9 h-8 rounded cursor-pointer" />
            </div>
            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-zinc-500">圆角 ({radius}px)</label>
              <input
                type="range"
                min={0}
                max={14}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="flex-1 accent-zinc-900 dark:accent-zinc-100"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={downloadSvg}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
            >
              <Download className="w-3.5 h-3.5" /> 下载 SVG
            </button>
            <button
              onClick={copySvg}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 text-xs font-medium"
            >
              {copiedSvg ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedSvg ? '已复制代码' : '复制 SVG 代码'}
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
          <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
            <canvas ref={canvasRef} className="w-56 h-56" />
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-zinc-500 block mb-1">环形上方文字</label>
              <input
                value={sealTop}
                onChange={(e) => setSealTop(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-zinc-500 block mb-1">中心符号 / 徽记</label>
              <input
                value={sealCenter}
                onChange={(e) => setSealCenter(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-zinc-500 block mb-1">底部副标题</label>
              <input
                value={sealBottom}
                onChange={(e) => setSealBottom(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-zinc-500">印泥颜色</label>
              <input type="color" value={sealColor} onChange={(e) => setSealColor(e.target.value)} className="w-9 h-8 rounded cursor-pointer" />
            </div>
            <button
              onClick={downloadSeal}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
            >
              <Download className="w-3.5 h-3.5" /> 下载透明背景 PNG（仅供娱乐/设计）
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
