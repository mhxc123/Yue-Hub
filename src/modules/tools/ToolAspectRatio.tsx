import React, { useState } from 'react';

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

const PRESETS = [
  { name: 'B站 / YouTube 封面 (16:9)', w: 1920, h: 1080 },
  { name: '小红书竖版图文 (3:4)', w: 1242, h: 1660 },
  { name: '公众号头图 (2.35:1)', w: 900, h: 383 },
  { name: '短视频竖屏 (9:16)', w: 1080, h: 1920 },
  { name: '2K 显示器 (16:9)', w: 2560, h: 1440 },
  { name: 'MacBook 16:10 屏', w: 2560, h: 1600 },
  { name: 'A4 打印 300DPI', w: 2480, h: 3508 },
];

export const ToolAspectRatio: React.FC = () => {
  const [w, setW] = useState(1920);
  const [h, setH] = useState(1080);
  const [inch, setInch] = useState(27);
  const [targetW, setTargetW] = useState(1280);

  const g = gcd(w, h);
  const rw = Math.round(w / g);
  const rh = Math.round(h / g);
  const decimalRatio = h > 0 ? (w / h).toFixed(3) : '0';
  const ppi = inch > 0 ? Math.sqrt(w * w + h * h) / inch : 0;
  const scaledH = w > 0 ? Math.round((targetW * h) / w) : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">📐 屏幕比例 & 媒体尺寸计算器</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          做 PPT、剪辑视频、设计小红书/B站封面与选购显示器必备：最简宽高比、等比缩放与 PPI 密度计算
        </p>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs text-zinc-500 block mb-1">原始宽度 (px)</label>
            <input
              type="number"
              value={w}
              onChange={(e) => setW(Math.max(1, Number(e.target.value)))}
              className="w-full text-sm px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500 block mb-1">原始高度 (px)</label>
            <input
              type="number"
              value={h}
              onChange={(e) => setH(Math.max(1, Number(e.target.value)))}
              className="w-full text-sm px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500 block mb-1">屏幕对角线 (英寸 · 算 PPI)</label>
            <input
              type="number"
              step="0.1"
              value={inch}
              onChange={(e) => setInch(Math.max(1, Number(e.target.value)))}
              className="w-full text-sm px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-center">
            <div className="text-xs text-zinc-500">最简宽高比</div>
            <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">
              {rw} : {rh}
            </div>
            <div className="text-[11px] text-zinc-400">小数比 {decimalRatio}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-center">
            <div className="text-xs text-zinc-500">像素密度 (PPI)</div>
            <div className="text-2xl font-bold text-sky-600 dark:text-sky-400 mt-0.5">{ppi.toFixed(1)}</div>
            <div className="text-[11px] text-zinc-400">
              {ppi >= 200 ? '视网膜级超清' : ppi >= 108 ? '清晰细腻' : '普通颗粒感'}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-center">
            <div className="text-xs text-zinc-500">等比缩放目标宽 (px)</div>
            <div className="flex items-center justify-center gap-2 mt-1">
              <input
                type="number"
                value={targetW}
                onChange={(e) => setTargetW(Math.max(1, Number(e.target.value)))}
                className="w-20 text-center text-sm font-bold px-2 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700"
              />
              <span className="text-xs text-zinc-500">×</span>
              <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{scaledH}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-3">
        <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">常用平台与打印标准尺寸速查（点击一键填入）</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {PRESETS.map((p) => (
            <button
              key={p.name}
              onClick={() => {
                setW(p.w);
                setH(p.h);
              }}
              className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 text-left transition"
            >
              <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{p.name}</div>
              <div className="text-xs font-mono text-zinc-500 mt-0.5">
                {p.w} × {p.h} px
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
