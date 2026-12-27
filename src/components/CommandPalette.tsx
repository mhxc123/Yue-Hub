import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, ArrowRight, X } from 'lucide-react';
import { CATEGORY_META, MODULES } from '../registry';
import { useApp } from '../context/AppContext';

export const CommandPalette: React.FC = () => {
  const { darkMode, setActiveModule, recentModules, setSidebarOpen } = useApp();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  const openPalette = () => {
    prevFocusRef.current = document.activeElement as HTMLElement | null;
    setSidebarOpen(false);
    setOpen(true);
    setQ('');
    setSelectedIdx(0);
  };

  const closePalette = () => {
    setOpen(false);
    window.requestAnimationFrame(() => prevFocusRef.current?.focus());
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((wasOpen) => {
          if (wasOpen) {
            window.requestAnimationFrame(() => prevFocusRef.current?.focus());
            return false;
          }
          prevFocusRef.current = document.activeElement as HTMLElement | null;
          setSidebarOpen(false);
          setQ('');
          setSelectedIdx(0);
          return true;
        });
      } else if (e.key === 'Escape') {
        setOpen((wasOpen) => {
          if (wasOpen) window.requestAnimationFrame(() => prevFocusRef.current?.focus());
          return false;
        });
      }
    };
    const onCustom = () => openPalette();
    window.addEventListener('keydown', onKey);
    window.addEventListener('open-cmd-palette', onCustom);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('open-cmd-palette', onCustom);
    };
  }, [setSidebarOpen]);

  const trimmed = q.trim().toLowerCase();
  const matches = useMemo(() => {
    if (!trimmed) {
      const recentList = recentModules
        .map((id) => MODULES.find((m) => m.id === id))
        .filter((m): m is (typeof MODULES)[number] => Boolean(m));
      const rest = MODULES.filter((m) => !recentModules.includes(m.id));
      return [...recentList, ...rest].slice(0, 12);
    }
    return MODULES.filter(
      (m) =>
        m.name.toLowerCase().includes(trimmed) ||
        m.shortDesc.toLowerCase().includes(trimmed) ||
        m.tags.some((t) => t.toLowerCase().includes(trimmed))
    );
  }, [trimmed, recentModules]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [trimmed, open]);

  useEffect(() => {
    itemRefs.current[selectedIdx]?.scrollIntoView({ block: 'nearest' });
  }, [selectedIdx]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4" role="dialog" aria-modal="true" aria-label="快速搜索工具">
      <div className="fixed inset-0 bg-black/45 backdrop-blur-xs" onClick={closePalette} />
      <div
        className={`relative z-10 w-full max-w-xl rounded-2xl border shadow-2xl overflow-hidden ${
          darkMode ? 'bg-zinc-900/95 border-zinc-800 text-zinc-100' : 'bg-white/95 border-zinc-200 text-zinc-900'
        }`}
      >
        <div className={`flex items-center gap-3 px-4 py-3.5 border-b ${darkMode ? 'border-zinc-800' : 'border-zinc-200'}`}>
          <Search className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIdx((i) => (matches.length ? (i + 1) % matches.length : 0));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIdx((i) => (matches.length ? (i - 1 + matches.length) % matches.length : 0));
              } else if (e.key === 'Enter' && matches[selectedIdx]) {
                e.preventDefault();
                setActiveModule(matches[selectedIdx].id);
                closePalette();
              }
            }}
            placeholder="搜索游戏或工具..."
            className="flex-1 bg-transparent text-sm outline-none"
          />
          <button type="button" onClick={closePalette} className="p-1 rounded-lg hover:bg-zinc-200/50 dark:hover:bg-zinc-800 cursor-pointer" aria-label="关闭搜索">
            <X className="w-4 h-4 text-zinc-400" />
          </button>
        </div>

        <div className="h-80 overflow-y-auto p-2 space-y-1">
          {matches.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-zinc-400">未找到匹配模块</div>
          ) : (
            matches.map((mod, idx) => {
              const isSelected = idx === selectedIdx;
              return (
                <button
                  key={mod.id}
                  type="button"
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={() => {
                    setActiveModule(mod.id);
                    closePalette();
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                    isSelected
                      ? darkMode
                        ? 'bg-zinc-800 text-white'
                        : 'bg-zinc-100 text-zinc-950'
                      : darkMode
                      ? 'hover:bg-zinc-800/70'
                      : 'hover:bg-zinc-50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-lg">{mod.icon}</span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{mod.name}</div>
                      <div className="text-xs text-zinc-400 truncate">{mod.shortDesc}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] text-zinc-400">{CATEGORY_META[mod.category].label}</span>
                    <ArrowRight
                      className={`w-3.5 h-3.5 transition-transform ${
                        isSelected ? 'text-sky-500 translate-x-0.5' : 'text-zinc-400'
                      }`}
                    />
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div
          className={`px-4 py-2 border-t flex items-center justify-between text-[11px] ${
            darkMode ? 'border-zinc-800 text-zinc-500' : 'border-zinc-100 text-zinc-400'
          }`}
        >
          <span>{trimmed ? `匹配 ${matches.length} 项` : `共 ${MODULES.length} 个模块`}</span>
          <span className="flex items-center gap-2">
            <span>↑↓ 选择</span>
            <span>Enter 打开</span>
            <span>Esc 关闭</span>
          </span>
        </div>
      </div>
    </div>
  );
};
