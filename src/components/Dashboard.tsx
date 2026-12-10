import React, { useState } from 'react';
import { Star, ArrowUpRight, Shuffle, FileText, GraduationCap, Compass, Calendar, Clock } from 'lucide-react';
import { CATEGORY_META, MODULES } from '../registry';
import { useApp } from '../context/AppContext';
import { ModuleCategory } from '../types';
import { loadStorage } from '../utils/storage';

export const Dashboard: React.FC = () => {
  const { darkMode, setActiveModule, favorites, toggleFavorite, searchQuery } = useApp();
  const [filterCat, setFilterCat] = useState<'all' | ModuleCategory>('all');

  const q = searchQuery.trim().toLowerCase();
  const filtered = MODULES.filter((m) => {
    const matchCat = filterCat === 'all' || m.category === filterCat;
    const matchQ =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.shortDesc.toLowerCase().includes(q) ||
      m.tags.some((t) => t.toLowerCase().includes(q));
    return matchCat && matchQ;
  });

  const openRandomGame = () => {
    const games = MODULES.filter((m) => m.category === 'games');
    const pick = games[Math.floor(Math.random() * games.length)];
    if (pick) setActiveModule(pick.id);
  };

  // Today's lightweight campus summary
  const now = new Date();
  const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  const dateLabel = `${now.getMonth() + 1}月${now.getDate()}日 · ${weekdays[now.getDay()]}`;
  const todayKey = now.toISOString().slice(0, 10);
  const pomoStats = loadStorage<Record<string, number>>('pomo_stats', {});
  const todayFocusMins = pomoStats[todayKey] || 0;

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-14">
      {/* Compact Today Status Strip */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl border text-xs ${
          darkMode ? 'bg-zinc-900/60 border-zinc-800 text-zinc-300' : 'bg-white border-zinc-200/80 text-zinc-600'
        }`}
      >
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5 font-medium">
            <Calendar className="w-3.5 h-3.5 text-zinc-400" />
            {dateLabel}
          </span>
          <button
            onClick={() => setActiveModule('campus-pomodoro')}
            className="flex items-center gap-1.5 hover:underline cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5 text-rose-500" />
            <span>今日专注：{todayFocusMins} 分钟</span>
          </button>
        </div>
        <button
          onClick={() => setActiveModule('campus-habits')}
          className="text-emerald-600 dark:text-emerald-400 font-medium hover:underline cursor-pointer"
        >
          去今日习惯打卡 →
        </button>
      </div>
      {/* Clean Editorial Header with restrained mascot banner */}
      <section
        className={`relative overflow-hidden min-h-[260px] rounded-2xl p-6 sm:p-8 border bg-paper-dots transition-colors ${
          darkMode
            ? 'bg-zinc-900/70 border-zinc-800 text-zinc-100'
            : 'bg-white border-zinc-200/90 text-zinc-900 shadow-[0_1px_3px_rgba(0,0,0,0.03)]'
        }`}
      >
        {/* Right-side Mascot Visual (hidden on small screens, feathered into canvas) */}
        <div
          aria-hidden="true"
          className="hidden md:block absolute inset-y-0 right-0 w-[44%] lg:w-[47%] pointer-events-none select-none overflow-hidden"
          style={{
            maskImage: 'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.45) 28%, black 60%)',
            WebkitMaskImage: 'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.45) 28%, black 60%)',
          }}
        >
          <img
            src="/nina_banner_clean.png"
            alt=""
            className="w-full h-full object-cover opacity-90 dark:opacity-65 dark:brightness-90 transition-opacity duration-300"
            style={{ objectPosition: '76% 18%' }}
          />
        </div>

        {/* Left Content & Non-overlapping Stats */}
        <div className="relative z-10 max-w-full md:max-w-[58%] lg:max-w-[56%] space-y-3.5">
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${
              darkMode
                ? 'bg-zinc-800/80 border-zinc-700 text-zinc-300'
                : 'bg-zinc-50 border-zinc-200 text-zinc-600'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>离线可用 · 纯本地运行 · 打开即用</span>
          </div>

          <div className="flex items-center gap-3.5">
            <img
              src="/yue-avatar.png"
              alt="Yue Hub"
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl object-cover border border-zinc-200 dark:border-zinc-700 shadow-xs shrink-0"
            />
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Yue Hub</h2>
              <div className={`text-xs mt-0.5 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                极简纯本地校园效率与经典小游戏集合站
              </div>
            </div>
          </div>

          <p className={`text-sm leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
            收录 {MODULES.filter((m) => m.category === 'games').length} 款经典小游戏、
            {MODULES.filter((m) => m.category === 'tools').length} 款文档与创意工具、
            {MODULES.filter((m) => m.category === 'campus').length} 款大学生专属效率助手。
            按 <kbd className="px-1.5 py-0.5 rounded border border-zinc-300 dark:border-zinc-700 text-[11px] font-mono">Ctrl+K</kbd> 可在任意页面极速跳转。
          </p>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              onClick={openRandomGame}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                darkMode
                  ? 'bg-zinc-100 text-zinc-900 hover:bg-white'
                  : 'bg-zinc-900 text-white hover:bg-zinc-800'
              }`}
            >
              <Shuffle className="w-4 h-4" />
              <span>随机玩一局小游戏</span>
            </button>
            <button
              onClick={() => setActiveModule('tool-pdf')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
                darkMode
                  ? 'bg-zinc-900/90 border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                  : 'bg-white/90 border-zinc-200 text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              <FileText className="w-4 h-4 text-rose-500" />
              <span>PDF 转 Word</span>
            </button>
            <button
              onClick={() => setActiveModule('campus-gpa')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
                darkMode
                  ? 'bg-zinc-900/90 border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                  : 'bg-white/90 border-zinc-200 text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              <GraduationCap className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>绩点计算</span>
            </button>
          </div>

          {/* Minimalist numeric summary positioned cleanly below buttons */}
          <div className="pt-2">
            <div
              className={`inline-flex flex-wrap items-center gap-5 sm:gap-7 px-4 py-2.5 rounded-xl border backdrop-blur-sm ${
                darkMode
                  ? 'bg-zinc-900/60 border-zinc-800/90'
                  : 'bg-white/75 border-zinc-200/80'
              }`}
            >
              {[
                { label: '小游戏', count: MODULES.filter((m) => m.category === 'games').length },
                { label: '实用工具', count: MODULES.filter((m) => m.category === 'tools').length },
                { label: '校园助手', count: MODULES.filter((m) => m.category === 'campus').length },
              ].map((s, idx) => (
                <div
                  key={s.label}
                  className={idx > 0 ? `pl-5 sm:pl-7 border-l ${darkMode ? 'border-zinc-800' : 'border-zinc-200'}` : ''}
                >
                  <div className="text-xl sm:text-2xl font-bold tabular-nums leading-tight">{s.count}</div>
                  <div className={`text-[11px] mt-0.5 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Category Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className={`inline-flex flex-wrap p-1 rounded-xl border ${
            darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-100/80 border-zinc-200/70'
          }`}
        >
          {[
            { id: 'all', label: '全部', count: MODULES.length },
            { id: 'games', label: '经典小游戏', count: MODULES.filter((m) => m.category === 'games').length },
            { id: 'tools', label: '实用工具箱', count: MODULES.filter((m) => m.category === 'tools').length },
            { id: 'campus', label: '大学生专区', count: MODULES.filter((m) => m.category === 'campus').length },
          ].map((tab) => {
            const active = filterCat === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setFilterCat(tab.id as 'all' | ModuleCategory)}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? darkMode
                      ? 'bg-zinc-800 text-white shadow-xs'
                      : 'bg-white text-zinc-900 shadow-xs'
                    : darkMode
                    ? 'text-zinc-400 hover:text-zinc-200'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                {tab.label}
                <span className="ml-1.5 text-xs opacity-60">{tab.count}</span>
              </button>
            );
          })}
        </div>

        {q && (
          <div className={`text-sm ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
            找到 <strong className={darkMode ? 'text-white' : 'text-zinc-900'}>{filtered.length}</strong> 个匹配项
          </div>
        )}
      </div>

      {/* Clean Bento Card Grid */}
      {filtered.length === 0 ? (
        <div
          className={`rounded-2xl p-12 text-center border ${
            darkMode ? 'bg-zinc-900/60 border-zinc-800 text-zinc-400' : 'bg-white border-zinc-200 text-zinc-500'
          }`}
        >
          <p className="font-medium text-sm">没有找到包含 “{searchQuery}” 的功能模块</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
          {filtered.map((mod) => {
            const isFav = favorites.includes(mod.id);
            return (
              <div
                key={mod.id}
                onClick={() => setActiveModule(mod.id)}
                className={`group relative rounded-2xl p-5 border transition-all duration-200 cursor-pointer ${
                  darkMode
                    ? 'bg-zinc-900/70 border-zinc-800 hover:border-zinc-600 hover:bg-zinc-900'
                    : 'bg-white border-zinc-200/90 hover:border-zinc-300 hover:shadow-[0_8px_24px_rgba(0,0,0,0.05)]'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl border transition-transform group-hover:scale-105 ${mod.gradient}`}
                  >
                    {mod.icon}
                  </div>
                  <div className="flex items-center gap-1">
                    {mod.badge && (
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded-md ${
                          darkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-100 text-zinc-600'
                        }`}
                      >
                        {mod.badge}
                      </span>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(mod.id);
                      }}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        isFav
                          ? 'text-amber-500'
                          : 'text-zinc-300 dark:text-zinc-600 opacity-0 group-hover:opacity-100 hover:text-amber-500'
                      }`}
                      title={isFav ? '取消收藏' : '加入收藏'}
                    >
                      <Star className={`w-4 h-4 ${isFav ? 'fill-amber-500' : ''}`} />
                    </button>
                  </div>
                </div>

                <h3 className="font-semibold text-[15px] mb-1.5 flex items-center justify-between gap-2">
                  <span>{mod.name}</span>
                  <ArrowUpRight className="w-4 h-4 text-zinc-400 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all shrink-0" />
                </h3>
                <p className={`text-xs leading-relaxed mb-4 line-clamp-2 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  {mod.shortDesc}
                </p>

                <div className="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
                  <span className={`text-[11px] font-medium ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    {CATEGORY_META[mod.category].label}
                  </span>
                  <div className="flex gap-1.5">
                    {mod.tags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className={`text-[10px] px-1.5 py-0.5 rounded ${
                          darkMode ? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-100 text-zinc-500'
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Minimalist Footer */}
      <footer
        className={`pt-6 border-t flex flex-wrap items-center justify-between gap-3 text-xs ${
          darkMode ? 'border-zinc-800/80 text-zinc-500' : 'border-zinc-200/80 text-zinc-400'
        }`}
      >
        <div>Yue Hub · 共收录 {MODULES.length} 个纯本地实用模块</div>
        <div>数据仅保存在本地浏览器 · 按 Ctrl+K 极速搜索 · 支持顶栏一键备份/恢复</div>
      </footer>
    </div>
  );
};
