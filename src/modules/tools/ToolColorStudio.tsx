import React, { useState } from 'react';
import { Check, Copy, Shuffle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

function hexToRgb(hex: string) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  return { r, g, b };
}

function rgbToHsl(r: number, g: number, b: number) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function randomHex() {
  return '#' + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0');
}

export const ToolColorStudio: React.FC = () => {
  const { darkMode } = useApp();
  const [hex, setHex] = useState('#6366f1');
  const [gradA, setGradA] = useState('#6366f1');
  const [gradB, setGradB] = useState('#ec4899');
  const [angle, setAngle] = useState(135);
  const [copied, setCopied] = useState('');

  const { r, g, b } = hexToRgb(hex);
  const { h, s, l } = rgbToHsl(r, g, b);

  const palette = [
    `hsl(${h}, ${s}%, ${Math.max(15, l - 25)}%)`,
    `hsl(${h}, ${s}%, ${l}%)`,
    `hsl(${(h + 30) % 360}, ${s}%, ${l}%)`,
    `hsl(${(h + 180) % 360}, ${s}%, ${l}%)`,
    `hsl(${(h + 210) % 360}, ${s}%, ${Math.min(85, l + 15)}%)`,
  ];

  const cssGrad = `linear-gradient(${angle}deg, ${gradA}, ${gradB})`;

  const copy = (val: string) => {
    navigator.clipboard.writeText(val);
    setCopied(val);
    setTimeout(() => setCopied(''), 1400);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Color Inspector */}
        <div className={`p-6 rounded-3xl border space-y-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between">
            <h3 className="font-bold">🎨 颜色转换与取色</h3>
            <button onClick={() => setHex(randomHex())} className="px-3 py-1.5 rounded-xl bg-slate-800 text-white text-xs flex items-center gap-1 cursor-pointer">
              <Shuffle className="w-3.5 h-3.5" /> 随机颜色
            </button>
          </div>

          <div className="flex items-center gap-4">
            <input type="color" value={hex} onChange={(e) => setHex(e.target.value)} className="w-20 h-20 rounded-2xl cursor-pointer border-0 bg-transparent" />
            <div className="flex-1 space-y-2">
              {[
                { label: 'HEX', val: hex.toUpperCase() },
                { label: 'RGB', val: `rgb(${r}, ${g}, ${b})` },
                { label: 'HSL', val: `hsl(${h}, ${s}%, ${l}%)` },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => copy(item.val)}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs font-mono text-slate-200 hover:border-indigo-500 cursor-pointer"
                >
                  <span><strong className="text-indigo-400 mr-2">{item.label}</strong>{item.val}</span>
                  {copied === item.val ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-400 mb-2">和谐配色板（点击复制）</div>
            <div className="grid grid-cols-5 gap-2">
              {palette.map((col, idx) => (
                <button
                  key={idx}
                  onClick={() => copy(col)}
                  style={{ backgroundColor: col }}
                  className="h-14 rounded-xl shadow-md hover:scale-105 transition-transform cursor-pointer"
                  title={col}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Gradient Builder */}
        <div className={`p-6 rounded-3xl border space-y-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between">
            <h3 className="font-bold">🌈 CSS 渐变生成器</h3>
            <button
              onClick={() => { setGradA(randomHex()); setGradB(randomHex()); }}
              className="px-3 py-1.5 rounded-xl bg-slate-800 text-white text-xs flex items-center gap-1 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" /> 随机渐变
            </button>
          </div>

          <div className="h-32 rounded-2xl shadow-lg" style={{ background: cssGrad }} />

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-xs text-slate-400">
              起始色 <input type="color" value={gradA} onChange={(e) => setGradA(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-400">
              结束色 <input type="color" value={gradB} onChange={(e) => setGradB(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
            </label>
            <label className="flex-1 text-xs text-slate-400">
              角度 {angle}°
              <input type="range" min={0} max={360} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-indigo-500" />
            </label>
          </div>

          <button
            onClick={() => copy(`background: ${cssGrad};`)}
            className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-indigo-300 flex items-center justify-between cursor-pointer hover:border-indigo-500"
          >
            <span className="truncate">background: {cssGrad};</span>
            {copied === `background: ${cssGrad};` ? <Check className="w-4 h-4 text-emerald-400 shrink-0" /> : <Copy className="w-4 h-4 shrink-0" />}
          </button>
        </div>
      </div>
    </div>
  );
};
