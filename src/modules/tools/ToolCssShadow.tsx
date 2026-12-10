import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

export const ToolCssShadow: React.FC = () => {
  const [x, setX] = useState(0);
  const [y, setY] = useState(14);
  const [blur, setBlur] = useState(32);
  const [spread, setSpread] = useState(-6);
  const [alpha, setAlpha] = useState(14);
  const [radius, setRadius] = useState(20);
  const [glass, setGlass] = useState(false);
  const [copied, setCopied] = useState(false);

  const shadowValue = `${x}px ${y}px ${blur}px ${spread}px rgba(15, 23, 42, ${(alpha / 100).toFixed(2)})`;
  const cssCode = glass
    ? `border-radius: ${radius}px;\nbackground: rgba(255, 255, 255, 0.65);\nbackdrop-filter: blur(12px);\nborder: 1px solid rgba(255, 255, 255, 0.5);\nbox-shadow: ${shadowValue};`
    : `border-radius: ${radius}px;\nbackground: #ffffff;\nbox-shadow: ${shadowValue};`;

  const copyCss = async () => {
    await navigator.clipboard.writeText(cssCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">✨ CSS 阴影 & 玻璃拟态工坊</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          前端课设与个人网页必备：可视化调节柔和阴影、圆角与毛玻璃质感，一键复制标准 CSS
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Preview */}
        <div
          className={`rounded-2xl border border-zinc-200 dark:border-zinc-800 p-10 flex items-center justify-center min-h-[320px] ${
            glass
              ? 'bg-gradient-to-br from-sky-200 via-indigo-100 to-amber-100'
              : 'bg-zinc-50 dark:bg-zinc-950'
          }`}
        >
          <div
            style={{
              borderRadius: `${radius}px`,
              boxShadow: shadowValue,
              background: glass ? 'rgba(255,255,255,0.65)' : '#ffffff',
              backdropFilter: glass ? 'blur(12px)' : undefined,
              border: glass ? '1px solid rgba(255,255,255,0.55)' : '1px solid rgba(0,0,0,0.04)',
            }}
            className="w-56 h-36 flex flex-col items-center justify-center p-4 text-center transition-all"
          >
            <div className="font-bold text-sm text-zinc-900">Yue Hub Card</div>
            <div className="text-xs text-zinc-500 mt-1">实时样式预览</div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-3.5">
          {[
            { label: '水平偏移 (X)', val: x, set: setX, min: -40, max: 40, unit: 'px' },
            { label: '垂直偏移 (Y)', val: y, set: setY, min: -40, max: 60, unit: 'px' },
            { label: '模糊半径 (Blur)', val: blur, set: setBlur, min: 0, max: 80, unit: 'px' },
            { label: '扩散半径 (Spread)', val: spread, set: setSpread, min: -30, max: 30, unit: 'px' },
            { label: '阴影透明度', val: alpha, set: setAlpha, min: 0, max: 50, unit: '%' },
            { label: '卡片圆角', val: radius, set: setRadius, min: 0, max: 48, unit: 'px' },
          ].map((ctrl) => (
            <div key={ctrl.label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-600 dark:text-zinc-300">{ctrl.label}</span>
                <span className="font-mono text-zinc-900 dark:text-zinc-100">
                  {ctrl.val}
                  {ctrl.unit}
                </span>
              </div>
              <input
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                value={ctrl.val}
                onChange={(e) => ctrl.set(Number(e.target.value))}
                className="w-full accent-zinc-900 dark:accent-zinc-100"
              />
            </div>
          ))}

          <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer pt-1">
            <input type="checkbox" checked={glass} onChange={(e) => setGlass(e.target.checked)} />
            开启毛玻璃拟态 (Glassmorphism)
          </label>

          <div className="pt-2 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-500">CSS 代码</span>
              <button
                onClick={copyCss}
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:underline"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? '已复制' : '复制 CSS'}
              </button>
            </div>
            <pre className="font-mono text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 text-zinc-800 dark:text-zinc-200 overflow-x-auto">
              {cssCode}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
