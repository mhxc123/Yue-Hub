import React, { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle2, Package } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

interface Parcel {
  id: string;
  station: string;
  code: string;
  note: string;
  picked: boolean;
}

const DEFAULT_PARCELS: Parcel[] = [
  { id: 'pk1', station: '南区菜鸟驿站', code: '12-3-4058', note: '四六级真题资料', picked: false },
  { id: 'pk2', station: '宿舍楼下丰巢', code: '892411', note: '零食大礼包', picked: false },
];

export const CampusPickup: React.FC = () => {
  const [parcels, setParcels] = useState<Parcel[]>(() => loadStorage('campus_pickup_v1', DEFAULT_PARCELS));
  const [station, setStation] = useState('南区菜鸟驿站');
  const [code, setCode] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    saveStorage('campus_pickup_v1', parcels);
  }, [parcels]);

  const addParcel = () => {
    if (!code.trim()) return;
    setParcels([
      {
        id: `pk-${Date.now()}`,
        station: station.trim() || '校园驿站',
        code: code.trim(),
        note: note.trim() || '快递包裹',
        picked: false,
      },
      ...parcels,
    ]);
    setCode('');
    setNote('');
  };

  const togglePicked = (id: string) =>
    setParcels((prev) => prev.map((p) => (p.id === id ? { ...p, picked: !p.picked } : p)));

  const remove = (id: string) => setParcels((prev) => prev.filter((p) => p.id !== id));
  const clearPicked = () => setParcels((prev) => prev.filter((p) => !p.picked));

  const pendingCount = parcels.filter((p) => !p.picked).length;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">📬 校园驿站取件码备忘录</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            集中管理菜鸟驿站、丰巢与快递点取件码，去驿站时一屏大字展示不用来回翻短信
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 font-semibold">
            待取 {pendingCount} 件
          </span>
          <button
            onClick={clearPicked}
            className="px-3 py-1.5 rounded-lg text-xs border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300"
          >
            清理已取
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
        <div className="sm:col-span-4">
          <label className="text-xs text-zinc-500 block mb-1">驿站 / 快递柜地点</label>
          <input
            value={station}
            onChange={(e) => setStation(e.target.value)}
            className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="text-xs text-zinc-500 block mb-1">取件码</label>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addParcel()}
            placeholder="如 15-2-3012"
            className="w-full font-mono text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="text-xs text-zinc-500 block mb-1">物品备注</label>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addParcel()}
            placeholder="如 牛奶/书本"
            className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            onClick={addParcel}
            className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" /> 记下
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {parcels.map((p) => (
          <div
            key={p.id}
            className={`rounded-2xl border p-4 flex items-center justify-between gap-3 transition ${
              p.picked
                ? 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200/70 dark:border-zinc-800/60 opacity-60'
                : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800'
            }`}
          >
            <div className="space-y-1">
              <div className="text-xs text-zinc-500 inline-flex items-center gap-1">
                <Package className="w-3.5 h-3.5" /> {p.station} · {p.note}
              </div>
              <div className={`text-2xl font-mono font-black tracking-wide ${p.picked ? 'line-through text-zinc-400' : 'text-zinc-900 dark:text-zinc-100'}`}>
                {p.code}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => togglePicked(p.id)}
                className={`p-2 rounded-xl border ${
                  p.picked
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                    : 'bg-zinc-100 dark:bg-zinc-800 border-transparent text-zinc-600 dark:text-zinc-300 hover:bg-emerald-600 hover:text-white'
                }`}
                title={p.picked ? '标记未取' : '标记已取'}
              >
                <CheckCircle2 className="w-4 h-4" />
              </button>
              <button onClick={() => remove(p.id)} className="p-2 text-zinc-400 hover:text-rose-500">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
