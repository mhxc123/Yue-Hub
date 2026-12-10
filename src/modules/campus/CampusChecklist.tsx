import React, { useState } from 'react';
import { CheckSquare, Plus, RotateCcw, Square, Trash2 } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

interface CheckItem {
  id: string;
  text: string;
  done: boolean;
}

const PRESETS: Record<string, { label: string; items: string[] }> = {
  backToSchool: {
    label: '🎒 开学返校必备',
    items: ['身份证 / 学生证 / 校园卡', '笔记本电脑 + 充电器 + 鼠标', '手机充电器 & 充电宝', '床上三件套 / 枕头', '洗漱用品（牙刷、毛巾、洗面奶）', '雨伞 / 保温杯', '常用感冒药 & 创可贴', '宿舍钥匙 & 银行卡'],
  },
  exam: {
    label: '📝 四六级 / 期末考场',
    items: ['身份证原件', '纸质准考证（多打一份备用）', '2B 涂卡铅笔 + 橡皮', '两支以上 0.5mm 黑色签字笔', '调频听力耳机 + 备用电池', '透明文具袋', '无标签矿泉水'],
  },
  travel: {
    label: '🚄 周末短途旅行',
    items: ['身份证 & 学生证（景点半价！）', '换洗衣物 & 舒适运动鞋', '充电宝 & 数据线', '防晒霜 / 晴雨伞', '一次性洗脸巾 & 便携洗漱包', '少量现金 & 肠胃药'],
  },
  intern: {
    label: '💼 实习 / 面试入职',
    items: ['纸质简历（3 份以上）', '身份证 & 学生证复印件', '一寸/两寸免冠证件照', '三方协议 / 实习证明盖章件', '个人作品集 / 项目 Demo 准备', '得体正装或商务休闲装'],
  },
};

export const CampusChecklist: React.FC = () => {
  const [presetKey, setPresetKey] = useState<string>('backToSchool');
  const [lists, setLists] = useState<Record<string, CheckItem[]>>(() =>
    loadStorage(
      'campus_checklists',
      Object.fromEntries(
        Object.entries(PRESETS).map(([k, v]) => [
          k,
          v.items.map((text, idx) => ({ id: `${k}-${idx}`, text, done: false })),
        ])
      )
    )
  );
  const [newItem, setNewItem] = useState('');

  const curList = lists[presetKey] || [];
  const doneCount = curList.filter((i) => i.done).length;
  const pct = curList.length ? Math.round((doneCount / curList.length) * 100) : 0;

  const saveLists = (next: Record<string, CheckItem[]>) => {
    setLists(next);
    saveStorage('campus_checklists', next);
  };

  const toggle = (id: string) => {
    saveLists({
      ...lists,
      [presetKey]: curList.map((i) => (i.id === id ? { ...i, done: !i.done } : i)),
    });
  };

  const add = () => {
    if (!newItem.trim()) return;
    saveLists({
      ...lists,
      [presetKey]: [...curList, { id: String(Date.now()), text: newItem.trim(), done: false }],
    });
    setNewItem('');
  };

  const remove = (id: string) => {
    saveLists({
      ...lists,
      [presetKey]: curList.filter((i) => i.id !== id),
    });
  };

  const resetCurrent = () => {
    saveLists({
      ...lists,
      [presetKey]: curList.map((i) => ({ ...i, done: false })),
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap gap-2">
        {Object.entries(PRESETS).map(([k, v]) => (
          <button
            key={k}
            onClick={() => setPresetKey(k)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              presetKey === k ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base">{PRESETS[presetKey].label}</h3>
            <p className="text-xs text-slate-400">已准备 {doneCount} / {curList.length} 项（{pct}%）</p>
          </div>
          <button onClick={resetCurrent} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer">
            <RotateCcw className="w-3.5 h-3.5" /> 全部取消勾选
          </button>
        </div>
        <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
          <div className="h-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="flex gap-2">
        <input
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="自定义添加一项物品..."
          className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm outline-none"
        />
        <button
          onClick={add}
          className="px-5 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-semibold flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> 添加
        </button>
      </div>

      <div className="space-y-2">
        {curList.map((item) => (
          <div
            key={item.id}
            className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3"
          >
            <button onClick={() => toggle(item.id)} className="flex items-center gap-3 text-left flex-1 cursor-pointer">
              {item.done ? (
                <CheckSquare className="w-5 h-5 text-emerald-500 shrink-0" />
              ) : (
                <Square className="w-5 h-5 text-slate-400 shrink-0" />
              )}
              <span className={`text-sm ${item.done ? 'line-through text-slate-400' : 'font-medium'}`}>{item.text}</span>
            </button>
            <button onClick={() => remove(item.id)} className="text-slate-400 hover:text-rose-500 cursor-pointer">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
