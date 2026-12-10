import React, { useState } from 'react';
import { Download, Upload } from 'lucide-react';

export const ToolImageGrid: React.FC = () => {
  const [tab, setTab] = useState<'grid' | 'stitch'>('grid');
  const [gridN, setGridN] = useState<2 | 3>(3);
  const [slices, setSlices] = useState<string[]>([]);

  // Stitch
  const [stitchDir, setStitchDir] = useState<'v' | 'h'>('v');
  const [stitchedUrl, setStitchedUrl] = useState<string | null>(null);

  const handleGridFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = Math.min(img.width, img.height);
        const sx = (img.width - size) / 2;
        const sy = (img.height - size) / 2;
        const cell = Math.floor(size / gridN);
        const out: string[] = [];
        for (let r = 0; r < gridN; r++) {
          for (let c = 0; c < gridN; c++) {
            const canvas = document.createElement('canvas');
            canvas.width = cell;
            canvas.height = cell;
            const ctx = canvas.getContext('2d')!;
            ctx.drawImage(img, sx + c * cell, sy + r * cell, cell, cell, 0, 0, cell, cell);
            out.push(canvas.toDataURL('image/png'));
          }
        }
        setSlices(out);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleStitchFiles = async (files: FileList) => {
    const imgs: HTMLImageElement[] = await Promise.all(
      Array.from(files).map(
        (f) =>
          new Promise<HTMLImageElement>((resolve) => {
            const r = new FileReader();
            r.onload = () => {
              const img = new Image();
              img.onload = () => resolve(img);
              img.src = r.result as string;
            };
            r.readAsDataURL(f);
          })
      )
    );
    if (imgs.length === 0) return;

    const canvas = document.createElement('canvas');
    if (stitchDir === 'v') {
      const targetW = Math.min(1080, Math.max(...imgs.map((i) => i.width)));
      const heights = imgs.map((i) => Math.round((i.height * targetW) / i.width));
      canvas.width = targetW;
      canvas.height = heights.reduce((a, b) => a + b, 0);
      const ctx = canvas.getContext('2d')!;
      let y = 0;
      imgs.forEach((img, idx) => {
        ctx.drawImage(img, 0, y, targetW, heights[idx]);
        y += heights[idx];
      });
    } else {
      const targetH = Math.min(800, Math.max(...imgs.map((i) => i.height)));
      const widths = imgs.map((i) => Math.round((i.width * targetH) / i.height));
      canvas.width = widths.reduce((a, b) => a + b, 0);
      canvas.height = targetH;
      const ctx = canvas.getContext('2d')!;
      let x = 0;
      imgs.forEach((img, idx) => {
        ctx.drawImage(img, x, 0, widths[idx], targetH);
        x += widths[idx];
      });
    }
    setStitchedUrl(canvas.toDataURL('image/png'));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex gap-2">
        <button
          onClick={() => setTab('grid')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
            tab === 'grid' ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
          }`}
        >
          🔲 朋友圈九宫格切图
        </button>
        <button
          onClick={() => setTab('stitch')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
            tab === 'stitch' ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
          }`}
        >
          🎞️ 多图长图拼接
        </button>
      </div>

      {tab === 'grid' ? (
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex gap-1.5">
              {([3, 2] as const).map((n) => (
                <button
                  key={n}
                  onClick={() => setGridN(n)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    gridN === n ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
                  }`}
                >
                  {n === 3 ? '3×3 九宫格' : '2×2 四宫格'}
                </button>
              ))}
            </div>
            <label className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> 上传图片一键切分
              <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleGridFile(e.target.files[0])} />
            </label>
          </div>

          {slices.length > 0 ? (
            <div
              className="grid gap-2 max-w-md mx-auto"
              style={{ gridTemplateColumns: `repeat(${gridN}, minmax(0, 1fr))` }}
            >
              {slices.map((src, i) => (
                <a
                  key={i}
                  href={src}
                  download={`grid-${i + 1}.png`}
                  className="group relative rounded-xl overflow-hidden border border-slate-800 block"
                  title={`点击下载第 ${i + 1} 格`}
                >
                  <img src={src} alt={`Slice ${i + 1}`} className="w-full aspect-square object-cover" />
                  <span className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold transition-opacity">
                    下载 #{i + 1}
                  </span>
                </a>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-400">上传任意图片，自动居中裁成正方形并切分为 {gridN * gridN} 张</div>
          )}
        </div>
      ) : (
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setStitchDir('v')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                stitchDir === 'v' ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
              }`}
            >
              纵向长图
            </button>
            <button
              onClick={() => setStitchDir('h')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                stitchDir === 'h' ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
              }`}
            >
              横向拼接
            </button>
            <label className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> 多选图片拼接
              <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => e.target.files && handleStitchFiles(e.target.files)} />
            </label>
            {stitchedUrl && (
              <a
                href={stitchedUrl}
                download="stitched-long-image.png"
                className="px-4 py-2 rounded-xl bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> 下载拼接长图
              </a>
            )}
          </div>
          {stitchedUrl ? (
            <div className="max-h-[460px] overflow-auto flex justify-center">
              <img src={stitchedUrl} alt="Stitched" className="max-w-full rounded-xl border border-slate-800" />
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-400">可一次选择多张聊天记录、笔记截图或照片，一键拼成长图</div>
          )}
        </div>
      )}
    </div>
  );
};
