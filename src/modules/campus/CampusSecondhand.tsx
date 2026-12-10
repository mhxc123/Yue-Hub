import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Copy, Check } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

interface IdleItem {
  id: string;
  name: string;
  condition: string;
  price: number;
  sold: boolean;
}

const DEFAULT_ITEMS: IdleItem[] = [
  { id: 'sh1', name: '高等数学第七版上下册（含笔记）', condition: '九成新', price: 25, sold: false },
  { id: 'sh2', name: '护眼充电折叠台灯', condition: '几乎全新', price: 35, sold: true },
];

export const CampusSecondhand: React.FC = () => {
  const [items, setItems] = useState<IdleItem[]>(() => loadStorage('campus_secondhand_v1', DEFAULT_ITEMS));
  const [name, setName] = useState('');
  const [condition, setCondition] = useState('九成新');
  const [price, setPrice] = useState(20);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    saveStorage('campus_secondhand_v1', items);
  }, [items]);

  const addItem = () => {
    if (!name.trim()) return;
    setItems([{ id: `sh-${Date.now()}`, name: name.trim(), condition, price, sold: false }, ...items]);
    setName('');
  };

  const toggleSold = (id: string) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, sold: !i.sold } : i)));

  const remove = (id: string) => setItems((prev) => prev.filter((i) => i.id !== id));

  const earned = items.filter((i) => i.sold).reduce((a, i) => a + i.price, 0);
  const unsold = items.filter((i) => !i.sold);

  const copyPost = async () => {
    const lines = unsold.map((i, idx) => `${idx + 1}. ${i.name}（${i.condition}）— ¥${i.price}`).join('\n');
    const txt = `【校园出闲置 / 校内自提】\n${lines || '（已全部出完）'}\n诚心可小刀，需要的同学直接私聊~`;
    await navigator.clipboard.writeText(txt);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">📦 宿舍闲置 / 二手教材出物清单</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            期末与毕业季回血神器：管理待出教材/小家电，统计已回血金额并一键生成校内表白墙/群聊出物文案
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold">
            已回血 ¥{earned}
          </span>
          <button
            onClick={copyPost}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? '已复制出物文案' : '生成出物文案'}
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
        <div className="sm:col-span-5">
          <label className="text-xs text-zinc-500 block mb-1">闲置物品名称</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例如：四六级真题全套 / 自行车"
            className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="text-xs text-zinc-500 block mb-1">成色</label>
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          >
            {['全新未拆', '几乎全新', '九成新', '八成新', '实用旧物'].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="text-xs text-zinc-500 block mb-1">出手价 (元)</label>
          <input
            type="number"
            min={0}
            value={price}
            onChange={(e) => setPrice(Math.max(0, Number(e.target.value)))}
            className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            onClick={addItem}
            className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" /> 上架
          </button>
        </div>
      </div>

      <div className="space-y-2.5">
        {items.map((it) => (
          <div
            key={it.id}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
          >
            <div>
              <div className={`font-bold text-sm ${it.sold ? 'line-through text-zinc-400' : 'text-zinc-900 dark:text-zinc-100'}`}>
                {it.name}
              </div>
              <div className="text-xs text-zinc-500 mt-0.5">
                {it.condition} · <strong className="text-amber-600 dark:text-amber-400">¥{it.price}</strong>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleSold(it.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                  it.sold
                    ? 'border-zinc-200 dark:border-zinc-700 text-zinc-500'
                    : 'bg-emerald-600 text-white border-emerald-600'
                }`}
              >
                {it.sold ? '已出（点此恢复）' : '标记已出'}
              </button>
              <button onClick={() => remove(it.id)} className="p-1 text-zinc-400 hover:text-rose-500">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
