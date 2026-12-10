import React, { useState } from 'react';
import { Check, Copy, Plus, Trash2 } from 'lucide-react';

interface Roommate {
  id: string;
  name: string;
  days: number;
}

export const CampusDormUtility: React.FC = () => {
  const [billTitle, setBillTitle] = useState('12 月宿舍电费 + 桶装水');
  const [totalAmount, setTotalAmount] = useState(186.4);
  const [mates, setMates] = useState<Roommate[]>([
    { id: '1', name: '1号床（小陈）', days: 30 },
    { id: '2', name: '2号床（小林）', days: 30 },
    { id: '3', name: '3号床（小王·外出实习10天）', days: 20 },
    { id: '4', name: '4号床（小周）', days: 30 },
  ]);
  const [copied, setCopied] = useState(false);

  const totalDays = mates.reduce((s, m) => s + Math.max(0, m.days), 0) || 1;
  const rows = mates.map((m) => ({
    ...m,
    share: (totalAmount * Math.max(0, m.days)) / totalDays,
  }));

  const summaryText = [
    `【${billTitle} 账单分摊】`,
    `总费用：¥${totalAmount.toFixed(2)}（按实际在校天数加权）`,
    ...rows.map((r) => `- ${r.name}（在校 ${r.days} 天）：¥${r.share.toFixed(2)}`),
  ].join('\n');

  const copySummary = () => {
    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="text-slate-400">账单名称</label>
            <input value={billTitle} onChange={(e) => setBillTitle(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
          </div>
          <div>
            <label className="text-slate-400">总金额 (¥)</label>
            <input type="number" step={0.1} value={totalAmount} onChange={(e) => setTotalAmount(parseFloat(e.target.value) || 0)} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs font-bold text-slate-400">室友与实际住校天数</span>
          <button
            onClick={() => setMates([...mates, { id: String(Date.now()), name: `${mates.length + 1}号床`, days: 30 }])}
            className="px-3 py-1 rounded-lg bg-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> 加床位
          </button>
        </div>

        <div className="space-y-2">
          {mates.map((m) => (
            <div key={m.id} className="flex items-center gap-2">
              <input
                value={m.name}
                onChange={(e) => setMates(mates.map((x) => (x.id === m.id ? { ...x, name: e.target.value } : x)))}
                className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs outline-none"
              />
              <div className="flex items-center gap-1 text-xs">
                <input
                  type="number"
                  min={0}
                  max={31}
                  value={m.days}
                  onChange={(e) => setMates(mates.map((x) => (x.id === m.id ? { ...x, days: Number(e.target.value) } : x)))}
                  className="w-16 px-2 py-2 rounded-xl bg-slate-950 border border-slate-800 text-center outline-none"
                />
                <span className="text-slate-400">天</span>
              </div>
              <button onClick={() => setMates(mates.filter((x) => x.id !== m.id))} className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm">⚡ 按在校天数精准分摊结果</h3>
          <button
            onClick={copySummary}
            className="px-3.5 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? '已复制账单' : '一键复制发宿舍群'}
          </button>
        </div>

        <div className="space-y-2.5">
          {rows.map((r) => (
            <div key={r.id} className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between text-sm">
              <div>
                <div className="font-semibold">{r.name}</div>
                <div className="text-[11px] text-slate-400">在校 {r.days} 天 · 占比 {((r.days / totalDays) * 100).toFixed(1)}%</div>
              </div>
              <span className="text-lg font-extrabold text-emerald-500 font-mono">¥ {r.share.toFixed(2)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
