import React, { useState, useMemo } from 'react';
import { Plus, Trash2 } from 'lucide-react';

interface GradePart {
  id: string;
  name: string;
  weight: number; // %
  score: number; // 0..100
}

export const CampusFinalNeed: React.FC = () => {
  const [parts, setParts] = useState<GradePart[]>([
    { id: 'p1', name: '平时考勤与作业', weight: 20, score: 88 },
    { id: 'p2', name: '实验 / 期中测验', weight: 20, score: 80 },
  ]);

  const knownWeight = parts.reduce((a, p) => a + p.weight, 0);
  const finalWeight = Math.max(0, 100 - knownWeight);
  const earnedScore = parts.reduce((a, p) => a + (p.score * p.weight) / 100, 0);

  const addPart = () => {
    setParts([...parts, { id: `p-${Date.now()}`, name: '其他加分项', weight: 10, score: 85 }]);
  };

  const updatePart = (id: string, field: keyof GradePart, val: string | number) => {
    setParts((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: val } : p)));
  };

  const removePart = (id: string) => {
    setParts((prev) => prev.filter((p) => p.id !== id));
  };

  const targets = useMemo(() => {
    const goals = [
      { label: '60 分 · 及格不挂科', target: 60, color: 'text-emerald-600 dark:text-emerald-400' },
      { label: '75 分 · 稳妥中等', target: 75, color: 'text-sky-600 dark:text-sky-400' },
      { label: '85 分 · 优秀高绩点', target: 85, color: 'text-indigo-600 dark:text-indigo-400' },
      { label: '90 分 · 冲刺满绩 A', target: 90, color: 'text-amber-600 dark:text-amber-400' },
    ];
    return goals.map((g) => {
      if (finalWeight <= 0) {
        return { ...g, need: null, status: earnedScore >= g.target ? '已稳达标' : '占比已满' };
      }
      const need = ((g.target - earnedScore) / finalWeight) * 100;
      const status =
        need <= 0 ? '已稳过！' : need > 100 ? '理论上无法达到' : `期末需考 ${need.toFixed(1)} 分`;
      return { ...g, need, status };
    });
  }, [earnedScore, finalWeight]);

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">📈 期末卷面保底分数计算器</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          考前心里有底：录入平时分、实验分及权重占比，秒算期末卷面考多少分能及格 / 冲 85 / 冲 90 满绩
        </p>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
            已知平时/期中成绩项（期末考试自动占剩余 <strong className="text-zinc-900 dark:text-zinc-100">{finalWeight}%</strong>）
          </span>
          <button
            onClick={addPart}
            className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:underline"
          >
            <Plus className="w-3.5 h-3.5" /> 添加一项
          </button>
        </div>

        <div className="space-y-2.5">
          {parts.map((p) => (
            <div key={p.id} className="grid grid-cols-12 gap-2 items-center">
              <input
                value={p.name}
                onChange={(e) => updatePart(p.id, 'name', e.target.value)}
                className="col-span-5 text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
              />
              <div className="col-span-3 flex items-center gap-1">
                <span className="text-[11px] text-zinc-400 shrink-0">占比</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={p.weight}
                  onChange={(e) => updatePart(p.id, 'weight', Math.max(0, Number(e.target.value)))}
                  className="w-full text-xs px-2 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
                />
                <span className="text-[11px] text-zinc-400">%</span>
              </div>
              <div className="col-span-3 flex items-center gap-1">
                <span className="text-[11px] text-zinc-400 shrink-0">得分</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={p.score}
                  onChange={(e) => updatePart(p.id, 'score', Math.max(0, Math.min(100, Number(e.target.value))))}
                  className="w-full text-xs px-2 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
                />
              </div>
              <button
                onClick={() => removePart(p.id)}
                className="col-span-1 flex justify-center text-zinc-400 hover:text-rose-500"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span>
            当前已到手总评折算分：<strong className="text-base text-zinc-900 dark:text-zinc-100">{earnedScore.toFixed(1)}</strong> 分
          </span>
          <span className="text-zinc-500">
            期末卷面权重：{finalWeight}%（若总权重超 100% 请调小上方占比）
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {targets.map((t) => (
          <div
            key={t.label}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex items-center justify-between"
          >
            <div>
              <div className="text-xs text-zinc-500">{t.label}</div>
              <div className={`text-lg font-bold mt-0.5 ${t.color}`}>{t.status}</div>
            </div>
            {t.need !== null && t.need > 0 && t.need <= 100 && (
              <div className="text-xs px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-mono">
                {Math.ceil(t.need)}分+
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
