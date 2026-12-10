import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Copy, Check, Download } from 'lucide-react';

interface BudgetRow {
  id: string;
  category: string;
  item: string;
  unitPrice: number;
  qty: number;
}

const CATS = ['场地物料', '宣传印刷', '奖品礼品', '餐饮交通', '其他备用'];

export const CampusClubBudget: React.FC = () => {
  const [eventName, setEventName] = useState('秋季社团招新暨迎新交流会');
  const [rows, setRows] = useState<BudgetRow[]>([
    { id: 'r1', category: '宣传印刷', item: '易拉宝展架 + 宣传单页 200 张', unitPrice: 120, qty: 1 },
    { id: 'r2', category: '场地物料', item: '签名墙横幅与气球装饰', unitPrice: 45, qty: 2 },
    { id: 'r3', category: '奖品礼品', item: '定制帆布袋 / 校园文创书签', unitPrice: 15, qty: 20 },
    { id: 'r4', category: '餐饮交通', item: '工作人员矿泉水与零食补给', unitPrice: 35, qty: 2 },
  ]);
  const [copied, setCopied] = useState(false);

  const addRow = () => {
    setRows([...rows, { id: `r-${Date.now()}`, category: '场地物料', item: '', unitPrice: 0, qty: 1 }]);
  };

  const updateRow = (id: string, field: keyof BudgetRow, val: string | number) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: val } : r)));
  };

  const removeRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const total = useMemo(() => rows.reduce((acc, r) => acc + r.unitPrice * r.qty, 0), [rows]);

  const byCat = useMemo(() => {
    const map = new Map<string, number>();
    rows.forEach((r) => {
      map.set(r.category, (map.get(r.category) || 0) + r.unitPrice * r.qty);
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [rows]);

  const mdReport = useMemo(() => {
    const lines = rows
      .filter((r) => r.item.trim())
      .map(
        (r) =>
          `| ${r.category} | ${r.item} | ¥${r.unitPrice} | ${r.qty} | ¥${(r.unitPrice * r.qty).toFixed(2)} |`
      );
    return `# ${eventName} — 活动经费预算表\n\n| 类别 | 明细项目 | 单价 | 数量 | 小计 |\n| --- | --- | --- | --- | --- |\n${lines.join(
      '\n'
    )}\n\n**预算总计：¥${total.toFixed(2)}**`;
  }, [eventName, rows, total]);

  const copyMd = async () => {
    await navigator.clipboard.writeText(mdReport);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  const exportCsv = () => {
    const header = '类别,明细项目,单价,数量,小计';
    const body = rows.map(
      (r) => `"${r.category}","${r.item}",${r.unitPrice},${r.qty},${(r.unitPrice * r.qty).toFixed(2)}`
    );
    const blob = new Blob(['\uFEFF' + [header, ...body, `合计,,,,${total.toFixed(2)}`].join('\n')], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `活动预算_${eventName || 'club'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🧾 社团活动经费预算表</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            晚会、比赛、招新摆摊经费核算必备：自动汇总各项预算占比，一键导出报批 CSV 或 Markdown
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={copyMd}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? '已复制表格' : '复制 Markdown'}
          </button>
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-700 dark:text-zinc-200"
          >
            <Download className="w-3.5 h-3.5" /> 导出 CSV
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <input
            value={eventName}
            onChange={(e) => setEventName(e.target.value)}
            placeholder="输入活动名称..."
            className="flex-1 min-w-[220px] text-sm font-bold px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
          />
          <div className="px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-sm font-bold text-emerald-800 dark:text-emerald-300 tabular-nums">
            总预算：¥{total.toFixed(2)}
          </div>
        </div>

        <div className="space-y-2">
          {rows.map((r) => (
            <div key={r.id} className="grid grid-cols-12 gap-2 items-center">
              <select
                value={r.category}
                onChange={(e) => updateRow(r.id, 'category', e.target.value)}
                className="col-span-3 sm:col-span-2 text-xs px-2 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
              >
                {CATS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                value={r.item}
                onChange={(e) => updateRow(r.id, 'item', e.target.value)}
                placeholder="物料/费用明细"
                className="col-span-4 sm:col-span-5 text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
              />
              <input
                type="number"
                min={0}
                value={r.unitPrice}
                onChange={(e) => updateRow(r.id, 'unitPrice', Math.max(0, Number(e.target.value)))}
                placeholder="单价"
                className="col-span-2 text-xs px-2 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
              />
              <input
                type="number"
                min={1}
                value={r.qty}
                onChange={(e) => updateRow(r.id, 'qty', Math.max(1, Number(e.target.value)))}
                placeholder="数量"
                className="col-span-2 text-xs px-2 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
              />
              <button
                onClick={() => removeRow(r.id)}
                className="col-span-1 flex justify-center text-zinc-400 hover:text-rose-500"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <button
          onClick={addRow}
          className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:underline"
        >
          <Plus className="w-3.5 h-3.5" /> 添加预算项
        </button>

        {/* Category breakdown */}
        <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 space-y-2">
          <div className="text-xs font-semibold text-zinc-500">分类经费占比</div>
          {byCat.map(([cat, sum]) => {
            const pct = total > 0 ? Math.round((sum / total) * 100) : 0;
            return (
              <div key={cat} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-700 dark:text-zinc-300">{cat}</span>
                  <span className="font-mono text-zinc-600 dark:text-zinc-400">
                    ¥{sum.toFixed(1)} ({pct}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                  <div style={{ width: `${pct}%` }} className="h-full bg-zinc-900 dark:bg-zinc-200 rounded-full" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
