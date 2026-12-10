import React, { useEffect, useRef, useState } from 'react';
import { Download, Eraser, Pen, Trash2 } from 'lucide-react';

const COLORS = ['#18181b', '#2563eb', '#dc2626', '#16a34a', '#d97706', '#9333ea'];

export const ToolWhiteboard: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [color, setColor] = useState('#18181b');
  const [size, setSize] = useState(4);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [showGrid, setShowGrid] = useState(true);

  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  useEffect(() => {
    initCanvas();
  }, []);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = e.currentTarget.width / rect.width;
    const scaleY = e.currentTarget.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const ctx = canvasRef.current!.getContext('2d')!;
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current!.getContext('2d')!;
    const { x, y } = getPos(e);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
    ctx.lineWidth = tool === 'eraser' ? size * 4 : size;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const onUp = () => {
    drawingRef.current = false;
  };

  const exportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'whiteboard-sketch.png';
    a.click();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setTool('pen')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              tool === 'pen' ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
            }`}
          >
            <Pen className="w-3.5 h-3.5" /> 画笔
          </button>
          <button
            onClick={() => setTool('eraser')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              tool === 'eraser' ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
            }`}
          >
            <Eraser className="w-3.5 h-3.5" /> 橡皮擦
          </button>

          <div className="flex items-center gap-1.5 pl-2 border-l border-zinc-200 dark:border-zinc-700">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => { setColor(c); setTool('pen'); }}
                style={{ backgroundColor: c }}
                className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                  color === c && tool === 'pen' ? 'ring-2 ring-offset-2 ring-zinc-400 scale-110' : ''
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2 pl-2 border-l border-zinc-200 dark:border-zinc-700 text-xs">
            <span className="text-slate-400">粗细 {size}px</span>
            <input
              type="range"
              min={1}
              max={18}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-20 accent-zinc-900 dark:accent-zinc-100"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800 cursor-pointer">
            <input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} />
            参考网格
          </label>
          <button
            onClick={initCanvas}
            className="px-3 py-1.5 rounded-xl bg-rose-500/15 text-rose-500 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> 清空
          </button>
          <button
            onClick={exportPng}
            className="px-3.5 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> 导出 PNG
          </button>
        </div>
      </div>

      <div className="relative rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-sm bg-white">
        <canvas
          ref={canvasRef}
          width={960}
          height={540}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          className="w-full h-auto touch-none cursor-crosshair block"
        />
        {showGrid && (
          <div
            className="absolute inset-0 pointer-events-none opacity-25"
            style={{
              backgroundImage: 'linear-gradient(to right, #cbd5e1 1px, transparent 1px), linear-gradient(to bottom, #cbd5e1 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
        )}
      </div>
    </div>
  );
};
