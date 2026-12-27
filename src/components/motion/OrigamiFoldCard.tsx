import React, { useEffect, useState } from 'react';
import { ChevronDown, Layers } from 'lucide-react';
import { useApp } from '../../context/AppContext';

// Effect 04 — Variant C: Architectural 3D Origami Fold with cos(θ) Zero-Whitespace & Specular Sweep
export const OrigamiFoldCard: React.FC = () => {
  const { darkMode, setActiveModule } = useApp();
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0); // 0 folded -> 1 open

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    const target = open ? 1 : 0;

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      let done = false;
      setProgress((prev) => {
        if (Math.abs(target - prev) < 0.005) {
          done = true;
          return target;
        }
        const step = dt / 0.52;
        const next = target > prev ? Math.min(target, prev + step) : Math.max(target, prev - step);
        if (Math.abs(target - next) < 0.005) {
          done = true;
          return target;
        }
        return next;
      });
      if (!done) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [open]);

  const ease = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
  const angle = (1 - ease) * 86;
  const rad = (angle * Math.PI) / 180;
  const cosA = Math.cos(rad);
  const sinA = Math.sin(rad);
  const panelH = 48;

  const items = [
    { label: '📄 PDF 转 Word / 合并拆分', modId: 'tool-pdf', tag: '高频' },
    { label: '🎓 绩点 GPA 与期末保底计算', modId: 'campus-gpa', tag: '校园' },
    { label: '🧘 番茄钟 + 自习室白噪音', modId: 'campus-pomodoro', tag: '专注' },
  ];

  return (
    <div
      className={`rounded-2xl p-4 border flex flex-col justify-between gap-3 ${
        darkMode ? 'bg-zinc-900/70 border-zinc-800' : 'bg-white border-zinc-200/90'
      }`}
    >
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-violet-500" />
          常用工具折页
        </span>
        <span className="text-[11px] text-zinc-400">{open ? '收起' : '展开'}</span>
      </div>

      <div style={{ perspective: '540px' }} className="w-full">
        <div className="transform-style-3d">
          {/* Header segment (stays flat) */}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="w-full h-[52px] px-3.5 rounded-t-xl flex items-center justify-between text-left cursor-pointer border transition-colors"
            style={{
              borderRadius: progress < 0.08 ? '12px' : '12px 12px 0 0',
              background: darkMode
                ? 'linear-gradient(135deg,#18181b,#27272a)'
                : 'linear-gradient(135deg,#18181b,#312e81)',
              color: '#f8fafc',
              borderColor: darkMode ? '#3f3f46' : '#312e81',
            }}
          >
            <div>
              <div className="text-xs font-bold tracking-wide">高频工具速达</div>
              <div className="text-[10px] text-zinc-300/80">展开直达 PDF、绩点与番茄专注</div>
            </div>
            <ChevronDown
              className="w-4 h-4 text-sky-300 transition-transform duration-300"
              style={{ transform: `rotate(${open ? 180 : 0}deg)` }}
            />
          </button>

          {/* 3 Alternating 3D Fold Panels */}
          {items.map((item, idx) => {
            const dir = idx % 2 === 0 ? -1 : 1;
            const marginCollapse = -(panelH * (1 - cosA));
            return (
              <button
                key={item.modId}
                type="button"
                tabIndex={open ? 0 : -1}
                aria-hidden={!open}
                onClick={() => open && setActiveModule(item.modId)}
                className={`w-full text-left relative overflow-hidden border-x border-b px-3.5 flex items-center justify-between text-xs cursor-pointer transition-colors ${
                  idx === items.length - 1 ? 'rounded-b-xl' : ''
                } ${
                  darkMode
                    ? 'bg-zinc-900 border-zinc-700/80 text-zinc-200 hover:bg-zinc-800'
                    : 'bg-slate-900 border-slate-700/80 text-slate-100 hover:bg-slate-800'
                }`}
                style={{
                  height: `${panelH}px`,
                  transformOrigin: 'top center',
                  transform: `rotateX(${(dir * angle).toFixed(2)}deg)`,
                  marginBottom: `${marginCollapse.toFixed(2)}px`,
                  pointerEvents: progress > 0.7 ? 'auto' : 'none',
                  opacity: progress < 0.03 ? 0 : 1,
                }}
              >
                <span className="truncate font-medium">{item.label}</span>
                {/* Dynamic Specular Light Sweep Overlay */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      dir < 0
                        ? `linear-gradient(180deg, rgba(56,189,248,${(0.32 * sinA).toFixed(3)}), rgba(0,0,0,${(0.42 * sinA).toFixed(3)}))`
                        : `linear-gradient(0deg, rgba(167,139,250,${(0.28 * sinA).toFixed(3)}), rgba(0,0,0,${(0.38 * sinA).toFixed(3)}))`,
                  }}
                />
              </button>
            );
          })}
        </div>
      </div>

      <div className="text-[11px] text-zinc-400">
        {open ? '选择任意条目立即打开' : '点击上方标题展开快捷工具'}
      </div>
    </div>
  );
};
