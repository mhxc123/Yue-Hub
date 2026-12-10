import React, { useState, useEffect } from 'react';
import { CheckSquare, Square, Plus } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

interface Wish {
  id: string;
  text: string;
  done: boolean;
}

const DEFAULT_WISHES: Wish[] = [
  { id: 'w1', text: '在图书馆从开馆待到闭馆，专注一整天', done: true },
  { id: 'w2', text: '和室友一起去操场夜跑或看一场露天电影', done: false },
  { id: 'w3', text: '拿一次奖学金或高分通过四六级', done: false },
  { id: 'w4', text: '独立完成一个让自己骄傲的课程/个人作品', done: true },
  { id: 'w5', text: '趁着学生证半价，来一场说走就走的短途旅行', done: false },
  { id: 'w6', text: '和大学最好的朋友们拍一张仪式感满满的合照', done: false },
];

export const CampusGradMemo: React.FC = () => {
  const [startYear, setStartYear] = useState(() => loadStorage('grad_start_year', 2024));
  const [years, setYears] = useState(() => loadStorage('grad_years', 4));
  const [wishes, setWishes] = useState<Wish[]>(() => loadStorage('grad_wishes_v1', DEFAULT_WISHES));
  const [newWish, setNewWish] = useState('');

  useEffect(() => {
    saveStorage('grad_start_year', startYear);
    saveStorage('grad_years', years);
    saveStorage('grad_wishes_v1', wishes);
  }, [startYear, years, wishes]);

  const startMs = new Date(`${startYear}-09-01T00:00:00`).getTime();
  const endMs = new Date(`${startYear + years}-06-30T00:00:00`).getTime();
  const nowMs = Date.now();
  const totalDays = Math.max(1, Math.round((endMs - startMs) / 86400000));
  const passedDays = Math.max(0, Math.min(totalDays, Math.round((nowMs - startMs) / 86400000)));
  const remainDays = Math.max(0, totalDays - passedDays);
  const pct = ((passedDays / totalDays) * 100).toFixed(1);

  const toggle = (id: string) =>
    setWishes((prev) => prev.map((w) => (w.id === id ? { ...w, done: !w.done } : w)));

  const addWish = () => {
    if (!newWish.trim()) return;
    setWishes([...wishes, { id: `gw-${Date.now()}`, text: newWish.trim(), done: false }]);
    setNewWish('');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🎓 大学四年青春进度条 & 愿望清单</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          珍惜校园里的每一天：实时记录你在大学走过的进度，打卡毕业前最想完成的小愿望
        </p>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-zinc-500">入学年份</span>
            <input
              type="number"
              value={startYear}
              onChange={(e) => setStartYear(Number(e.target.value))}
              className="w-20 text-center font-bold px-2 py-1 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-zinc-500">学制</span>
            {[3, 4, 5].map((y) => (
              <button
                key={y}
                onClick={() => setYears(y)}
                className={`px-2.5 py-1 rounded-lg border ${
                  years === y
                    ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                    : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300'
                }`}
              >
                {y} 年
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-zinc-600 dark:text-zinc-400">
              {startYear} 年 9 月 → {startYear + years} 年 6 月
            </span>
            <span className="font-bold text-zinc-900 dark:text-zinc-100">已度过 {pct}%</span>
          </div>
          <div className="w-full h-3.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
            <div style={{ width: `${pct}%` }} className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 rounded-full transition-all" />
          </div>
          <div className="flex justify-between text-xs text-zinc-500">
            <span>已在校园走过 {passedDays} 天</span>
            <span>距离毕业还剩 {remainDays} 天</span>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">毕业前最想完成的小事</h3>
          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
            已完成 {wishes.filter((w) => w.done).length} / {wishes.length}
          </span>
        </div>

        <div className="space-y-2">
          {wishes.map((w) => (
            <button key={w.id} onClick={() => toggle(w.id)} className="w-full flex items-center gap-2.5 text-left py-1">
              {w.done ? (
                <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <Square className="w-4 h-4 text-zinc-400 shrink-0" />
              )}
              <span className={`text-xs sm:text-sm ${w.done ? 'line-through text-zinc-400' : 'text-zinc-800 dark:text-zinc-200'}`}>
                {w.text}
              </span>
            </button>
          ))}
        </div>

        <div className="flex gap-2 pt-2">
          <input
            value={newWish}
            onChange={(e) => setNewWish(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addWish()}
            placeholder="写下你的校园愿望（回车添加）..."
            className="flex-1 text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
          <button
            onClick={addWish}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" /> 添加
          </button>
        </div>
      </div>
    </div>
  );
};
