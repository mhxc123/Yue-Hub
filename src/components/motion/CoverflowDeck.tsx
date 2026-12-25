import React, { useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';

// Effect 07 — Variant C: 3D Coverflow / Showcase Fan with Depth-of-Field Blur & Touch Swipe
const FEATURED_CARDS = [
  {
    id: 'tool-pdf',
    icon: '📄',
    title: 'PDF 全能工坊',
    sub: 'PDF 转 Word · 合并拆分 · 纯本地处理',
    bg: 'linear-gradient(145deg, #2563eb, #1e3a8a)',
    badge: '最热门',
  },
  {
    id: 'game-2048',
    icon: '🧩',
    title: '经典 2048',
    sub: '丝滑键盘/触屏滑动 · 摸鱼解压神器',
    bg: 'linear-gradient(145deg, #f97316, #9a3412)',
    badge: '经典游戏',
  },
  {
    id: 'campus-gpa',
    icon: '🎓',
    title: 'GPA 绩点助手',
    sub: '多学分制加权换算 · 保研均分预测',
    bg: 'linear-gradient(145deg, #059669, #064e3b)',
    badge: '校园必用',
  },
  {
    id: 'tool-mindmap',
    icon: '🧠',
    title: '思维导图工坊',
    sub: '一键大纲生成 · 导出高清 PNG / SVG',
    bg: 'linear-gradient(145deg, #7c3aed, #4c1d95)',
    badge: '效率推荐',
  },
  {
    id: 'campus-pomodoro',
    icon: '🍅',
    title: '沉浸番茄专注',
    sub: '白噪音联动 · 每日专注统计看板',
    bg: 'linear-gradient(145deg, #e11d48, #881337)',
    badge: '自习伴侣',
  },
];

export const CoverflowDeck: React.FC = () => {
  const { darkMode, setActiveModule } = useApp();
  const [activeIdx, setActiveIdx] = useState(0);
  const startXRef = useRef<number | null>(null);

  const total = FEATURED_CARDS.length;
  const prev = () => setActiveIdx((i) => (i - 1 + total) % total);
  const next = () => setActiveIdx((i) => (i + 1) % total);

  const getOffset = (idx: number) => {
    let diff = idx - activeIdx;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  return (
    <section
      className={`rounded-2xl p-4 sm:p-5 border overflow-hidden ${
        darkMode ? 'bg-zinc-900/70 border-zinc-800' : 'bg-white border-zinc-200/90'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <h3 className="text-sm font-bold">精选功能 · 3D 扇形展台</h3>
          <span className="hidden sm:inline text-xs text-zinc-400">支持点击侧卡或左右滑动切换</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={prev}
            className={`p-1.5 rounded-lg border cursor-pointer transition-colors ${
              darkMode
                ? 'border-zinc-700 hover:bg-zinc-800 text-zinc-300'
                : 'border-zinc-200 hover:bg-zinc-100 text-zinc-600'
            }`}
            aria-label="上一张"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={next}
            className={`p-1.5 rounded-lg border cursor-pointer transition-colors ${
              darkMode
                ? 'border-zinc-700 hover:bg-zinc-800 text-zinc-300'
                : 'border-zinc-200 hover:bg-zinc-100 text-zinc-600'
            }`}
            aria-label="下一张"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3D Perspective Stage */}
      <div
        className="relative h-[176px] sm:h-[192px] flex items-center justify-center select-none touch-pan-y"
        style={{ perspective: '900px' }}
        onPointerDown={(e) => {
          startXRef.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (startXRef.current === null) return;
          const dx = e.clientX - startXRef.current;
          startXRef.current = null;
          if (dx < -40) next();
          else if (dx > 40) prev();
        }}
      >
        {FEATURED_CARDS.map((card, idx) => {
          const offset = getOffset(idx);
          const abs = Math.abs(offset);
          const isCenter = offset === 0;
          const visible = abs <= 2;

          return (
            <div
              key={card.id}
              onClick={() => {
                if (isCenter) setActiveModule(card.id);
                else setActiveIdx(idx);
              }}
              className="absolute w-[210px] sm:w-[248px] h-[156px] sm:h-[168px] rounded-2xl p-4 text-white flex flex-col justify-between cursor-pointer shadow-[0_16px_32px_rgba(15,23,42,0.22)] will-change-transform"
              style={{
                background: card.bg,
                zIndex: 10 - abs,
                opacity: visible ? (isCenter ? 1 : abs === 1 ? 0.86 : 0.45) : 0,
                pointerEvents: visible ? 'auto' : 'none',
                filter: isCenter ? 'none' : `blur(${abs * 1.1}px) brightness(0.86)`,
                transform: `translateX(${offset * 124}px) translateZ(${isCenter ? 36 : -abs * 48}px) rotateY(${-offset * 22}deg) scale(${isCenter ? 1 : 0.86 - (abs - 1) * 0.08})`,
                transition: 'transform 480ms cubic-bezier(0.34,1.28,0.64,1), opacity 380ms ease, filter 380ms ease',
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl">{card.icon}</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-xs">
                  {card.badge}
                </span>
              </div>
              <div>
                <div className="font-bold text-base flex items-center justify-between gap-1">
                  <span>{card.title}</span>
                  {isCenter && <ArrowUpRight className="w-4 h-4 shrink-0" />}
                </div>
                <p className="text-[11px] text-white/80 mt-0.5 line-clamp-1">{card.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination Dots */}
      <div className="flex justify-center gap-1.5 mt-2">
        {FEATURED_CARDS.map((c, idx) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setActiveIdx(idx)}
            aria-label={c.title}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              idx === activeIdx
                ? 'w-5 bg-sky-500'
                : darkMode
                ? 'w-1.5 bg-zinc-700'
                : 'w-1.5 bg-zinc-300'
            }`}
          />
        ))}
      </div>
    </section>
  );
};
