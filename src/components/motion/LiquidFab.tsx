import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Clock, Plus, Search, Shuffle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MODULES } from '../../registry';

// Effect 01 — Variant B: Production Spring-Physics Radial Liquid Morph FAB
export const LiquidFab: React.FC = () => {
  const { darkMode, setActiveModule, reducedMotion } = useApp();
  const [open, setOpen] = useState(false);

  const openRef = useRef(false);
  const progressRef = useRef(0);
  const velocityRef = useRef(0);
  const rafIdRef = useRef(0);
  const blobRefs = useRef<Array<HTMLDivElement | null>>([]);
  const iconRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const mainIconRef = useRef<HTMLSpanElement | null>(null);

  const actions = [
    {
      label: '速搜',
      angle: 185,
      color: 'linear-gradient(135deg,#3b82f6,#2563eb)',
      icon: <Search className="w-4 h-4" />,
      onClick: () => {
        setOpen(false);
        window.dispatchEvent(new Event('open-cmd-palette'));
      },
    },
    {
      label: '随机玩',
      angle: 215,
      color: 'linear-gradient(135deg,#8b5cf6,#6d28d9)',
      icon: <Shuffle className="w-4 h-4" />,
      onClick: () => {
        setOpen(false);
        const games = MODULES.filter((m) => m.category === 'games');
        const pick = games[Math.floor(Math.random() * games.length)];
        if (pick) setActiveModule(pick.id);
      },
    },
    {
      label: '番茄钟',
      angle: 245,
      color: 'linear-gradient(135deg,#ec4899,#db2777)',
      icon: <Clock className="w-4 h-4" />,
      onClick: () => {
        setOpen(false);
        setActiveModule('campus-pomodoro');
      },
    },
    {
      label: '回顶部',
      angle: 275,
      color: 'linear-gradient(135deg,#06b6d4,#0284c7)',
      icon: <ArrowUp className="w-4 h-4" />,
      onClick: () => {
        setOpen(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    },
  ];

  useEffect(() => {
    openRef.current = open;

    const applyPose = (p: number) => {
      const radius = window.innerWidth < 640 ? 92 : 108;
      const r = radius * p;

      actions.forEach((act, idx) => {
        const rad = (act.angle * Math.PI) / 180;
        const x = Math.cos(rad) * r;
        const y = Math.sin(rad) * r;
        const sc = Math.max(0.45, Math.min(1.06, 0.55 + p * 0.45));
        const blob = blobRefs.current[idx];
        const icon = iconRefs.current[idx];
        if (blob) {
          blob.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
        }
        if (icon) {
          icon.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
          icon.style.opacity = String(Math.max(0, Math.min(1, (p - 0.35) * 1.8)));
          icon.style.pointerEvents = p > 0.55 ? 'auto' : 'none';
        }
      });

      if (mainIconRef.current) {
        mainIconRef.current.style.transform = `rotate(${(p * 45).toFixed(1)}deg)`;
      }
    };

    if (reducedMotion) {
      progressRef.current = open ? 1 : 0;
      velocityRef.current = 0;
      applyPose(progressRef.current);
      return;
    }

    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;

      const target = openRef.current ? 1 : 0;
      const force = (target - progressRef.current) * 230;
      velocityRef.current = (velocityRef.current + force * dt) * Math.exp(-15 * dt);
      progressRef.current += velocityRef.current * dt;

      if (Math.abs(target - progressRef.current) < 0.001 && Math.abs(velocityRef.current) < 0.001) {
        progressRef.current = target;
        velocityRef.current = 0;
        applyPose(target);
        rafIdRef.current = 0;
        return; // Auto-sleep when settled to save battery/CPU
      }

      applyPose(progressRef.current);
      rafIdRef.current = requestAnimationFrame(tick);
    };

    cancelAnimationFrame(rafIdRef.current);
    rafIdRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafIdRef.current);
  }, [open, reducedMotion]);

  return (
    <>
      {/* Global SVG Gooey Filter */}
      <svg width="0" height="0" className="fixed pointer-events-none" aria-hidden="true">
        <defs>
          <filter id="yue-gooey-pro">
            <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -9"
              result="goo"
            />
          </filter>
        </defs>
      </svg>

      <div
        className="fixed right-4 bottom-5 sm:right-6 sm:bottom-6 z-40 w-13 h-13 select-none"
        aria-label="液态快捷悬浮菜单"
      >
        {/* Bottom Gooey Blob Layer */}
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{ filter: 'url(#yue-gooey-pro)' }}
        >
          {actions.map((act, i) => (
            <div
              key={act.label}
              ref={(el) => {
                blobRefs.current[i] = el;
              }}
              className="absolute w-11 h-11 rounded-full will-change-transform"
              style={{ background: act.color }}
            />
          ))}
          <div
            className="absolute w-13 h-13 rounded-full shadow-lg"
            style={{
              background: darkMode
                ? 'linear-gradient(135deg,#3b82f6,#7c3aed)'
                : 'linear-gradient(135deg,#18181b,#3b82f6)',
            }}
          />
        </div>

        {/* Crisp Separated Icon Layer */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {actions.map((act, i) => (
            <button
              key={act.label}
              ref={(el) => {
                iconRefs.current[i] = el;
              }}
              type="button"
              onClick={act.onClick}
              disabled={!open}
              tabIndex={open ? 0 : -1}
              aria-hidden={!open}
              title={act.label}
              className="absolute w-11 h-11 rounded-full flex items-center justify-center text-white cursor-pointer will-change-transform group"
              style={{ opacity: 0, pointerEvents: 'none' }}
            >
              {act.icon}
              <span className="hidden sm:block absolute -top-7 px-2 py-0.5 rounded-md text-[10px] font-medium whitespace-nowrap bg-zinc-900 text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-sm pointer-events-none">
                {act.label}
              </span>
            </button>
          ))}

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="relative w-13 h-13 rounded-full flex items-center justify-center text-white cursor-pointer pointer-events-auto shadow-[0_8px_24px_rgba(37,99,235,0.32)]"
            title={open ? '收起快捷球' : '液态快捷球'}
            aria-expanded={open}
          >
            <span ref={mainIconRef} className="inline-flex items-center justify-center will-change-transform">
              <Plus className="w-5 h-5" />
            </span>
          </button>
        </div>
      </div>
    </>
  );
};
