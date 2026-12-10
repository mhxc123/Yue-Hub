import React, { useState } from 'react';
import { Check, Copy, Upload } from 'lucide-react';

const RAMP = '@%#*+=-:. ';
const KAOMOJI = [
  '(｡•̀ᴗ-)✧', '(ง •̀_•́)ง', '(*^▽^*)', '(T_T)', '(¬‿¬)', '¯\\_(ツ)_/¯', '(づ￣ 3￣)づ', '(╯°□°)╯︵ ┻━┻',
  '→', '←', '↑', '↓', '⇒', '⇔', '≈', '≠', '≤', '≥', '∞', '∑', '∫', '√', 'π', '★', '☆', '✓', '✗', '•',
];

export const ToolAsciiArt: React.FC = () => {
  const [cols, setCols] = useState(64);
  const [ascii, setAscii] = useState('');
  const [copied, setCopied] = useState('');

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const w = cols;
        const h = Math.max(10, Math.round((img.height / img.width) * w * 0.5));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, w, h);
        const data = ctx.getImageData(0, 0, w, h).data;
        let out = '';
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const p = (y * w + x) * 4;
            const lum = (0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]) / 255;
            const idx = Math.min(RAMP.length - 1, Math.floor(lum * RAMP.length));
            out += RAMP[idx];
          }
          out += '\n';
        }
        setAscii(out);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const copy = (txt: string) => {
    navigator.clipboard.writeText(txt);
    setCopied(txt);
    setTimeout(() => setCopied(''), 1200);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> 上传图片转 ASCII 字符画
              <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
            </label>
            <label className="text-xs flex items-center gap-2">
              <span className="text-slate-400">宽度 {cols} 字符</span>
              <input type="range" min={32} max={100} value={cols} onChange={(e) => setCols(Number(e.target.value))} className="w-24 accent-zinc-900 dark:accent-zinc-100" />
            </label>
          </div>
          {ascii && (
            <button
              onClick={() => copy(ascii)}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              {copied === ascii ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} 复制字符画
            </button>
          )}
        </div>

        <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-[8px] sm:text-[10px] leading-[1.1] overflow-auto max-h-96 text-center">
          {ascii || '上传任意头像、风景或二次元图片，立即生成炫酷的纯文本 ASCII 字符画'}
        </pre>
      </div>

      {/* Kaomoji & Special Symbols */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
        <h3 className="font-bold text-sm">✨ 常用颜文字 & 特殊排版符号（点击即复制）</h3>
        <div className="flex flex-wrap gap-2">
          {KAOMOJI.map((k) => (
            <button
              key={k}
              onClick={() => copy(k)}
              className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-zinc-400 text-xs font-mono cursor-pointer"
            >
              {copied === k ? '已复制 ✓' : k}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
