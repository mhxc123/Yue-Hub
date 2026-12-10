import React, { useState, useEffect } from 'react';
import { Plus, Trash2, CheckSquare, Square, RotateCcw } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

const DAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

interface DayTask {
  id: string;
  day: string;
  text: string;
  done: boolean;
}

const DEFAULT_PLAN: DayTask[] = [
  { id: 'w1', day: '周一', text: '背 50 个四六级高频词 + 1 篇精读', done: true },
  { id: 'w2', day: '周三', text: '完成高数习题册第 4 章', done: false },
  { id: 'w3', day: '周五', text: '整理本周专业课笔记与错题', done: false },
  { id: 'w4', day: '周日', text: '做一套完整模拟真题并复盘', done: false },
];

export const CampusWeeklyPlan: React.FC = () => {
  const [tasks, setTasks] = useState<DayTask[]>(() => loadStorage('campus_weekly_plan_v1', DEFAULT_PLAN));
  const [selectedDay, setSelectedDay] = useState('周一');
  const [input, setInput] = useState('');

  useEffect(() => {
    saveStorage('campus_weekly_plan_v1', tasks);
  }, [tasks]);

  const addTask = () => {
    if (!input.trim()) return;
    setTasks([...tasks, { id: `wt-${Date.now()}`, day: selectedDay, text: input.trim(), done: false }]);
    setInput('');
  };

  const toggle = (id: string) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const remove = (id: string) => setTasks((prev) => prev.filter((t) => t.id !== id));

  const clearDone = () => setTasks((prev) => prev.map((t) => ({ ...t, done: false })));

  const doneCount = tasks.filter((t) => t.done).length;
  const pct = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🗓️ 本周学习目标打卡表</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            按周一至周日拆分每日核心学习清单，实时追踪本周达成率，新一周一键重置状态
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300">
            本周达成 <strong className="text-emerald-600 dark:text-emerald-400">{pct}%</strong> ({doneCount}/{tasks.length})
          </span>
          <button
            onClick={clearDone}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 新一周重置
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-wrap gap-2">
        <select
          value={selectedDay}
          onChange={(e) => setSelectedDay(e.target.value)}
          className="text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
        >
          {DAYS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addTask()}
          placeholder="输入该日学习任务（回车添加）..."
          className="flex-1 min-w-[200px] text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
        />
        <button
          onClick={addTask}
          className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
        >
          <Plus className="w-3.5 h-3.5" /> 添加计划
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {DAYS.map((d) => {
          const dayItems = tasks.filter((t) => t.day === d);
          return (
            <div
              key={d}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-3.5 space-y-2.5 min-h-[150px]"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-1.5">
                <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">{d}</span>
                <span className="text-[11px] text-zinc-400">{dayItems.length} 项</span>
              </div>
              {dayItems.length === 0 ? (
                <div className="text-[11px] text-zinc-400 py-4 text-center">暂无安排</div>
              ) : (
                <div className="space-y-1.5">
                  {dayItems.map((t) => (
                    <div key={t.id} className="flex items-start justify-between gap-1.5 group">
                      <button onClick={() => toggle(t.id)} className="flex items-start gap-1.5 text-left min-w-0">
                        {t.done ? (
                          <CheckSquare className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                        )}
                        <span
                          className={`text-xs leading-snug ${
                            t.done ? 'line-through text-zinc-400' : 'text-zinc-700 dark:text-zinc-300'
                          }`}
                        >
                          {t.text}
                        </span>
                      </button>
                      <button
                        onClick={() => remove(t.id)}
                        className="opacity-0 group-hover:opacity-100 text-zinc-400 hover:text-rose-500 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
