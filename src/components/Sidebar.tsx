import React from 'react';
import { Home, Star, X } from 'lucide-react';
import { CATEGORY_META, MODULES } from '../registry';
import { useApp } from '../context/AppContext';
import { ModuleCategory } from '../types';

export const Sidebar: React.FC = () => {
  const { activeModule, setActiveModule, darkMode, favorites, sidebarOpen, setSidebarOpen } = useApp();

  const categories: ModuleCategory[] = ['games', 'tools', 'campus'];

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
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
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

        {/* Favorites */}
        {favorites.length > 0 && (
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

        {/* Categories */}
        {categories.map((cat) => {
          const meta = CATEGORY_META[cat];
          const items = MODULES.filter((m) => m.category === cat);
          return (
            <div key={cat}>
              <div
                className={`px-3 mb-1.5 flex items-center justify-between text-[11px] font-medium tracking-wide ${
                  darkMode ? 'text-zinc-500' : 'text-zinc-400'
                }`}
              >
                <span>{meta.label}</span>
                <span>{items.length}</span>
              </div>
              <div className="space-y-0.5">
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
            </div>
          );
        })}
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
