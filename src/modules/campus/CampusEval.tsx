import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

interface BonusItem {
  id: string;
  title: string;
  points: number;
}

export const CampusEval: React.FC = () => {
  const [studyScore, setStudyScore] = useState(88.5);
  const [studyWeight, setStudyWeight] = useState(70);
  const [moralScore, setMoralScore] = useState(92);
  const [moralWeight, setMoralWeight] = useState(15);
  const [extraWeight, setExtraWeight] = useState(15);

  const [bonuses, setBonuses] = useState<BonusItem[]>([
    { id: '1', title: '英语六级 (CET-6) 通过加分', points: 3 },
    { id: '2', title: '省级学科竞赛二等奖', points: 8 },
    { id: '3', title: '志愿服务满 30 小时', points: 2.5 },
  ]);

  const totalBonus = bonuses.reduce((s, b) => s + (Number(b.points) || 0), 0);
  const extraScore = Math.min(100, 60 + totalBonus * 2); // Normalized extra score or direct add
  const weightSum = studyWeight + moralWeight + extraWeight || 100;

  const finalEval =
    (studyScore * studyWeight + moralScore * moralWeight + extraScore * extraWeight) / weightSum;

  const directAddEval = (studyScore * studyWeight) / 100 + (moralScore * moralWeight) / 100 + totalBonus;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-sm">
          <div className="text-xs opacity-75">直加模式综测总分（常见高校）</div>
          <div className="text-4xl font-extrabold mt-1">{directAddEval.toFixed(2)}</div>
        </div>
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800">
          <div className="text-xs text-slate-400">百分制加权综测分</div>
          <div className="text-3xl font-extrabold text-blue-500 mt-1">{finalEval.toFixed(2)}</div>
        </div>
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800">
          <div className="text-xs text-slate-400">素质拓展/竞赛累计加分</div>
          <div className="text-3xl font-extrabold text-emerald-500 mt-1">+{totalBonus.toFixed(1)}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weights & Base Scores */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
          <h3 className="font-bold text-sm">⚖️ 基础成绩与权重配置</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400">学业加权平均分</label>
              <input type="number" step={0.1} value={studyScore} onChange={(e) => setStudyScore(parseFloat(e.target.value) || 0)} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
            </div>
            <div>
              <label className="text-slate-400">学业占比 (%)</label>
              <input type="number" value={studyWeight} onChange={(e) => setStudyWeight(parseFloat(e.target.value) || 0)} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
            </div>
            <div>
              <label className="text-slate-400">德育 / 班评得分</label>
              <input type="number" step={0.1} value={moralScore} onChange={(e) => setMoralScore(parseFloat(e.target.value) || 0)} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
            </div>
            <div>
              <label className="text-slate-400">德育占比 (%)</label>
              <input type="number" value={moralWeight} onChange={(e) => setMoralWeight(parseFloat(e.target.value) || 0)} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
            </div>
          </div>
          <div>
            <label className="text-slate-400">素拓/竞赛占比（百分制模式用 %）</label>
            <input type="number" value={extraWeight} onChange={(e) => setExtraWeight(parseFloat(e.target.value) || 0)} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
          </div>
        </div>

        {/* Bonus List */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm">🏆 竞赛 / 科研 / 志愿加分明细</h3>
            <button
              onClick={() => setBonuses([...bonuses, { id: String(Date.now()), title: '新加分项', points: 2 }])}
              className="px-3 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> 加一项
            </button>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {bonuses.map((b) => (
              <div key={b.id} className="flex items-center gap-2">
                <input
                  value={b.title}
                  onChange={(e) => setBonuses(bonuses.map((x) => (x.id === b.id ? { ...x, title: e.target.value } : x)))}
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs outline-none"
                />
                <input
                  type="number"
                  step={0.5}
                  value={b.points}
                  onChange={(e) => setBonuses(bonuses.map((x) => (x.id === b.id ? { ...x, points: parseFloat(e.target.value) || 0 } : x)))}
                  className="w-20 px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-emerald-500 outline-none"
                />
                <button onClick={() => setBonuses(bonuses.filter((x) => x.id !== b.id))} className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
