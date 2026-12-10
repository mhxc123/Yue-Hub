import React, { useEffect, useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ToolImageStudio: React.FC = () => {
  const { darkMode } = useApp();
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [origSize, setOrigSize] = useState<number>(0);
  const [outSize, setOutSize] = useState<number>(0);
  const [format, setFormat] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');
  const [quality, setQuality] = useState(0.85);
  const [scale, setScale] = useState(1);
  const [watermark, setWatermark] = useState('');
  const [idBg, setIdBg] = useState<'none' | '#ef4444' | '#2563eb' | '#ffffff'>('none');
  const [tolerance, setTolerance] = useState(45);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const handleFile = (file: File) => {
    setOrigSize(file.size);
    const reader = new FileReader();
    reader.onload = () => {
      const url = reader.result as string;
      const img = new Image();
      img.onload = () => {
        imgRef.current = img;
        setImgSrc(url);
      };
      img.src = url;
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas) return;

    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    // Simple ID photo background replacement based on top-left corner pixel color
    if (idBg !== 'none') {
      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;
      const bgR = data[0], bgG = data[1], bgB = data[2];
      const targetHex = idBg.replace('#', '');
      const tR = parseInt(targetHex.slice(0, 2), 16);
      const tG = parseInt(targetHex.slice(2, 4), 16);
      const tB = parseInt(targetHex.slice(4, 6), 16);

      for (let i = 0; i < data.length; i += 4) {
        const dist = Math.hypot(data[i] - bgR, data[i + 1] - bgG, data[i + 2] - bgB);
        if (dist < tolerance * 2.2) {
          data[i] = tR;
          data[i + 1] = tG;
          data[i + 2] = tB;
        }
      }
      ctx.putImageData(imageData, 0, 0);
    }

    if (watermark.trim()) {
      ctx.save();
      ctx.font = `bold ${Math.max(18, Math.round(w * 0.04))}px sans-serif`;
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 2;
      ctx.textAlign = 'right';
      ctx.strokeText(watermark, w - 20, h - 20);
      ctx.fillText(watermark, w - 20, h - 20);
      ctx.restore();
    }

    canvas.toBlob(
      (blob) => {
        if (blob) setOutSize(blob.size);
      },
      format,
      quality
    );
  }, [imgSrc, format, quality, scale, watermark, idBg, tolerance]);

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ext = format.split('/')[1];
    const url = canvas.toDataURL(format, quality);
    const a = document.createElement('a');
    a.href = url;
    a.download = `edited-image.${ext}`;
    a.click();
  };

  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className={`p-5 rounded-3xl border space-y-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <label className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed border-indigo-500/40 hover:border-indigo-500 bg-indigo-500/5 cursor-pointer transition-colors">
          <Upload className="w-7 h-7 text-indigo-400 mb-2" />
          <span className="text-sm font-semibold">点击选择本地图片</span>
          <span className="text-xs text-slate-400 mt-1">支持 JPG / PNG / WebP</span>
          <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
        </label>

        <div>
          <label className="text-xs text-slate-400">输出格式</label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as typeof format)}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm"
          >
            <option value="image/jpeg">JPG（体积最小）</option>
            <option value="image/png">PNG（无损透明）</option>
            <option value="image/webp">WebP（现代高压缩）</option>
          </select>
        </div>

        <div>
          <div className="flex justify-between text-xs text-slate-400">
            <span>压缩质量</span>
            <span>{Math.round(quality * 100)}%</span>
          </div>
          <input type="range" min={0.1} max={1} step={0.05} value={quality} onChange={(e) => setQuality(parseFloat(e.target.value))} className="w-full accent-indigo-500" />
        </div>

        <div>
          <div className="flex justify-between text-xs text-slate-400">
            <span>尺寸缩放</span>
            <span>{Math.round(scale * 100)}%</span>
          </div>
          <input type="range" min={0.2} max={1.5} step={0.1} value={scale} onChange={(e) => setScale(parseFloat(e.target.value))} className="w-full accent-indigo-500" />
        </div>

        <div>
          <label className="text-xs text-slate-400">文字水印（右下角）</label>
          <input
            value={watermark}
            onChange={(e) => setWatermark(e.target.value)}
            placeholder="例如：仅供校园报名使用"
            className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm outline-none"
          />
        </div>

        <div>
          <label className="text-xs text-slate-400">证件照一键换底色（适合纯色背景）</label>
          <div className="grid grid-cols-4 gap-2 mt-1.5">
            {[
              { id: 'none', label: '原图', cls: 'bg-slate-800 text-slate-300' },
              { id: '#2563eb', label: '蓝底', cls: 'bg-blue-600 text-white' },
              { id: '#ef4444', label: '红底', cls: 'bg-red-500 text-white' },
              { id: '#ffffff', label: '白底', cls: 'bg-white text-slate-900' },
            ].map((b) => (
              <button
                key={b.id}
                onClick={() => setIdBg(b.id as typeof idBg)}
                className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${b.cls} ${idBg === b.id ? 'ring-2 ring-indigo-400' : ''}`}
              >
                {b.label}
              </button>
            ))}
          </div>
          {idBg !== 'none' && (
            <div className="mt-2">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>抠图容差</span>
                <span>{tolerance}</span>
              </div>
              <input type="range" min={10} max={90} value={tolerance} onChange={(e) => setTolerance(Number(e.target.value))} className="w-full accent-indigo-500" />
            </div>
          )}
        </div>

        {imgSrc && (
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs flex justify-between text-slate-300">
            <span>原大小：{(origSize / 1024).toFixed(1)} KB</span>
            <span className="text-emerald-400 font-semibold">输出：{(outSize / 1024).toFixed(1)} KB</span>
          </div>
        )}

        <button
          onClick={download}
          disabled={!imgSrc}
          className="w-full py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" /> 下载处理后的图片
        </button>
      </div>

      <div className={`lg:col-span-2 p-5 rounded-3xl border flex flex-col items-center justify-center min-h-[380px] ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        {imgSrc ? (
          <canvas ref={canvasRef} className="max-w-full max-h-[500px] rounded-2xl shadow-xl object-contain" />
        ) : (
          <div className="text-center text-slate-500 space-y-2">
            <div className="text-5xl">🖼️</div>
            <p className="text-sm">上传图片后在此实时预览效果</p>
          </div>
        )}
      </div>
    </div>
  );
};
