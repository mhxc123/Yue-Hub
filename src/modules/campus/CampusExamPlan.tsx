import React, { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

interface ExamSubject {
  id: string;
  name: string;
  examDate: string;
  totalUnits: number;
  doneUnits: number;
}

const DEFAULT_SUBJECTS: ExamSubject[] = [
  { id: 's1', name: '高等数学 (上)', examDate: '2027-01-06', totalUnits: 12, doneUnits: 5 },
  { id: 's2', name: '大学英语四级 / 期末', examDate: '2027-01-08', totalUnits: 10, doneUnits: 6 },
  { id: 's3', name: '数据结构与算法', examDate: '2027-01-12', totalUnits: 8, doneUnits: 2 },
];

export const CampusExamPlan: React.FC = () => {
  const [subjects, setSubjects] = useState<ExamSubject[]>(() =>
    loadStorage('campus_exam_plan_v1', DEFAULT_SUBJECTS)
  );
  const [name, setName] = useState('');
  const [examDate, setExamDate] = useState('2027-01-15');
  const [totalUnits, setTotalUnits] = useState(10);

  useEffect(() => {
    saveStorage('campus_exam_plan_v1', subjects);
  }, [subjects]);

  const addSubject = () => {
    if (!name.trim()) return;
    setSubjects([
      ...subjects,
      {
        id: `ex-${Date.now()}`,
        name: name.trim(),
        examDate,
        totalUnits: Math.max(1, totalUnits),
        doneUnits: 0,
      },
    ]);
    setName('');
  };

  const adjustDone = (id: string, delta: number) => {
    setSubjects((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, doneUnits: Math.max(0, Math.min(s.totalUnits, s.doneUnits + delta)) }
          : s
      )
    );
  };

  const removeSubject = (id: string) => {
    setSubjects((prev) => prev.filter((s) => s.id !== id));
  };

  const todayMs = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00').getTime();

  const totalAll = subjects.reduce((a, s) => a + s.totalUnits, 0);
  const doneAll = subjects.reduce((a, s) => a + s.doneUnits, 0);
  const overallPct = totalAll > 0 ? Math.round((doneAll / totalAll) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">📆 期末考前复习进度看板</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            按科目拆分章节/真题套数，自动换算距离考试剩余天数与每日建议复习量，稳步冲刺不挂科
          </p>
        </div>
        <div className="text-xs px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300">
          总进度：<strong className="text-emerald-600 dark:text-emerald-400">{overallPct}%</strong> ({doneAll}/{totalAll} 单元)
        </div>
      </div>

      {/* Add bar */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
        <div className="sm:col-span-5">
          <label className="text-xs text-zinc-500 block mb-1">科目名称</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例如：线性代数 / 近代史纲要"
            className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="text-xs text-zinc-500 block mb-1">考试日期</label>
          <input
            type="date"
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
            className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="text-xs text-zinc-500 block mb-1">总章节/套数</label>
          <input
            type="number"
            min={1}
            value={totalUnits}
            onChange={(e) => setTotalUnits(Number(e.target.value))}
            className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            onClick={addSubject}
            className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" /> 添加科目
          </button>
        </div>
      </div>

      {/* Subject cards */}
      <div className="space-y-3">
        {subjects.map((s) => {
          const examMs = new Date(s.examDate + 'T00:00:00').getTime();
          const daysLeft = Math.ceil((examMs - todayMs) / 86400000);
          const remainUnits = Math.max(0, s.totalUnits - s.doneUnits);
          const pct = Math.round((s.doneUnits / s.totalUnits) * 100);
          const perDay = daysLeft > 0 ? (remainUnits / daysLeft).toFixed(1) : remainUnits.toString();
          const urgent = daysLeft <= 7 && remainUnits > 0;
          const finished = remainUnits === 0;

          return (
            <div
              key={s.id}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{s.name}</span>
                  <span className="text-xs text-zinc-500">考试日：{s.examDate}</span>
                  {finished ? (
                    <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 font-medium">
                      <CheckCircle2 className="w-3 h-3" /> 已复习完
                    </span>
                  ) : urgent ? (
                    <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300 font-medium">
                      <AlertTriangle className="w-3 h-3" /> 紧急冲刺
                    </span>
                  ) : null}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-500">
                    {daysLeft > 0 ? `还剩 ${daysLeft} 天` : daysLeft === 0 ? '就在今天！' : '已过考试日'}
                  </span>
                  <button
                    onClick={() => removeSubject(s.id)}
                    className="p-1 text-zinc-400 hover:text-rose-500"
                    title="删除科目"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="w-full h-2.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                <div
                  style={{ width: `${pct}%` }}
                  className={`h-full rounded-full transition-all ${
                    finished ? 'bg-emerald-500' : urgent ? 'bg-rose-500' : 'bg-zinc-900 dark:bg-zinc-100'
                  }`}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-zinc-600 dark:text-zinc-400">
                  已完成 <strong className="text-zinc-900 dark:text-zinc-100">{s.doneUnits} / {s.totalUnits}</strong> 章 ({pct}%)
                  {!finished && ` · 建议每天复习 ${perDay} 章`}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => adjustDone(s.id, -1)}
                    disabled={s.doneUnits <= 0}
                    className="px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 disabled:opacity-40"
                  >
                    -1
                  </button>
                  <button
                    onClick={() => adjustDone(s.id, 1)}
                    disabled={s.doneUnits >= s.totalUnits}
                    className="px-3 py-1 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-medium disabled:opacity-40"
                  >
                    +1 完成一章
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
