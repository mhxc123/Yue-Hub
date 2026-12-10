import React, { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle2, Clock, Download } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

interface BorrowItem {
  id: string;
  itemName: string;
  borrower: string;
  contact: string;
  borrowDate: string;
  dueDate: string;
  returned: boolean;
}

const DEFAULT_LOGS: BorrowItem[] = [
  {
    id: 'b1',
    itemName: '三脚架 + 蓝牙补光灯',
    borrower: '宣传部小陈',
    contact: '138****2048',
    borrowDate: '2026-12-08',
    dueDate: '2026-12-15',
    returned: false,
  },
  {
    id: 'b2',
    itemName: '树莓派 5 开发板套件',
    borrower: '实验室老王',
    contact: '微信群内联系',
    borrowDate: '2026-12-01',
    dueDate: '2026-12-09',
    returned: true,
  },
];

export const CampusBorrowLog: React.FC = () => {
  const [logs, setLogs] = useState<BorrowItem[]>(() => loadStorage('campus_borrow_v1', DEFAULT_LOGS));
  const [filter, setFilter] = useState<'all' | 'out' | 'returned'>('all');

  const [itemName, setItemName] = useState('');
  const [borrower, setBorrower] = useState('');
  const [contact, setContact] = useState('');
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().slice(0, 10);
  });

  useEffect(() => {
    saveStorage('campus_borrow_v1', logs);
  }, [logs]);

  const addLog = () => {
    if (!itemName.trim() || !borrower.trim()) return;
    const item: BorrowItem = {
      id: `br-${Date.now()}`,
      itemName: itemName.trim(),
      borrower: borrower.trim(),
      contact: contact.trim() || '未填',
      borrowDate: new Date().toISOString().slice(0, 10),
      dueDate,
      returned: false,
    };
    setLogs([item, ...logs]);
    setItemName('');
    setBorrower('');
    setContact('');
  };

  const toggleReturn = (id: string) => {
    setLogs((prev) => prev.map((l) => (l.id === id ? { ...l, returned: !l.returned } : l)));
  };

  const removeLog = (id: string) => {
    setLogs((prev) => prev.filter((l) => l.id !== id));
  };

  const exportCsv = () => {
    const header = '物品名称,借用人,联系方式,借出日期,预计归还,状态';
    const rows = logs.map(
      (l) =>
        `"${l.itemName}","${l.borrower}","${l.contact}",${l.borrowDate},${l.dueDate},${l.returned ? '已归还' : '未归还'}`
    );
    const blob = new Blob(['\uFEFF' + [header, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `器材借还记录_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const visible = logs.filter((l) =>
    filter === 'all' ? true : filter === 'out' ? !l.returned : l.returned
  );
  const outCount = logs.filter((l) => !l.returned).length;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">📋 社团 / 器材借还登记本</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            宿舍、社团、实验室外借物品清晰记账：防遗忘、防丢件，支持一键标记归还与导出 CSV
          </p>
        </div>
        <button
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 text-xs font-medium hover:bg-zinc-50"
        >
          <Download className="w-3.5 h-3.5" /> 导出 CSV 台账
        </button>
      </div>

      {/* Add form */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
        <div className="sm:col-span-4">
          <label className="text-xs text-zinc-500 block mb-1">借出物品</label>
          <input
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder="例如：相机电池 / 活动横幅 / 教材"
            className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="text-xs text-zinc-500 block mb-1">借用人</label>
          <input
            value={borrower}
            onChange={(e) => setBorrower(e.target.value)}
            placeholder="姓名/部门"
            className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="text-xs text-zinc-500 block mb-1">联系方式</label>
          <input
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="手机/微信号"
            className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="text-xs text-zinc-500 block mb-1">预计归还日</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            onClick={addLog}
            className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" /> 登记借出
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-2">
        {([
          ['all', `全部记录 (${logs.length})`],
          ['out', `未归还 (${outCount})`],
          ['returned', `已归还 (${logs.length - outCount})`],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
              filter === key
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-2.5">
        {visible.length === 0 ? (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 text-center text-xs text-zinc-400">
            当前筛选条件下暂无借还记录
          </div>
        ) : (
          visible.map((l) => (
            <div
              key={l.id}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`font-bold text-sm ${l.returned ? 'line-through text-zinc-400' : 'text-zinc-900 dark:text-zinc-100'}`}>
                    {l.itemName}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-medium ${
                      l.returned
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                    }`}
                  >
                    {l.returned ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                    {l.returned ? '已归还' : '借出中'}
                  </span>
                </div>
                <div className="text-xs text-zinc-500">
                  借用人：<strong>{l.borrower}</strong> ({l.contact}) · 借出 {l.borrowDate} · 预计归还 {l.dueDate}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleReturn(l.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                    l.returned
                      ? 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300'
                      : 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  {l.returned ? '撤回未还' : '标记已归还'}
                </button>
                <button
                  onClick={() => removeLog(l.id)}
                  className="p-1.5 text-zinc-400 hover:text-rose-500"
                  title="删除记录"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
