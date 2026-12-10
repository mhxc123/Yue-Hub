import React, { useEffect, useRef, useState } from 'react';
import { Download, Eraser, RotateCcw, Sparkles, Upload } from 'lucide-react';

/**
 * Pure client-side iterative harmonic/diffusion inpainting:
 * Fills masked pixels smoothly from surrounding unmasked pixels.
 */
function inpaintImageData(src: ImageData, mask: Uint8Array, iterations = 36): ImageData {
  const { width, height, data } = src;
  const out = new Uint8ClampedArray(data);
  const maskIdx: number[] = [];

  for (let i = 0; i < width * height; i++) {
    if (mask[i] === 1) maskIdx.push(i);
  }
  if (maskIdx.length === 0) return new ImageData(out, width, height);

  // Initialize masked pixels with nearest unmasked horizontal/vertical average
  const known = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) known[i] = mask[i] === 1 ? 0 : 1;

  // Multi-pass inward propagation so even thick watermarks get cleanly filled
  let remaining = maskIdx.slice();
  let pass = 0;
  while (remaining.length > 0 && pass < 80) {
    const nextRem: number[] = [];
    const newlyKnown: number[] = [];
    for (const idx of remaining) {
      const x = idx % width;
      const y = (idx - x) / width;
      let r = 0, g = 0, b = 0, cnt = 0;
      const neighbors = [
        [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1],
        [x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 1, y + 1],
      ];
      for (const [nx, ny] of neighbors) {
        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
          const nIdx = ny * width + nx;
          if (known[nIdx] === 1) {
            const p = nIdx * 4;
            r += out[p];
            g += out[p + 1];
            b += out[p + 2];
            cnt++;
          }
        }
      }
      if (cnt > 0) {
        const p = idx * 4;
        out[p] = Math.round(r / cnt);
        out[p + 1] = Math.round(g / cnt);
        out[p + 2] = Math.round(b / cnt);
        out[p + 3] = 255;
        newlyKnown.push(idx);
      } else {
        nextRem.push(idx);
      }
    }
    for (const i of newlyKnown) known[i] = 1;
    if (newlyKnown.length === 0) break;
    remaining = nextRem;
    pass++;
  }

  // Smooth relaxation passes inside masked region
  const tmp = new Uint8ClampedArray(out);
  for (let it = 0; it < iterations; it++) {
    for (const idx of maskIdx) {
      const x = idx % width;
      const y = (idx - x) / width;
      let r = 0, g = 0, b = 0, cnt = 0;
      if (x > 0) { const p = (idx - 1) * 4; r += out[p]; g += out[p + 1]; b += out[p + 2]; cnt++; }
      if (x < width - 1) { const p = (idx + 1) * 4; r += out[p]; g += out[p + 1]; b += out[p + 2]; cnt++; }
      if (y > 0) { const p = (idx - width) * 4; r += out[p]; g += out[p + 1]; b += out[p + 2]; cnt++; }
      if (y < height - 1) { const p = (idx + width) * 4; r += out[p]; g += out[p + 1]; b += out[p + 2]; cnt++; }
      if (cnt > 0) {
        const p = idx * 4;
        tmp[p] = Math.round(r / cnt);
        tmp[p + 1] = Math.round(g / cnt);
        tmp[p + 2] = Math.round(b / cnt);
      }
    }
    for (const idx of maskIdx) {
      const p = idx * 4;
      out[p] = tmp[p];
      out[p + 1] = tmp[p + 1];
      out[p + 2] = tmp[p + 2];
    }
  }

  return new ImageData(out, width, height);
}

