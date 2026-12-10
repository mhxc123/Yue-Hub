import React, { useState, useMemo } from 'react';

const Z_MAP: Record<string, number> = {
  '90': 1.645,
  '95': 1.96,
  '99': 2.576,
};

export const CampusSurveyCalc: React.FC = () => {
  const [population, setPopulation] = useState(20000);
  const [confidence, setConfidence] = useState<'90' | '95' | '99'>('95');
  const [margin, setMargin] = useState(5); // %
  const [validRate, setValidRate] = useState(85); // %

  const res = useMemo(() => {
    const z = Z_MAP[confidence];
    const p = 0.5;
    const e = margin / 100;
    const n0 = (z * z * p * (1 - p)) / (e * e);
    const n = population > 0 ? Math.ceil(n0 / (1 + (n0 - 1) / population)) : Math.ceil(n0);
    const sendCount = Math.ceil(n / (validRate / 100));
    return { n, sendCount };
  }, [population, confidence, margin, validRate]);

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">📊 问卷调研最小样本量计算器</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          市场调研大赛、社会实践与毕业论文必备：按统计学 Cochran 公式科学测算有效问卷份数
        </p>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-zinc-500 block mb-1">目标总体规模（如全校人数，0 表示无限总体）</label>
            <input
              type="number"
              min={0}
              value={population}
              onChange={(e) => setPopulation(Math.max(0, Number(e.target.value)))}
              className="w-full text-sm px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500 block mb-1">置信水平（学术论文通常选 95%）</label>
            <div className="flex gap-2">
              {(['90', '95', '99'] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setConfidence(c)}
                  className={`flex-1 py-2 rounded-xl text-xs font-medium border ${
                    confidence === c
                      ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                      : 'bg-zinc-50 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
                  }`}
                >
                  {c}%
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-zinc-500 block mb-1">允许抽样误差 (±{margin}%)</label>
            <input
              type="range"
              min={1}
              max={10}
              value={margin}
              onChange={(e) => setMargin(Number(e.target.value))}
              className="w-full accent-zinc-900 dark:accent-zinc-100 mt-1"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500 block mb-1">预计问卷有效回收率 ({validRate}%)</label>
            <input
              type="range"
              min={50}
              max={100}
              value={validRate}
              onChange={(e) => setValidRate(Number(e.target.value))}
              className="w-full accent-zinc-900 dark:accent-zinc-100 mt-1"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="p-4 rounded-xl bg-sky-50/70 dark:bg-sky-500/10 border border-sky-200/80 dark:border-sky-500/30 text-center">
            <div className="text-xs text-sky-800 dark:text-sky-300">理论最小有效样本量</div>
            <div className="text-3xl font-bold text-sky-700 dark:text-sky-300 tabular-nums mt-1">
              {res.n} 份
            </div>
          </div>
          <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/30 text-center">
            <div className="text-xs text-emerald-800 dark:text-emerald-300">建议实际发放份数（含无效冗余）</div>
            <div className="text-3xl font-bold text-emerald-700 dark:text-emerald-300 tabular-nums mt-1">
              {res.sendCount} 份
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
