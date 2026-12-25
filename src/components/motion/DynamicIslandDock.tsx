import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, SkipForward, Sparkles, Timer, Music2, Radio, CloudRain } from 'lucide-react';
import { useApp } from '../../context/AppContext';

// Effect 03 — Variant B + C Fusion: Multi-State Dynamic Island + 24-Band HUD Spectrum
export const DynamicIslandDock: React.FC = () => {
  const {
    tracks,
    currentTrackId,
    isPlaying,
    togglePlay,
    nextTrack,
    setActiveModule,
    isAnyAmbientActive,
    stopAllAmbient,
    reducedMotion,
  } = useApp();

  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState<'music' | 'focus' | 'hud'>('music');
  const [focusSec, setFocusSec] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);

  const miniCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bigCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeRef = useRef(false);

  const currentTrack = tracks.find((t) => t.id === currentTrackId) || tracks[0];

  useEffect(() => {
    activeRef.current = isPlaying || focusRunning;
  }, [isPlaying, focusRunning]);

  useEffect(() => {
    if (!focusRunning) return;
    const id = window.setInterval(() => {
      setFocusSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [focusRunning]);

  // Continuous independent 24-band FFT spectrum loop (never resets on expand/collapse)
  useEffect(() => {
    let phase = 0;
    let rafId = 0;

    const roundBar = (
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      w: number,
      h: number,
      r: number
    ) => {
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.fill();
    };

    const draw = () => {
      if (document.hidden) {
        rafId = requestAnimationFrame(draw);
        return;
      }
      const live = activeRef.current && !reducedMotion;
      phase += live ? 0.085 : 0.02;

      const mc = miniCanvasRef.current?.getContext('2d');
      if (mc && miniCanvasRef.current) {
        const mw = miniCanvasRef.current.width;
        const mh = miniCanvasRef.current.height;
        mc.clearRect(0, 0, mw, mh);
        const bars = 6;
        for (let i = 0; i < bars; i++) {
          const amp = live
            ? 0.25 + 0.75 * Math.abs(Math.sin(phase + i * 0.85))
            : 0.16 + 0.14 * Math.abs(Math.sin(phase + i * 0.6));
          const bh = Math.max(4, amp * (mh - 4));
          mc.fillStyle = `hsl(${190 + i * 24}, 95%, 64%)`;
          roundBar(mc, 2 + i * 8, (mh - bh) / 2, 4.5, bh, 2.2);
        }
      }

      const bc = bigCanvasRef.current?.getContext('2d');
      if (bc && bigCanvasRef.current) {
        const bw = bigCanvasRef.current.width;
        const bhMax = bigCanvasRef.current.height;
        bc.clearRect(0, 0, bw, bhMax);
        const bars = 24;
        const gap = bw / bars;
        for (let i = 0; i < bars; i++) {
          const env = Math.sin((i / (bars - 1)) * Math.PI);
          const v = live
            ? (0.22 +
                0.78 *
                  Math.abs(Math.sin(phase * 1.15 + i * 0.52) * Math.cos(phase * 0.45 - i * 0.25))) *
              env
            : (0.14 + 0.1 * Math.abs(Math.sin(phase + i * 0.35))) * env;
          const bh = Math.max(5, v * (bhMax - 8));
          const hue = 185 + (i / bars) * 105;
          bc.fillStyle = `hsl(${hue}, 92%, 64%)`;
          roundBar(bc, i * gap + 1.5, (bhMax - bh) / 2, Math.max(3, gap - 4), bh, 2.5);
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  const mm = String(Math.floor(focusSec / 60)).padStart(2, '0');
  const ss = String(focusSec % 60).padStart(2, '0');

  return (
    <div className="flex justify-center">
      <div
        onClick={() => !expanded && setExpanded(true)}
        className="relative overflow-hidden text-white select-none cursor-pointer border border-sky-400/30 shadow-[0_14px_34px_rgba(2,6,23,0.28)]"
        style={{
          background: 'linear-gradient(145deg, rgba(10,14,24,0.95), rgba(18,24,39,0.94))',
          width: expanded ? 'min(92vw, 336px)' : '216px',
          height: expanded ? '218px' : '44px',
          borderRadius: expanded ? '20px' : '9999px',
          // Authentic 80ms width-first, height-second choreographed morph
          transition: expanded
            ? 'width 340ms cubic-bezier(0.34,1.35,0.64,1) 0ms, height 400ms cubic-bezier(0.34,1.35,0.64,1) 80ms, border-radius 360ms ease 80ms'
            : 'height 280ms cubic-bezier(0.34,1.3,0.64,1) 0ms, width 320ms cubic-bezier(0.34,1.3,0.64,1) 50ms, border-radius 280ms ease',
        }}
      >
        {/* Compact Header */}
        <div
          onClick={(e) => {
            if (expanded) {
              e.stopPropagation();
              setExpanded(false);
            }
          }}
          className="h-11 px-4 sm:px-5 flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                isPlaying || focusRunning
                  ? 'bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse'
                  : 'bg-sky-400'
              }`}
            />
            <span className="text-xs font-medium truncate">
              {tab === 'focus'
                ? `专注 ${mm}:${ss}`
                : isPlaying
                ? currentTrack?.title.split('·')[0] || '播放中'
                : 'Yue 灵动岛'}
            </span>
          </div>
          <canvas ref={miniCanvasRef} width={50} height={22} className="shrink-0" />
        </div>

        {/* Expanded HUD Body */}
        <div
          className="px-4 pb-3.5 space-y-2.5 transition-opacity duration-200"
          style={{ opacity: expanded ? 1 : 0, pointerEvents: expanded ? 'auto' : 'none' }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Mode Switch Pills */}
          <div className="flex items-center justify-between gap-1 bg-white/8 p-1 rounded-xl text-[11px]">
            {[
              { id: 'music', label: '音乐', icon: <Music2 className="w-3 h-3" /> },
              { id: 'focus', label: '专注', icon: <Timer className="w-3 h-3" /> },
              { id: 'hud', label: 'HUD', icon: <Radio className="w-3 h-3" /> },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as 'music' | 'focus' | 'hud')}
                className={`flex-1 flex items-center justify-center gap-1 py-1 rounded-lg transition-colors cursor-pointer ${
                  tab === item.id ? 'bg-sky-500 text-white font-semibold' : 'text-zinc-300 hover:text-white'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          {/* 24-Band Continuous FFT Spectrum */}
          <canvas ref={bigCanvasRef} width={296} height={54} className="w-full h-[54px] rounded-lg bg-black/25" />

          {/* Context Action Row */}
          {tab === 'music' && (
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="truncate text-zinc-300">{currentTrack?.title}</div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
                  title={isPlaying ? '暂停' : '播放'}
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={nextTrack}
                  className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
                  title="下一首"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {tab === 'focus' && (
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-mono text-base font-bold text-sky-300">
                {mm}:{ss}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFocusRunning((r) => !r)}
                  className="px-2.5 py-1 rounded-full bg-sky-500 hover:bg-sky-400 text-white font-medium cursor-pointer"
                >
                  {focusRunning ? '暂停' : '开始'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFocusRunning(false);
                    setFocusSec(25 * 60);
                  }}
                  className="px-2.5 py-1 rounded-full bg-white/12 hover:bg-white/20 cursor-pointer"
                >
                  重置
                </button>
              </div>
            </div>
          )}

          {tab === 'hud' && (
            <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-300">
              {isAnyAmbientActive ? (
                <span className="flex items-center gap-1 text-sky-300">
                  <CloudRain className="w-3.5 h-3.5" />
                  白噪音播放中
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                  150 模块离线就绪
                </span>
              )}
              <div className="flex items-center gap-1.5">
                {isAnyAmbientActive && (
                  <button
                    type="button"
                    onClick={stopAllAmbient}
                    className="px-2 py-1 rounded-full bg-rose-500/25 hover:bg-rose-500/40 text-rose-200 cursor-pointer"
                  >
                    关闭
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setExpanded(false);
                    setActiveModule('tool-whitenoise');
                  }}
                  className="px-2.5 py-1 rounded-full bg-white/12 hover:bg-white/20 text-white cursor-pointer"
                >
                  白噪音混音 →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
