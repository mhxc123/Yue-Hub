import React, { useMemo, useState } from 'react';
import { ChevronDown, Clock, Home, Search, Star, X } from 'lucide-react';
import { CATEGORY_META, MODULES } from '../registry';
import { useApp } from '../context/AppContext';
import { ModuleCategory } from '../types';

export const Sidebar: React.FC = () => {
  const { activeModule, setActiveModule, darkMode, favorites, recentModules, sidebarOpen, setSidebarOpen } = useApp();
  const [navFilter, setNavFilter] = useState('');
  const [openCats, setOpenCats] = useState<Record<ModuleCategory, boolean>>({
    games: false,
    tools: false,
    campus: false,
  });

  const categories: ModuleCategory[] = ['games', 'tools', 'campus'];
  const activeCat = useMemo(
    () => MODULES.find((m) => m.id === activeModule)?.category ?? null,
    [activeModule]
  );

  const toggleCat = (cat: ModuleCategory) => {
    setOpenCats((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const q = navFilter.trim().toLowerCase();

  const navContent = (
    <div
      className={`flex flex-col h-full border-r transition-colors ${
        darkMode
          ? 'bg-zinc-950 border-zinc-800/80 text-zinc-200'
          : 'bg-white border-zinc-200/80 text-zinc-800'
      }`}
    >
      {/* Clean minimalist brand header */}
      <div className="flex items-center justify-between px-4 h-16 border-b border-inherit shrink-0">
        <button
          onClick={() => setActiveModule('home')}
          className="flex items-center gap-2.5 text-left group cursor-pointer"
        >
          <img
            src="/yue-avatar.png"
            alt="Yue Hub"
            className="w-9 h-9 rounded-xl object-cover border border-zinc-200 dark:border-zinc-700 shadow-xs transition-transform group-hover:scale-105 shrink-0"
          />
          <div>
            <div className="font-bold text-sm tracking-tight leading-tight">Yue Hub</div>
            <div className={`text-[11px] ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
              All-in-One Toolkit
            </div>
          </div>
        </button>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg hover:bg-zinc-200/50 dark:hover:bg-zinc-800"
          aria-label="关闭侧边栏"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation scroll area */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        {/* Quick sidebar filter */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
          <input
            type="text"
            value={navFilter}
            onChange={(e) => setNavFilter(e.target.value)}
            placeholder="筛选侧栏 150 模块..."
            className={`w-full pl-8 pr-7 py-1.5 rounded-lg text-xs outline-none border transition-colors ${
              darkMode
                ? 'bg-zinc-900 border-zinc-800 focus:border-zinc-600 text-zinc-200 placeholder:text-zinc-500'
                : 'bg-zinc-50 border-zinc-200/80 focus:border-zinc-400 focus:bg-white text-zinc-800 placeholder:text-zinc-400'
            }`}
          />
          {navFilter && (
            <button
              type="button"
              onClick={() => setNavFilter('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
              aria-label="清空筛选"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Home */}
        <div>
          <button
            onClick={() => setActiveModule('home')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer outline-none ${
              activeModule === 'home'
                ? darkMode
                  ? 'bg-zinc-100 !text-zinc-950'
                  : 'bg-zinc-900 !text-white'
                : darkMode
                ? 'bg-transparent hover:bg-zinc-900 text-zinc-300'
                : 'bg-transparent hover:bg-zinc-100 text-zinc-800'
            }`}
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>全部工具</span>
            <span className="ml-auto text-xs opacity-80">{MODULES.length}</span>
          </button>
        </div>

        {/* Recent Modules */}
        {!q && recentModules.length > 0 && (
          <div>
            <div className="px-3 mb-1.5 flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-zinc-400">
              <Clock className="w-3 h-3 text-sky-500" />
              <span>最近使用</span>
            </div>
            <div className="space-y-0.5">
              {recentModules.slice(0, 5).map((rid) => {
                const mod = MODULES.find((m) => m.id === rid);
                if (!mod) return null;
                const active = activeModule === mod.id;
                return (
                  <button
                    key={mod.id}
                    onClick={() => setActiveModule(mod.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] transition-colors cursor-pointer ${
                      active
                        ? darkMode
                          ? 'bg-zinc-800 text-white font-medium'
                          : 'bg-zinc-100 text-zinc-950 font-semibold'
                        : darkMode
                        ? 'hover:bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                        : 'hover:bg-zinc-50 text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    <span className="text-sm leading-none">{mod.icon}</span>
                    <span className="truncate">{mod.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Favorites */}
        {!q && favorites.length > 0 && (
          <div>
            <div className="px-3 mb-1.5 flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-zinc-400">
              <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
              <span>常用收藏</span>
            </div>
            <div className="space-y-0.5">
              {favorites.map((fid) => {
                const mod = MODULES.find((m) => m.id === fid);
                if (!mod) return null;
                const active = activeModule === mod.id;
                return (
                  <button
                    key={mod.id}
                    onClick={() => setActiveModule(mod.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] transition-colors cursor-pointer ${
                      active
                        ? darkMode
                          ? 'bg-zinc-800 text-white font-medium'
                          : 'bg-zinc-100 text-zinc-950 font-semibold'
                        : darkMode
                        ? 'hover:bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                        : 'hover:bg-zinc-50 text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    <span className="text-sm leading-none">{mod.icon}</span>
                    <span className="truncate">{mod.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Collapsible Categories */}
        <div className="space-y-1.5">
          {categories.map((cat) => {
            const meta = CATEGORY_META[cat];
            const items = MODULES.filter(
              (m) =>
                m.category === cat &&
                (!q ||
                  m.name.toLowerCase().includes(q) ||
                  m.shortDesc.toLowerCase().includes(q) ||
                  m.tags.some((t) => t.toLowerCase().includes(q)))
            );
            if (q && items.length === 0) return null;
            const isOpen = Boolean(q) || openCats[cat] || activeCat === cat;

            return (
              <div key={cat}>
                <button
                  type="button"
                  onClick={() => toggleCat(cat)}
                  className={`w-full px-3 py-1.5 rounded-lg flex items-center justify-between text-xs font-medium tracking-wide transition-colors cursor-pointer ${
                    darkMode
                      ? 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                      : 'text-zinc-500 hover:bg-zinc-100/80 hover:text-zinc-900'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isOpen ? 'rotate-0' : '-rotate-90'
                      }`}
                    />
                    <span>{meta.label}</span>
                  </span>
                  <span className="text-[11px] opacity-70 tabular-nums">{items.length}</span>
                </button>
                {isOpen && (
                  <div className="mt-1 space-y-0.5 pl-1">
                    {items.map((mod) => {
                      const active = activeModule === mod.id;
                      return (
                        <button
                          key={mod.id}
                          onClick={() => setActiveModule(mod.id)}
                          className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] transition-colors cursor-pointer ${
                            active
                              ? darkMode
                                ? 'bg-zinc-800 text-white font-medium'
                                : 'bg-zinc-100 text-zinc-950 font-semibold'
                              : darkMode
                              ? 'hover:bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                              : 'hover:bg-zinc-50 text-zinc-600 hover:text-zinc-900'
                          }`}
                        >
                          <span className="text-sm leading-none">{mod.icon}</span>
                          <span className="truncate">{mod.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-60 shrink-0 h-screen sticky top-0">{navContent}</aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/35 backdrop-blur-[1px]" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-64 max-w-[82vw] h-full z-10">{navContent}</div>
        </div>
      )}
    </>
  );
};
