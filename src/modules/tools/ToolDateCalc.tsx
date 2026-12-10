import React, { useState, useMemo } from 'react';
import { Calendar, ArrowRight, Cake } from 'lucide-react';

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function countWeekdays(start: Date, end: Date): number {
  const s = new Date(Math.min(start.getTime(), end.getTime()));
  const e = new Date(Math.max(start.getTime(), end.getTime()));
  let count = 0;
  const cur = new Date(s);
  while (cur <= e) {
    const day = cur.getDay();
    if (day !== 0 && day !== 6) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

const WEEK_NAMES = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

export const ToolDateCalc: React.FC = () => {
  const [dateA, setDateA] = useState(todayStr);
  const [dateB, setDateB] = useState('2026-12-31');

  const [baseDate, setBaseDate] = useState(todayStr);
  const [offsetDays, setOffsetDays] = useState(100);

  const [birthday, setBirthday] = useState('2004-06-15');

  const diffResult = useMemo(() => {
    const d1 = new Date(dateA + 'T00:00:00');
    const d2 = new Date(dateB + 'T00:00:00');
    if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return null;
    const days = Math.round((d2.getTime() - d1.getTime()) / 86400000);
    const absDays = Math.abs(days);
    return {
      days,
      absDays,
      weeks: (absDays / 7).toFixed(1),
      weekdays: absDays <= 3660 ? countWeekdays(d1, d2) : Math.round((absDays * 5) / 7),
    };
  }, [dateA, dateB]);

  const offsetResult = useMemo(() => {
    const d = new Date(baseDate + 'T00:00:00');
    if (isNaN(d.getTime())) return null;
    const target = new Date(d);
    target.setDate(target.getDate() + offsetDays);
    return {
      dateStr: target.toISOString().slice(0, 10),
      weekday: WEEK_NAMES[target.getDay()],
    };
  }, [baseDate, offsetDays]);

  const ageResult = useMemo(() => {
    const b = new Date(birthday + 'T00:00:00');
    const now = new Date();
    if (isNaN(b.getTime())) return null;
    let age = now.getFullYear() - b.getFullYear();
    const mDiff = now.getMonth() - b.getMonth();
    if (mDiff < 0 || (mDiff === 0 && now.getDate() < b.getDate())) age--;
    const livedDays = Math.max(0, Math.floor((now.getTime() - b.getTime()) / 86400000));

    const nextB = new Date(now.getFullYear(), b.getMonth(), b.getDate());
    if (nextB < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
      nextB.setFullYear(now.getFullYear() + 1);
    }
    const toNext = Math.ceil((nextB.getTime() - now.getTime()) / 86400000);
    return { age, livedDays, toNext };
  }, [birthday]);

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">📅 日期天数 & 工作日计算器</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          精准计算两个日期的间隔天数/工作日、向前向后推算 N 天后的日期，以及周岁与生日倒计时
        </p>
      </div>

      {/* Section 1: Date Diff */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-zinc-100">
          <Calendar className="w-4 h-4 text-sky-500" /> 两日期间隔计算
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-zinc-500 block mb-1">起始日期</label>
            <input
              type="date"
              value={dateA}
              onChange={(e) => setDateA(e.target.value)}
              className="w-full text-sm px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500 block mb-1">目标日期</label>
            <input
              type="date"
              value={dateB}
              onChange={(e) => setDateB(e.target.value)}
              className="w-full text-sm px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
            />
          </div>
        </div>
        {diffResult && (
          <div className="grid grid-cols-3 gap-3 pt-1">
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-center">
              <div className="text-xs text-zinc-500">相隔总天数</div>
              <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100 tabular-nums mt-0.5">
                {diffResult.days >= 0 ? `+${diffResult.days}` : diffResult.days} 天
              </div>
            </div>
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-center">
              <div className="text-xs text-zinc-500">折合周数</div>
              <div className="text-xl font-bold text-sky-600 dark:text-sky-400 tabular-nums mt-0.5">
                {diffResult.weeks} 周
              </div>
            </div>
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-center">
              <div className="text-xs text-zinc-500">工作日 (周一至五)</div>
              <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">
                {diffResult.weekdays} 天
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Section 2 & 3 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-zinc-100">
            <ArrowRight className="w-4 h-4 text-emerald-500" /> 日期推算（加/减天数）
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs text-zinc-500 block mb-1">基准日期</label>
              <input
                type="date"
                value={baseDate}
                onChange={(e) => setBaseDate(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500 block mb-1">偏移天数（负数为往前）</label>
              <input
                type="number"
                value={offsetDays}
                onChange={(e) => setOffsetDays(Number(e.target.value))}
                className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
              />
            </div>
          </div>
          {offsetResult && (
            <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/20 text-center">
              <div className="text-xs text-zinc-500">推算结果</div>
              <div className="text-lg font-bold text-emerald-800 dark:text-emerald-200 mt-0.5">
                {offsetResult.dateStr} · {offsetResult.weekday}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-zinc-100">
            <Cake className="w-4 h-4 text-rose-500" /> 精准周岁 & 生日倒计时
          </div>
          <div>
            <label className="text-xs text-zinc-500 block mb-1">出生日期</label>
            <input
              type="date"
              value={birthday}
              onChange={(e) => setBirthday(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
            />
          </div>
          {ageResult && (
            <div className="p-3.5 rounded-xl bg-rose-50/70 dark:bg-rose-500/10 border border-rose-200/70 dark:border-rose-500/20 text-center space-y-0.5">
              <div className="text-lg font-bold text-rose-800 dark:text-rose-200">
                实岁 {ageResult.age} 岁 · 已来到世界 {ageResult.livedDays.toLocaleString()} 天
              </div>
              <div className="text-xs text-zinc-500">距离下次生日还有 {ageResult.toNext} 天</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
