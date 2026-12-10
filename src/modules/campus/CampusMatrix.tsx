import React, { useState } from 'react';
import { Plus, Trash2, CheckSquare, Square } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

type Quad = 'q1' | 'q2' | 'q3' | 'q4';

interface TaskItem {
  id: string;
  text: string;
  quad: Quad;
  done: boolean;
  due?: string;
}

const QUADS: { id: Quad; title: string; subtitle: string; badge: string }[] = [
  { id: 'q1', title: '🔥 重要且紧急', subtitle: '马上就做（临近 DDL / 考试）', badge: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10' },
  { id: 'q2', title: '🎯 重要不紧急', subtitle: '计划去做（复习 / 论文 / 实习准备）', badge: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10' },
  { id: 'q3', title: '⚡ 紧急不重要', subtitle: '快速处理（填表 / 领快递）', badge: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10' },
  { id: 'q4', title: '☕ 不重要不紧急', subtitle: '有空再说（休闲 / 逛展）', badge: 'text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800' },
];

const DEFAULT_TASKS: TaskItem[] = [
  { id: '1', text: '提交数据结构实验报告', quad: 'q1', done: false, due: '明天 23:59' },
  { id: '2', text: '每天背 30 个英语六级词汇', quad: 'q2', done: false, due: '长期' },
  { id: '3', text: '填写学院团日活动问卷', quad: 'q3', done: true, due: '今天' },
  { id: '4', text: '整理桌面与电脑文件夹', quad: 'q4', done: false },
];

export const CampusMatrix: React.FC = () => {
  const [tasks, setTasks] = useState<TaskItem[]>(() => loadStorage('campus_matrix', DEFAULT_TASKS));
  const [text, setText] = useState('');
  const [quad, setQuad] = useState<Quad>('q1');
  const [due, setDue] = useState('');

  const update = (next: TaskItem[]) => {
    setTasks(next);
    saveStorage('campus_matrix', next);
  };

  const add = () => {
    if (!text.trim()) return;
    update([{ id: String(Date.now()), text: text.trim(), quad, done: false, due: due.trim() || undefined }, ...tasks]);
    setText('');
    setDue('');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Add Task */}
      <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="输入作业、考试或待办事项..."
          className="sm:col-span-5 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none"
        />
        <select
          value={quad}
          onChange={(e) => setQuad(e.target.value as Quad)}
          className="sm:col-span-3 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none"
        >
          {QUADS.map((q) => (
            <option key={q.id} value={q.id}>{q.title}</option>
          ))}
        </select>
        <input
          value={due}
          onChange={(e) => setDue(e.target.value)}
          placeholder="DDL（选填，如周五）"
          className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none"
        />
        <button
          onClick={add}
          className="sm:col-span-2 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-semibold flex items-center justify-center gap-1 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> 添加
        </button>
      </div>

      {/* 2x2 Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {QUADS.map((q) => {
          const list = tasks.filter((t) => t.quad === q.id);
          return (
            <div key={q.id} className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3 min-h-[220px]">
              <div className="flex items-center justify-between">
                <div>
                  <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold ${q.badge}`}>{q.title}</span>
                  <p className="text-[11px] text-slate-400 mt-1">{q.subtitle}</p>
                </div>
                <span className="text-xs text-slate-400 font-semibold">{list.filter((x) => !x.done).length} 待办</span>
              </div>

              <div className="space-y-2">
                {list.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center">暂无任务</p>
                ) : (
                  list.map((t) => (
                    <div
                      key={t.id}
                      className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2"
                    >
                      <button
                        onClick={() => update(tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))}
                        className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                      >
                        {t.done ? (
                          <CheckSquare className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <span className={`text-sm truncate ${t.done ? 'line-through text-slate-400' : ''}`}>{t.text}</span>
                      </button>
                      <div className="flex items-center gap-2 shrink-0">
                        {t.due && <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-400">{t.due}</span>}
                        <button
                          onClick={() => update(tasks.filter((x) => x.id !== t.id))}
                          className="text-slate-400 hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
