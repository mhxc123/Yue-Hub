import React, { useState, useRef, useEffect } from 'react';
import { Download } from 'lucide-react';

// Standard Code128B patterns (codes 0..106)
const CODE128_PATTERNS = [
  '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213',
  '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132',
  '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211',
  '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
  '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331',
  '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111',
  '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214',
  '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
  '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141',
  '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141',
  '114131', '311141', '411131', '211412', '211214', '211232', '2331112',
];

function encodeCode128B(text: string): number[] {
  const clean = text.replace(/[^\x20-\x7E]/g, '');
  const codes: number[] = [104]; // Start Code B
  let checksum = 104;
  for (let i = 0; i < clean.length; i++) {
    const val = clean.charCodeAt(i) - 32;
    codes.push(val);
    checksum += val * (i + 1);
  }
  codes.push(checksum % 103);
  codes.push(106); // Stop
  return codes;
}

export const ToolBarcodeGen: React.FC = () => {
  const [text, setText] = useState('YUE-HUB-2026');
  const [barWidth, setBarWidth] = useState(2);
  const [barHeight, setBarHeight] = useState(96);
  const [showText, setShowText] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const clean = text.replace(/[^\x20-\x7E]/g, '') || 'YUE-HUB';
    const codes = encodeCode128B(clean);
    const patternStr = codes.map((c) => CODE128_PATTERNS[c]).join('');

    let totalModules = 0;
    for (const ch of patternStr) totalModules += Number(ch);

    const quiet = 24;
    const w = totalModules * barWidth + quiet * 2;
    const h = barHeight + (showText ? 42 : 24);
    canvas.width = w;
    canvas.height = h;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    let x = quiet;
    for (let i = 0; i < patternStr.length; i++) {
      const width = Number(patternStr[i]) * barWidth;
      if (i % 2 === 0) {
        ctx.fillStyle = '#18181b';
        ctx.fillRect(x, 12, width, barHeight);
      }
      x += width;
    }

    if (showText) {
      ctx.fillStyle = '#18181b';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(clean, w / 2, barHeight + 32);
    }
  }, [text, barWidth, barHeight, showText]);

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `barcode-${text || 'code128'}.png`;
    a.click();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🏷️ 标准一维条形码生成器</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            纯本地生成标准 Code128B 条形码（支持英文/数字/符号），可导出高清 PNG 用于资产编号、学号或快递单
          </p>
        </div>
        <button
          onClick={downloadPng}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
        >
          <Download className="w-3.5 h-3.5" /> 导出 PNG
        </button>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-zinc-500 block mb-1">条码内容（ASCII 英文/数字/连字符）</label>
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="例如：2026010188"
              className="w-full font-mono text-sm px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 pb-2 cursor-pointer">
            <input type="checkbox" checked={showText} onChange={(e) => setShowText(e.target.checked)} />
            底部显示明文字符
          </label>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
            <span>条宽 {barWidth}px</span>
            <input type="range" min={1} max={4} value={barWidth} onChange={(e) => setBarWidth(Number(e.target.value))} className="flex-1 accent-zinc-900" />
          </div>
          <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
            <span>高度 {barHeight}px</span>
            <input type="range" min={50} max={160} value={barHeight} onChange={(e) => setBarHeight(Number(e.target.value))} className="flex-1 accent-zinc-900" />
          </div>
        </div>

        <div className="p-6 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex justify-center overflow-x-auto">
          <canvas ref={canvasRef} className="max-w-full h-auto rounded-lg shadow-xs" />
        </div>
      </div>
    </div>
  );
};
