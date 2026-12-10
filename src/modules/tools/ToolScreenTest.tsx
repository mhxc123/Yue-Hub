import React, { useEffect, useState } from 'react';
import { Monitor, Keyboard } from 'lucide-react';

const SCREEN_COLORS = [
  { name: '纯红（测坏点）', hex: '#ff0000' },
  { name: '纯绿（测坏点）', hex: '#00ff00' },
  { name: '纯蓝（测坏点）', hex: '#0000ff' },
  { name: '纯白（测暗点/色偏）', hex: '#ffffff' },
  { name: '纯黑（测漏光/亮点）', hex: '#000000' },
];

export const ToolScreenTest: React.FC = () => {
  const [fullColor, setFullColor] = useState<string | null>(null);
  const [pressedKeys, setPressedKeys] = useState<string[]>([]);
  const [lastKey, setLastKey] = useState('按下任意键盘按键进行验机测试');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (fullColor && e.key === 'Escape') {
        setFullColor(null);
        return;
      }
      setLastKey(`Key: ${e.key}  |  Code: ${e.code}`);
      setPressedKeys((prev) => (prev.includes(e.code) ? prev : [...prev, e.code]));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullColor]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {fullColor && (
        <div
          onClick={() => setFullColor(null)}
          style={{ backgroundColor: fullColor }}
          className="fixed inset-0 z-[100] cursor-pointer flex items-end justify-center pb-8"
        >
          <span className="px-4 py-2 rounded-full bg-black/50 text-white text-xs backdrop-blur-sm">
            点击屏幕任意位置或按 ESC 退出纯色检测
          </span>
        </div>
      )}

      {/* Device Info */}
      <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800">
          <div className="text-slate-400">屏幕分辨率</div>
          <div className="text-base font-extrabold font-mono mt-1">{window.screen.width} × {window.screen.height}</div>
        </div>
        <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800">
          <div className="text-slate-400">像素缩放比 (DPR)</div>
          <div className="text-base font-extrabold font-mono mt-1">{window.devicePixelRatio}x</div>
        </div>
        <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800">
          <div className="text-slate-400">浏览器视口</div>
          <div className="text-base font-extrabold font-mono mt-1">{window.innerWidth} × {window.innerHeight}</div>
        </div>
        <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800">
          <div className="text-slate-400">CPU 逻辑核心</div>
          <div className="text-base font-extrabold font-mono mt-1">{navigator.hardwareConcurrency || '--'} 核</div>
        </div>
      </div>

      {/* Screen Dead Pixel Test */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <h3 className="font-bold text-base flex items-center gap-2">
          <Monitor className="w-5 h-5 text-blue-500" /> 新电脑 / 显示器屏幕坏点与漏光检测
        </h3>
        <p className="text-xs text-slate-400">点击下方任意纯色块即可全屏铺满，肉眼检查屏幕是否有亮点、暗点或边缘漏光（点击或按 ESC 退出）：</p>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {SCREEN_COLORS.map((c) => (
            <button
              key={c.hex}
              onClick={() => setFullColor(c.hex)}
              className="p-3 rounded-2xl bg-slate-950 border border-slate-800 hover:border-zinc-400 flex flex-col items-center gap-2 cursor-pointer"
            >
              <span style={{ backgroundColor: c.hex }} className="w-10 h-10 rounded-xl border border-zinc-300 shadow-xs" />
              <span className="text-xs font-semibold">{c.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Keyboard Test */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-emerald-500" /> 键盘按键灵敏度验机测试
          </h3>
          <button onClick={() => setPressedKeys([])} className="px-3 py-1 rounded-lg bg-slate-800 text-xs font-semibold cursor-pointer">
            清空记录 ({pressedKeys.length})
          </button>
        </div>
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-sm font-bold text-center text-blue-500">
          {lastKey}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {pressedKeys.map((k) => (
            <span key={k} className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-mono text-xs font-bold">
              {k}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
