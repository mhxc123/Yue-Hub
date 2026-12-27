import React, { useState } from 'react';
import { Menu, Moon, Search, Sun, Volume2, VolumeX, ArrowLeft, Download, Upload, Sparkles, ZapOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MODULES } from '../registry';
import { exportAllData, importAllData } from '../utils/storage';
import { JellyStarButton } from './motion/JellyStarButton';
import { triggerChromaticThemeSwitch } from './motion/radialTheme';

export const TopBar: React.FC = () => {
  const {
    darkMode,
    toggleDarkMode,
    activeModule,
    setActiveModule,
    favorites,
    toggleFavorite,
    searchQuery,
    setSearchQuery,
    sfxEnabled,
    toggleSfx,
    reducedMotion,
    toggleReducedMotion,
    setSidebarOpen,
  } = useApp();

  const [importNotice, setImportNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const currentMod = MODULES.find((m) => m.id === activeModule);
  const isFav = currentMod ? favorites.includes(currentMod.id) : false;

  return (
    <header
      className={`sticky top-0 z-30 h-16 px-4 lg:px-8 flex items-center justify-between gap-3 border-b backdrop-blur-md transition-colors ${
        darkMode
          ? 'bg-zinc-950/85 border-zinc-800/80 text-zinc-100'
          : 'bg-white/90 border-zinc-200/80 text-zinc-900'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={() => setSidebarOpen(true)}
          className={`lg:hidden p-2 rounded-lg cursor-pointer ${
            darkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'
          }`}
          aria-label="打开菜单"
        >
          <Menu className="w-5 h-5" />
        </button>

        {currentMod ? (
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setActiveModule('home')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                darkMode
                  ? 'hover:bg-zinc-800 text-zinc-400 hover:text-white'
                  : 'hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900'
              }`}
              title="返回首页"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="text-lg">{currentMod.icon}</span>
            <div className="truncate">
              <h1 className="font-semibold text-sm sm:text-base truncate">{currentMod.name}</h1>
              <p className={`text-xs truncate hidden sm:block ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                {currentMod.shortDesc}
              </p>
            </div>
            <JellyStarButton
              active={isFav}
              onToggle={() => toggleFavorite(currentMod.id)}
              className={`ml-1 p-1.5 rounded-lg transition-colors ${
                isFav
                  ? 'text-amber-500 bg-amber-50 dark:bg-amber-500/10'
                  : darkMode
                  ? 'text-zinc-500 hover:text-amber-400 hover:bg-zinc-800'
                  : 'text-zinc-400 hover:text-amber-500 hover:bg-zinc-100'
              }`}
              title={isFav ? '取消收藏' : '加入收藏'}
            />
          </div>
        ) : (
          <div className="relative w-full max-w-md sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索游戏、PDF、GPA、计算器..."
              className={`w-full pl-9 pr-4 py-2 rounded-lg text-sm outline-none border transition-all ${
                darkMode
                  ? 'bg-zinc-900 border-zinc-800 focus:border-zinc-600 text-zinc-100 placeholder:text-zinc-500'
                  : 'bg-zinc-50 border-zinc-200 focus:border-zinc-400 focus:bg-white text-zinc-900 placeholder:text-zinc-400'
              }`}
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {importNotice && (
          <span
            className={`text-xs px-2.5 py-1 rounded-lg border ${
              importNotice.type === 'ok'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400'
            }`}
          >
            {importNotice.text}
          </span>
        )}

        <button
          onClick={() => window.dispatchEvent(new Event('open-cmd-palette'))}
          className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
            darkMode
              ? 'border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-400'
              : 'border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-500'
          }`}
          title="快捷键 Ctrl+K 搜索工具"
        >
          <span>搜索工具</span>
          <kbd className="px-1.5 py-0.5 rounded bg-zinc-200/80 dark:bg-zinc-800 text-[10px] font-mono">Ctrl K</kbd>
        </button>

        <button
          onClick={exportAllData}
          className={`hidden md:flex items-center gap-1 px-2.5 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
            darkMode
              ? 'border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300'
              : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600'
          }`}
          title="导出本地备份 (.json)"
        >
          <Download className="w-3.5 h-3.5" />
          <span>导出备份</span>
        </button>

        <label
          className={`hidden md:flex items-center gap-1 px-2.5 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
            darkMode
              ? 'border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300'
              : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600'
          }`}
          title="从 .json 备份文件导入数据"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>导入备份</span>
          <input
            type="file"
            accept=".json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                importAllData(f)
                  .then((n) => {
                    setImportNotice({ type: 'ok', text: `已导入 ${n} 项数据，正在刷新...` });
                    window.setTimeout(() => window.location.reload(), 1000);
                  })
                  .catch(() => {
                    setImportNotice({ type: 'err', text: '备份文件格式有误' });
                    window.setTimeout(() => setImportNotice(null), 3500);
                  });
              }
              e.target.value = '';
            }}
          />
        </label>

        <button
          onClick={toggleReducedMotion}
          className={`hidden sm:flex items-center gap-1.5 px-2.5 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
            darkMode
              ? 'border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300'
              : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600'
          }`}
          title={reducedMotion ? '开启动效' : '关闭动效'}
        >
          {reducedMotion ? (
            <ZapOff className="w-3.5 h-3.5 text-zinc-400" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-sky-500" />
          )}
          <span className="hidden xl:inline">{reducedMotion ? '开启动效' : '关闭动效'}</span>
        </button>

        <button
          onClick={toggleSfx}
          className={`px-2.5 py-2 rounded-lg border text-xs flex items-center gap-1.5 transition-colors cursor-pointer ${
            darkMode
              ? 'border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300'
              : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600'
          }`}
          title={sfxEnabled ? '关闭音效' : '开启音效'}
        >
          {sfxEnabled ? <Volume2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <VolumeX className="w-4 h-4 text-zinc-400" />}
          <span className="hidden md:inline">{sfxEnabled ? '关闭音效' : '开启音效'}</span>
        </button>

        <button
          onClick={(e) => triggerChromaticThemeSwitch(e, toggleDarkMode)}
          className={`p-2 rounded-lg border transition-colors cursor-pointer ${
            darkMode
              ? 'border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-amber-400'
              : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600'
          }`}
          title={darkMode ? '切换浅色模式' : '切换深色模式'}
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