export const ToolImageDewmk: React.FC = () => {
  const [hasImg, setHasImg] = useState(false);
  const [brushSize, setBrushSize] = useState(24);
  const [status, setStatus] = useState('上传图片后，用红色画笔涂抹水印区域，再点击“一键智能消除”');
  const [busy, setBusy] = useState(false);

  const imgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const origImageDataRef = useRef<ImageData | null>(null);
  const drawingRef = useRef(false);

  const loadFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // Limit max dimension to 1200px for smooth instant client-side processing
        const maxDim = 1200;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }

        const ic = imgCanvasRef.current!;
        const mc = maskCanvasRef.current!;
        ic.width = w;
        ic.height = h;
        mc.width = w;
        mc.height = h;

        const ictx = ic.getContext('2d')!;
        ictx.drawImage(img, 0, 0, w, h);
        origImageDataRef.current = ictx.getImageData(0, 0, w, h);

        const mctx = mc.getContext('2d')!;
        mctx.clearRect(0, 0, w, h);

        setHasImg(true);
        setStatus(`已加载图片 (${w}×${h})，请用画笔涂抹需要消除的水印区域`);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!hasImg) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const ctx = maskCanvasRef.current!.getContext('2d')!;
    const { x, y } = getPos(e);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.55)';
    ctx.lineWidth = brushSize;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.1, y + 0.1);
    ctx.stroke();
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = maskCanvasRef.current!.getContext('2d')!;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const onUp = () => {
    drawingRef.current = false;
  };

  const clearMask = () => {
    const mc = maskCanvasRef.current;
    if (!mc) return;
    mc.getContext('2d')!.clearRect(0, 0, mc.width, mc.height);
  };

  const resetOriginal = () => {
    const ic = imgCanvasRef.current;
    if (!ic || !origImageDataRef.current) return;
    ic.getContext('2d')!.putImageData(origImageDataRef.current, 0, 0);
    clearMask();
    setStatus('已恢复原图');
  };

  const runRemove = () => {
    const ic = imgCanvasRef.current;
    const mc = maskCanvasRef.current;
    if (!ic || !mc) return;
    setBusy(true);
    setStatus('正在进行像素扩散修复，请稍候...');

    setTimeout(() => {
      const ictx = ic.getContext('2d')!;
      const mctx = mc.getContext('2d')!;
      const imgData = ictx.getImageData(0, 0, ic.width, ic.height);
      const maskData = mctx.getImageData(0, 0, mc.width, mc.height).data;
      const mask = new Uint8Array(ic.width * ic.height);
      let count = 0;
      for (let i = 0; i < mask.length; i++) {
        if (maskData[i * 4 + 3] > 20) {
          mask[i] = 1;
          count++;
        }
      }

      if (count === 0) {
        setStatus('请先用鼠标在图片上涂抹需要消除的水印区域');
        setBusy(false);
        return;
      }

      const repaired = inpaintImageData(imgData, mask, 40);
      ictx.putImageData(repaired, 0, 0);
      clearMask();
      setBusy(false);
      setStatus(`消除完成！共修复 ${count} 个像素点（可继续涂抹微调或直接下载）`);
    }, 30);
  };

  const download = () => {
    const ic = imgCanvasRef.current;
    if (!ic) return;
    const a = document.createElement('a');
    a.href = ic.toDataURL('image/png');
    a.download = 'dewatermarked.png';
    a.click();
  };

  useEffect(() => {
    return () => {
      origImageDataRef.current = null;
    };
  }, []);

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> 选择图片
            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && loadFile(e.target.files[0])} />
          </label>

          <div className="flex items-center gap-2 text-xs px-3 py-1.5 rounded-xl bg-slate-800">
            <span className="text-slate-400">画笔大小 {brushSize}px</span>
            <input
              type="range"
              min={6}
              max={64}
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className="w-24 accent-rose-500"
            />
          </div>

          <button onClick={clearMask} disabled={!hasImg} className="px-3 py-2 rounded-xl bg-slate-800 disabled:opacity-40 text-xs font-semibold flex items-center gap-1 cursor-pointer">
            <Eraser className="w-3.5 h-3.5" /> 清除涂抹
          </button>
          <button onClick={resetOriginal} disabled={!hasImg} className="px-3 py-2 rounded-xl bg-slate-800 disabled:opacity-40 text-xs font-semibold flex items-center gap-1 cursor-pointer">
            <RotateCcw className="w-3.5 h-3.5" /> 还原原图
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={runRemove}
            disabled={!hasImg || busy}
            className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" /> {busy ? '修复中...' : '一键智能消除'}
          </button>
          <button
            onClick={download}
            disabled={!hasImg}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> 导出 PNG
          </button>
        </div>
      </div>

      <div className="text-xs text-slate-400 px-1">💡 {status}</div>

      <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-center min-h-[380px] overflow-auto">
        <div className={`relative inline-block ${hasImg ? '' : 'hidden'}`}>
          <canvas ref={imgCanvasRef} className="max-w-full max-h-[540px] rounded-xl block" />
          <canvas
            ref={maskCanvasRef}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            className="absolute inset-0 w-full h-full touch-none cursor-crosshair rounded-xl"
          />
        </div>
        {!hasImg && (
          <div className="text-center space-y-2 text-slate-400">
            <div className="text-5xl">🪄</div>
            <p className="text-sm font-medium">纯本地图片去水印，隐私不上传</p>
            <p className="text-xs">适合去除角落文字、Logo、日期印记、杂物等，支持多次涂抹精细修复</p>
          </div>
        )}
      </div>
    </div>
  );
};
