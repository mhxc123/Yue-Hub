import React, { useState } from 'react';

export const CampusKaoyanScore: React.FC = () => {
  const [fullFirst, setFullFirst] = useState<500 | 300>(500);
  const [firstScore, setFirstScore] = useState(375);
  const [retestScore, setRetestScore] = useState(86);
  const [firstWeight, setFirstWeight] = useState(70); // %
  const [rivalFirst, setRivalFirst] = useState(390);

  const retestWeight = 100 - firstWeight;
  const firstNorm = (firstScore / fullFirst) * 100;
  const finalTotal = (firstNorm * firstWeight + retestScore * retestWeight) / 100;

  // How many retest points needed to tie a rival with higher first score
  const rivalNorm = (rivalFirst / fullFirst) * 100;
  const diffNorm = rivalNorm - firstNorm;
  const needLeadRetest = retestWeight > 0 ? (diffNorm * firstWeight) / retestWeight : 0;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🎓 考研初复试总分折算器</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          支持 500 分制 / 300 分制管综与自定义初复试占比，一键测算综合排名分及复试逆袭所需领先分差
        </p>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-zinc-500">初试满分制：</span>
          {([500, 300] as const).map((m) => (
            <button
              key={m}
              onClick={() => {
                setFullFirst(m);
                setFirstScore(m === 500 ? 375 : 225);
                setRivalFirst(m === 500 ? 390 : 235);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-medium border ${
                fullFirst === m
                  ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'bg-zinc-50 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
              }`}
            >
              {m} 分制
            </button>
          ))}
          <span className="text-xs text-zinc-500 ml-2">常见初试占比：</span>
          {[70, 60, 50].map((w) => (
            <button
              key={w}
              onClick={() => setFirstWeight(w)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                firstWeight === w
                  ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'bg-zinc-50 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
              }`}
            >
              {w}:{100 - w}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs text-zinc-500 block mb-1">你的初试成绩 (满分 {fullFirst})</label>
            <input
              type="number"
              value={firstScore}
              onChange={(e) => setFirstScore(Number(e.target.value))}
              className="w-full text-sm px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500 block mb-1">预估复试成绩 (百分制)</label>
            <input
              type="number"
              value={retestScore}
              onChange={(e) => setRetestScore(Number(e.target.value))}
              className="w-full text-sm px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500 block mb-1">初试权重 ({firstWeight}% / 复试 {retestWeight}%)</label>
            <input
              type="range"
              min={30}
              max={80}
              value={firstWeight}
              onChange={(e) => setFirstWeight(Number(e.target.value))}
              className="w-full mt-2 accent-zinc-900 dark:accent-zinc-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/30">
            <div className="text-xs text-emerald-800 dark:text-emerald-300">折算后总成绩（百分制）</div>
            <div className="text-3xl font-bold text-emerald-700 dark:text-emerald-300 tabular-nums mt-1">
              {finalTotal.toFixed(2)} 分
            </div>
            <div className="text-[11px] text-zinc-500 mt-1">
              初试折算 {firstNorm.toFixed(2)} × {firstWeight}% + 复试 {retestScore} × {retestWeight}%
            </div>
          </div>

          <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-500">对手初试分（测复试逆袭）</span>
              <input
                type="number"
                value={rivalFirst}
                onChange={(e) => setRivalFirst(Number(e.target.value))}
                className="w-20 text-center font-bold px-2 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700"
              />
            </div>
            <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              {needLeadRetest > 0
                ? `复试需比对手高 ${needLeadRetest.toFixed(2)} 分即可追平`
                : needLeadRetest < 0
                ? `你已领先对手，复试可容错 ${Math.abs(needLeadRetest).toFixed(2)} 分`
                : '两人初试同分，复试直接定胜负！'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
