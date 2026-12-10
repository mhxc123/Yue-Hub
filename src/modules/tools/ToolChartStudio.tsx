import React, { useEffect, useRef, useState } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';

type ChartType = 'bar' | 'line' | 'pie' | 'radar';

interface Row {
  id: string;
  label: string;
  value: number;
}

const PALETTES: Record<string, { name: string; colors: string[] }> = {
  editorial: { name: '经典学术蓝', colors: ['#2563eb', '#0ea5e9', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6'] },
  warm: { name: '暖阳莫兰迪', colors: ['#e76f51', '#f4a261', '#e9c46a', '#2a9d8f', '#264653', '#8ab17d'] },
  mono: { name: '极简石墨灰', colors: ['#18181b', '#3f3f46', '#52525b', '#71717a', '#a1a1aa', '#d4d4d8'] },
};

const DEFAULT_ROWS: Row[] = [
  { id: '1', label: '高等数学', value: 88 },
  { id: '2', label: '数据结构', value: 94 },
  { id: '3', label: '大学英语', value: 85 },
  { id: '4', label: '计算机网络', value: 91 },
  { id: '5', label: '操作系统', value: 82 },
];

export const ToolChartStudio: React.FC = () => {
  const [title, setTitle] = useState('本学期核心课程成绩对比');
  const [chartType, setChartType] = useState<ChartType>('bar');
  const [paletteKey, setPaletteKey] = useState<string>('editorial');
  const [showValues, setShowValues] = useState(true);
  const [rows, setRows] = useState<Row[]>(DEFAULT_ROWS);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const W = canvas.width;
    const H = canvas.height;
    const colors = PALETTES[paletteKey].colors;

    // Crisp white paper background for Word/PPT export
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    // Title
    ctx.fillStyle = '#18181b';
    ctx.font = 'bold 22px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title || '数据图表', W / 2, 42);

    const valid = rows.filter((r) => r.label.trim());
    if (valid.length === 0) return;

    const maxVal = Math.max(10, ...valid.map((r) => Math.max(0, r.value))) * 1.15;

    if (chartType === 'bar' || chartType === 'line') {
      const padL = 70, padR = 40, padT = 80, padB = 70;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;

      // Grid lines
      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 1;
      ctx.fillStyle = '#71717a';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'right';
      for (let i = 0; i <= 5; i++) {
        const y = padT + (plotH * i) / 5;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(W - padR, y);
        ctx.stroke();
        const v = Math.round(maxVal * (1 - i / 5));
        ctx.fillText(String(v), padL - 10, y + 4);
      }

      const step = plotW / valid.length;

      if (chartType === 'bar') {
        const barW = Math.min(54, step * 0.55);
        valid.forEach((r, i) => {
          const h = (Math.max(0, r.value) / maxVal) * plotH;
          const x = padL + i * step + (step - barW) / 2;
          const y = padT + plotH - h;
          ctx.fillStyle = colors[i % colors.length];
          ctx.beginPath();
          ctx.roundRect(x, y, barW, h, [6, 6, 0, 0]);
          ctx.fill();

          if (showValues) {
            ctx.fillStyle = '#18181b';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(String(r.value), x + barW / 2, y - 8);
          }

          ctx.fillStyle = '#52525b';
          ctx.font = '13px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(r.label.slice(0, 8), x + barW / 2, H - padB + 24);
        });
      } else {
        // Line chart
        const pts = valid.map((r, i) => ({
          x: padL + i * step + step / 2,
          y: padT + plotH - (Math.max(0, r.value) / maxVal) * plotH,
          r,
        }));
        ctx.strokeStyle = colors[0];
        ctx.lineWidth = 3;
        ctx.beginPath();
        pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();

        pts.forEach((p) => {
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = colors[0];
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          if (showValues) {
            ctx.fillStyle = '#18181b';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(String(p.r.value), p.x, p.y - 12);
          }
          ctx.fillStyle = '#52525b';
          ctx.font = '13px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(p.r.label.slice(0, 8), p.x, H - padB + 24);
        });
      }
    } else if (chartType === 'pie') {
      const total = valid.reduce((s, r) => s + Math.max(0, r.value), 0) || 1;
      const cx = W * 0.38;
      const cy = H * 0.54;
      const radius = Math.min(W, H) * 0.3;
      let start = -Math.PI / 2;

      valid.forEach((r, i) => {
        const slice = (Math.max(0, r.value) / total) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, start, start + slice);
        ctx.closePath();
        ctx.fillStyle = colors[i % colors.length];
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        start += slice;
      });

      // Donut hole
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.48, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      // Legend
      valid.forEach((r, i) => {
        const ly = 100 + i * 32;
        const lx = W * 0.7;
        ctx.fillStyle = colors[i % colors.length];
        ctx.beginPath();
        ctx.roundRect(lx, ly - 11, 14, 14, 4);
        ctx.fill();
        ctx.fillStyle = '#27272a';
        ctx.font = '13px sans-serif';
        ctx.textAlign = 'left';
        const pct = ((Math.max(0, r.value) / total) * 100).toFixed(1);
        ctx.fillText(`${r.label} (${showValues ? `${r.value} / ` : ''}${pct}%)`, lx + 22, ly);
      });
    } else {
      // Radar chart
      const cx = W / 2;
      const cy = H * 0.55;
      const radius = Math.min(W, H) * 0.32;
      const n = valid.length;

      // Concentric polygons
      for (let ring = 1; ring <= 4; ring++) {
        const rad = (radius * ring) / 4;
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const a = -Math.PI / 2 + (i * Math.PI * 2) / n;
          const x = cx + Math.cos(a) * rad;
          const y = cy + Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = '#e4e4e7';
        ctx.stroke();
      }

      // Data polygon
      ctx.beginPath();
      valid.forEach((r, i) => {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / n;
        const rad = (Math.max(0, r.value) / maxVal) * radius;
        const x = cx + Math.cos(a) * rad;
        const y = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = `${colors[0]}33`;
      ctx.fill();
      ctx.strokeStyle = colors[0];
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Axis labels
      valid.forEach((r, i) => {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / n;
        const lx = cx + Math.cos(a) * (radius + 26);
        const ly = cy + Math.sin(a) * (radius + 20);
        ctx.fillStyle = '#27272a';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(showValues ? `${r.label} (${r.value})` : r.label, lx, ly);
      });
    }
  }, [title, chartType, paletteKey, showValues, rows]);

  const exportPng = () => {
    const c = canvasRef.current;
    if (!c) return;
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = `${title || 'chart'}.png`;
    a.click();
  };

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Editor */}
      <div className="lg:col-span-5 p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div>
          <label className="text-xs text-slate-400">图表标题</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none"
          />
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {[
            { id: 'bar', label: '柱状图' },
            { id: 'line', label: '折线图' },
            { id: 'pie', label: '环形图' },
            { id: 'radar', label: '雷达图' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setChartType(t.id as ChartType)}
              className={`py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                chartType === t.id ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <select
            value={paletteKey}
            onChange={(e) => setPaletteKey(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 font-medium"
          >
            {Object.entries(PALETTES).map(([k, v]) => (
              <option key={k} value={k}>{v.name}</option>
            ))}
          </select>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={showValues} onChange={(e) => setShowValues(e.target.checked)} />
            显示数值标签
          </label>
        </div>

        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">数据项</span>
            <button
              onClick={() => setRows([...rows, { id: String(Date.now()), label: `项目 ${rows.length + 1}`, value: 60 }])}
              className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> 加一行
            </button>
          </div>
          {rows.map((r) => (
            <div key={r.id} className="flex items-center gap-2">
              <input
                value={r.label}
                onChange={(e) => setRows(rows.map((x) => (x.id === r.id ? { ...x, label: e.target.value } : x)))}
                className="flex-1 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs outline-none"
              />
              <input
                type="number"
                value={r.value}
                onChange={(e) => setRows(rows.map((x) => (x.id === r.id ? { ...x, value: parseFloat(e.target.value) || 0 } : x)))}
                className="w-24 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs outline-none"
              />
              <button
                onClick={() => setRows(rows.filter((x) => x.id !== r.id))}
                className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <button
          onClick={exportPng}
          className="w-full py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Download className="w-4 h-4" /> 导出高清 PNG 图表（可直接贴论文/PPT）
        </button>
      </div>

      {/* Right Preview */}
      <div className="lg:col-span-7 p-4 rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-center">
        <canvas ref={canvasRef} width={760} height={480} className="w-full h-auto rounded-2xl border border-zinc-200 shadow-xs" />
      </div>
    </div>
  );
};
