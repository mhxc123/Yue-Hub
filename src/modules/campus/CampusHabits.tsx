import React, { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';
import { audioEngine } from '../../utils/audioEngine';

interface Habit {
  id: string;
  name: string;
  dates: string[]; // YYYY-MM-DD
}

const todayStr = () => new Date().toISOString().slice(0, 10);

const DEFAULT_HABITS: Habit[] = [
  { id: '1', name: '📖 每天背 30 个四六级单词', dates: [todayStr()] },
  { id: '2', name: '🏃 操场慢跑 / 运动 30 分钟', dates: [] },
  { id: '3', name: '💻 刷 1 道算法题或写代码', dates: [todayStr()] },
  { id: '4', name: '🌙 晚上 12 点前放下手机睡觉', dates: [] },
];

export const CampusHabits: React.FC = () => {
  const [habits, setHabits] = useState<Habit[]>(() => loadStorage('campus_habits', DEFAULT_HABITS));
  const [newName, setNewName] = useState('');

  const update = (next: Habit[]) => {
    setHabits(next);
    saveStorage('campus_habits', next);
  };

  const toggleToday = (id: string) => {
    const today = todayStr();
    const next = habits.map((h) => {
      if (h.id !== id) return h;
      const has = h.dates.includes(today);
      return { ...h, dates: has ? h.dates.filter((d) => d !== today) : [...h.dates, today] };
    });
    update(next);
    audioEngine.playSfx('pop');
  };

  const addHabit = () => {
    if (!newName.trim()) return;
    update([...habits, { id: String(Date.now()), name: newName.trim(), dates: [] }]);
    setNewName('');
  };

  // Build last 84 days (12 weeks) heatmap
  const last84 = Array.from({ length: 84 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (83 - i));
    const key = d.toISOString().slice(0, 10);
    const count = habits.filter((h) => h.dates.includes(key)).length;
    return { key, count };
  });

  const today = todayStr();
  const doneToday = habits.filter((h) => h.dates.includes(today)).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Heatmap */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base">🟩 近 12 周习惯打卡热力图</h3>
            <p className="text-xs text-slate-400 mt-0.5">像 GitHub 绿格子一样，记录你每天自律的痕迹</p>
          </div>
          <span className="text-sm font-bold text-emerald-500">
            今日已完成 {doneToday} / {habits.length}
          </span>
        </div>

        <div className="grid grid-cols-12 sm:grid-cols-21 gap-1.5">
          {last84.map((cell) => {
            const level =
              cell.count === 0
                ? 'bg-zinc-200/70 dark:bg-zinc-800'
                : cell.count === 1
                ? 'bg-emerald-200 dark:bg-emerald-900'
                : cell.count === 2
                ? 'bg-emerald-400 dark:bg-emerald-700'
                : 'bg-emerald-600 dark:bg-emerald-500';
            return (
              <div
                key={cell.key}
                title={`${cell.key}：完成 ${cell.count} 项习惯`}
                className={`aspect-square rounded-sm ${level} transition-colors`}
              />
            );
          })}
        </div>
      </div>

      {/* Add new habit */}
      <div className="flex gap-2">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addHabit()}
          placeholder="添加一个想坚持的每日好习惯..."
          className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm outline-none"
        />
        <button
          onClick={addHabit}
          className="px-5 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-semibold flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> 添加习惯
        </button>
      </div>

      {/* Habit List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {habits.map((h) => {
          const checked = h.dates.includes(today);
          return (
            <div
              key={h.id}
              className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3"
            >
              <button onClick={() => toggleToday(h.id)} className="flex items-center gap-3 text-left flex-1 cursor-pointer">
                <span
                  className={`w-7 h-7 rounded-xl flex items-center justify-center transition-colors shrink-0 ${
                    checked ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-transparent border border-slate-700'
                  }`}
                >
                  <Check className="w-4 h-4" />
                </span>
                <div>
                  <div className={`text-sm font-semibold ${checked ? 'line-through text-slate-400' : ''}`}>{h.name}</div>
                  <div className="text-[11px] text-slate-400">累计打卡 {h.dates.length} 天</div>
                </div>
              </button>
              <button
                onClick={() => update(habits.filter((x) => x.id !== h.id))}
                className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer"
                title="删除"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
