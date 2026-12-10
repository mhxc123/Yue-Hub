import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';
import { useApp } from '../../context/AppContext';

interface Expense {
  id: string;
  title: string;
  amount: number;
  category: '餐饮' | '学习' | '娱乐' | '日用' | '交通';
  date: string;
}

const CAT_COLORS: Record<Expense['category'], string> = {
  餐饮: '#f59e0b',
  学习: '#6366f1',
  娱乐: '#ec4899',
  日用: '#10b981',
  交通: '#06b6d4',
};

const DEFAULT_EXPENSES: Expense[] = [
  { id: '1', title: '食堂午餐 + 酸奶', amount: 18.5, category: '餐饮', date: '2026-12-07' },
  { id: '2', title: '打印期末复习资料', amount: 12, category: '学习', date: '2026-12-06' },
  { id: '3', title: '和室友看电影', amount: 42, category: '娱乐', date: '2026-12-05' },
  { id: '4', title: '洗衣液与纸巾', amount: 29.9, category: '日用', date: '2026-12-03' },
];

export const CampusBudget: React.FC = () => {
  const { darkMode } = useApp();
  const [budget, setBudget] = useState<number>(() => loadStorage('monthly_budget', 1500));
  const [items, setItems] = useState<Expense[]>(() => loadStorage('budget_items', DEFAULT_EXPENSES));
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Expense['category']>('餐饮');

  const updateBudget = (v: number) => {
    setBudget(v);
    saveStorage('monthly_budget', v);
  };

  const addItem = () => {
    const num = parseFloat(amount);
    if (!title.trim() || Number.isNaN(num) || num <= 0) return;
    const next: Expense[] = [
      { id: String(Date.now()), title: title.trim(), amount: num, category, date: new Date().toISOString().slice(0, 10) },
      ...items,
    ];
    setItems(next);
    saveStorage('budget_items', next);
    setTitle('');
    setAmount('');
  };

  const remove = (id: string) => {
    const next = items.filter((i) => i.id !== id);
    setItems(next);
    saveStorage('budget_items', next);
  };

  const totalSpent = items.reduce((s, i) => s + i.amount, 0);
  const remain = budget - totalSpent;
  const pct = budget > 0 ? Math.min(100, (totalSpent / budget) * 100) : 0;

  const byCat = (Object.keys(CAT_COLORS) as Expense['category'][]).map((cat) => ({
    cat,
    total: items.filter((i) => i.category === cat).reduce((s, i) => s + i.amount, 0),
    color: CAT_COLORS[cat],
  }));

  // SVG Donut chart segments
  let offset = 0;
  const radius = 40;
  const circ = 2 * Math.PI * radius;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Budget progress */}
      <div className={`p-6 rounded-3xl border space-y-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-400">本月剩余生活费</div>
            <div className={`text-3xl font-extrabold mt-0.5 ${remain < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              ¥ {remain.toFixed(2)}
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">月预算：¥</span>
            <input
              type="number"
              value={budget}
              onChange={(e) => updateBudget(parseFloat(e.target.value) || 0)}
              className="w-24 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold outline-none"
            />
          </div>
        </div>

        <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${pct > 85 ? 'bg-rose-500' : 'bg-gradient-to-r from-emerald-500 to-cyan-400'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-slate-400">
          <span>已支出：¥ {totalSpent.toFixed(2)}</span>
          <span>已用 {pct.toFixed(1)}%</span>
        </div>
      </div>

      {/* Add form */}
      <div className={`p-5 rounded-3xl border grid grid-cols-1 sm:grid-cols-4 gap-3 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="消费项目（如：奶茶）"
          className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm outline-none"
        />
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="金额 (¥)"
          className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm outline-none"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as Expense['category'])}
          className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm outline-none"
        >
          {(Object.keys(CAT_COLORS) as Expense['category'][]).map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button
          onClick={addItem}
          className="py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm flex items-center justify-center gap-1 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> 记一笔
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Pie Chart */}
        <div className={`lg:col-span-2 p-5 rounded-3xl border flex flex-col items-center justify-center gap-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <svg width="140" height="140" viewBox="0 0 100 100" className="-rotate-90">
            <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(148,163,184,0.15)" strokeWidth="14" />
            {totalSpent > 0 &&
              byCat.map((c) => {
                if (c.total <= 0) return null;
                const seg = (c.total / totalSpent) * circ;
                const dashOffset = -offset;
                offset += seg;
                return (
                  <circle
                    key={c.cat}
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke={c.color}
                    strokeWidth="14"
                    strokeDasharray={`${seg} ${circ}`}
                    strokeDashoffset={dashOffset}
                  />
                );
              })}
          </svg>
          <div className="w-full space-y-1.5">
            {byCat.map((c) => (
              <div key={c.cat} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                  {c.cat}
                </span>
                <span className="font-bold">¥ {c.total.toFixed(1)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* List */}
        <div className={`lg:col-span-3 p-5 rounded-3xl border space-y-2.5 max-h-80 overflow-y-auto ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <h3 className="font-bold text-sm mb-2">🧾 消费明细</h3>
          {items.map((item) => (
            <div key={item.id} className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2 text-sm">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="px-2 py-0.5 rounded-lg text-[11px] font-bold text-white shrink-0"
                  style={{ backgroundColor: CAT_COLORS[item.category] }}
                >
                  {item.category}
                </span>
                <div className="truncate">
                  <div className="font-medium truncate">{item.title}</div>
                  <div className="text-[11px] text-slate-500">{item.date}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-bold text-rose-400">-¥{item.amount.toFixed(2)}</span>
                <button onClick={() => remove(item.id)} className="text-slate-500 hover:text-rose-400 cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
