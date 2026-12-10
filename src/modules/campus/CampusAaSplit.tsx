import React, { useState } from 'react';
import { Plus, Trash2, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface Member {
  id: string;
  name: string;
  paid: number;
}

interface Transfer {
  from: string;
  to: string;
  amount: number;
}

function solveMinimumTransfers(members: Member[]): { avg: number; total: number; transfers: Transfer[] } {
  const total = members.reduce((s, m) => s + (Number(m.paid) || 0), 0);
  const avg = members.length ? total / members.length : 0;

  const debtors: { name: string; amt: number }[] = [];
  const creditors: { name: string; amt: number }[] = [];

  members.forEach((m) => {
    const diff = (Number(m.paid) || 0) - avg;
    if (diff < -0.01) debtors.push({ name: m.name || '未命名', amt: -diff });
    else if (diff > 0.01) creditors.push({ name: m.name || '未命名', amt: diff });
  });

  debtors.sort((a, b) => b.amt - a.amt);
  creditors.sort((a, b) => b.amt - a.amt);

  const transfers: Transfer[] = [];
  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amt = Math.min(debtors[i].amt, creditors[j].amt);
    if (amt > 0.01) {
      transfers.push({ from: debtors[i].name, to: creditors[j].name, amount: Number(amt.toFixed(2)) });
    }
    debtors[i].amt -= amt;
    creditors[j].amt -= amt;
    if (debtors[i].amt < 0.01) i++;
    if (creditors[j].amt < 0.01) j++;
  }

  return { avg, total, transfers };
}

export const CampusAaSplit: React.FC = () => {
  const { darkMode } = useApp();
  const [members, setMembers] = useState<Member[]>([
    { id: '1', name: '小明（垫付火锅）', paid: 268 },
    { id: '2', name: '小红（垫付奶茶）', paid: 72 },
    { id: '3', name: '小刚', paid: 0 },
    { id: '4', name: '小美', paid: 0 },
  ]);

  const { avg, total, transfers } = solveMinimumTransfers(members);

  const addMember = () => {
    setMembers((prev) => [...prev, { id: String(Date.now()), name: `室友 ${prev.length + 1}`, paid: 0 }]);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className={`p-5 rounded-3xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="text-xs text-slate-400">总消费金额</div>
          <div className="text-3xl font-extrabold text-emerald-400 mt-1">¥ {total.toFixed(2)}</div>
        </div>
        <div className={`p-5 rounded-3xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="text-xs text-slate-400">人均应付（{members.length} 人）</div>
          <div className="text-3xl font-extrabold text-indigo-400 mt-1">¥ {avg.toFixed(2)}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`p-5 rounded-3xl border space-y-3 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm">👥 参与成员与垫付金额</h3>
            <button
              onClick={addMember}
              className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> 加人
            </button>
          </div>
          {members.map((m) => (
            <div key={m.id} className="flex items-center gap-2">
              <input
                value={m.name}
                onChange={(e) => setMembers(members.map((x) => (x.id === m.id ? { ...x, name: e.target.value } : x)))}
                className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm outline-none"
              />
              <div className="relative w-28">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">¥</span>
                <input
                  type="number"
                  min={0}
                  value={m.paid}
                  onChange={(e) => setMembers(members.map((x) => (x.id === m.id ? { ...x, paid: parseFloat(e.target.value) || 0 } : x)))}
                  className="w-full pl-7 pr-2 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm outline-none"
                />
              </div>
              <button
                onClick={() => setMembers(members.filter((x) => x.id !== m.id))}
                className="p-2 text-slate-500 hover:text-rose-400 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className={`p-5 rounded-3xl border space-y-3 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <h3 className="font-bold text-sm">💸 最优结账方案（最少转账次数）</h3>
          {transfers.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-sm">🎉 账目已平，无需转账！</div>
          ) : (
            <div className="space-y-2.5">
              {transfers.map((t, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2 text-sm"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-bold text-rose-400 truncate">{t.from}</span>
                    <ArrowRight className="w-4 h-4 text-slate-500 shrink-0" />
                    <span className="font-bold text-emerald-400 truncate">{t.to}</span>
                  </div>
                  <span className="px-3 py-1 rounded-xl bg-emerald-500/15 text-emerald-400 font-extrabold shrink-0">
                    ¥ {t.amount.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
