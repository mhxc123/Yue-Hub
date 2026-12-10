import React, { useEffect, useState } from 'react';
import { Search, ArrowRight, X } from 'lucide-react';
import { CATEGORY_META, MODULES } from '../registry';
import { useApp } from '../context/AppContext';

export const CommandPalette: React.FC = () => {
  const { darkMode, setActiveModule } = useApp();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
        setQ('');
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onCustom = () => {
      setOpen(true);
      setQ('');
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('open-cmd-palette', onCustom);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('open-cmd-palette', onCustom);
    };
  }, []);

  if (!open) return null;

  const trimmed = q.trim().toLowerCase();
  const matches = MODULES.filter(
    (m) =>
      !trimmed ||
      m.name.toLowerCase().includes(trimmed) ||
      m.shortDesc.toLowerCase().includes(trimmed) ||
      m.tags.some((t) => t.toLowerCase().includes(trimmed))
  ).slice(0, 10);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
      <div
        className={`relative z-10 w-full max-w-xl rounded-2xl border shadow-2xl overflow-hidden ${
          darkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'
        }`}
      >
        <div className={`flex items-center gap-3 px-4 py-3.5 border-b ${darkMode ? 'border-zinc-800' : 'border-zinc-200'}`}>
          <Search className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && matches[0]) {
                setActiveModule(matches[0].id);
                setOpen(false);
              }
            }}
            placeholder="快速跳转到任意游戏或工具（输入关键词后回车）..."
            className="flex-1 bg-transparent text-sm outline-none"
          />
          <button onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-zinc-200/50 dark:hover:bg-zinc-800 cursor-pointer">
            <X className="w-4 h-4 text-zinc-400" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {matches.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-400">未找到匹配模块</div>
          ) : (
            matches.map((mod) => (
              <button
                key={mod.id}
                onClick={() => {
                  setActiveModule(mod.id);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                  darkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'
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
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-400" />
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
