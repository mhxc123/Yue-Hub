import React, { useState } from 'react';
import { loadStorage, saveStorage } from '../../utils/storage';

interface CreditCat {
  id: string;
  name: string;
  required: number;
  earned: number;
}

const DEFAULT_CATS: CreditCat[] = [
  { id: '1', name: '公共必修课（高数/英语/思政/体育）', required: 48, earned: 42 },
  { id: '2', name: '专业核心必修课', required: 64, earned: 46 },
  { id: '3', name: '专业方向选修课', required: 24, earned: 14 },
  { id: '4', name: '通识教育选修课（人文/艺术/社科）', required: 12, earned: 8 },
  { id: '5', name: '实践教学 / 实习 / 毕业论文', required: 16, earned: 6 },
];

export const CampusCredits: React.FC = () => {
  const [cats, setCats] = useState<CreditCat[]>(() => loadStorage('campus_credits', DEFAULT_CATS));

  const update = (next: CreditCat[]) => {
    setCats(next);
    saveStorage('campus_credits', next);
  };

  const totalReq = cats.reduce((s, c) => s + Math.max(0, c.required), 0);
  const totalEarned = cats.reduce((s, c) => s + Math.min(c.required, Math.max(0, c.earned)), 0);
  const gap = Math.max(0, totalReq - totalEarned);
  const pct = totalReq > 0 ? Math.min(100, (totalEarned / totalReq) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-sm">
          <div className="text-xs opacity-75">毕业总学分完成度</div>
          <div className="text-4xl font-extrabold mt-1">{pct.toFixed(1)}%</div>
        </div>
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800">
          <div className="text-xs text-slate-400">已修 / 毕业要求学分</div>
          <div className="text-3xl font-extrabold text-blue-500 mt-1">{totalEarned} / {totalReq}</div>
        </div>
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800">
          <div className="text-xs text-slate-400">距离毕业还差学分</div>
          <div className={`text-3xl font-extrabold mt-1 ${gap === 0 ? 'text-emerald-500' : 'text-amber-500'}`}>
            {gap === 0 ? '已达标 🎉' : `${gap} 学分`}
          </div>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <h3 className="font-bold text-sm">🎓 各培养方案模块学分明细（点击数值直接修改）</h3>
        <div className="space-y-4">
          {cats.map((c) => {
            const p = c.required > 0 ? Math.min(100, (c.earned / c.required) * 100) : 100;
            const remain = Math.max(0, c.required - c.earned);
            return (
              <div key={c.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-sm">{c.name}</span>
                  <div className="flex items-center gap-2">
                    <span>已修</span>
                    <input
                      type="number"
                      step={0.5}
                      min={0}
                      value={c.earned}
                      onChange={(e) => update(cats.map((x) => (x.id === c.id ? { ...x, earned: parseFloat(e.target.value) || 0 } : x)))}
                      className="w-16 px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-center font-bold outline-none"
                    />
                    <span>/ 要求</span>
                    <input
                      type="number"
                      step={0.5}
                      min={0}
                      value={c.required}
                      onChange={(e) => update(cats.map((x) => (x.id === c.id ? { ...x, required: parseFloat(e.target.value) || 0 } : x)))}
                      className="w-16 px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-center font-bold outline-none"
                    />
                    <span className={`font-bold ${remain === 0 ? 'text-emerald-500' : 'text-amber-500'}`}>
                      {remain === 0 ? '已修满' : `差 ${remain}`}
                    </span>
                  </div>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${remain === 0 ? 'bg-emerald-500' : 'bg-blue-500'}`} style={{ width: `${p}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
