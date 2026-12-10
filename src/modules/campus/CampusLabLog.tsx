import React, { useState, useMemo } from 'react';
import { Copy, Check } from 'lucide-react';

export const CampusLabLog: React.FC = () => {
  const [raw, setRaw] = useState('9.78, 9.81, 9.79, 9.83, 9.80, 9.82');
  const [trueVal, setTrueVal] = useState('9.80');
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    const nums = raw
      .split(/[\s,，;；]+/)
      .map((s) => parseFloat(s))
      .filter((n) => !isNaN(n));
    const n = nums.length;
    if (n === 0) return null;
    const mean = nums.reduce((a, b) => a + b, 0) / n;
    const variance = n > 1 ? nums.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1) : 0;
    const std = Math.sqrt(variance);
    const ua = n > 1 ? std / Math.sqrt(n) : 0;
    const tv = parseFloat(trueVal);
    const relErr = !isNaN(tv) && tv !== 0 ? (Math.abs(mean - tv) / Math.abs(tv)) * 100 : null;
    return { n, mean, std, ua, min: Math.min(...nums), max: Math.max(...nums), relErr };
  }, [raw, trueVal]);

  const reportText = stats
    ? `本次实验共进行 n = ${stats.n} 次重复测量，测得样本平均值 x̄ = ${stats.mean.toFixed(4)}，样本标准差 s = ${stats.std.toFixed(4)}，A 类不确定度 u_A = ${stats.ua.toFixed(4)}，最终测量结果表示为 ${stats.mean.toFixed(4)} ± ${stats.ua.toFixed(4)}${
        stats.relErr !== null ? `，与理论真值 ${trueVal} 的相对误差为 ${stats.relErr.toFixed(2)}%` : ''
      }。`
    : '';

  const copyReport = async () => {
    if (!reportText) return;
    await navigator.clipboard.writeText(reportText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🔬 大学实验数据与不确定度计算</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          大物 / 化学 / 工科实验报告必备：粘贴多次测量值，一键算出均值、标准差、A 类不确定度与相对误差
        </p>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-zinc-500 block mb-1">多次测量数据（空格、逗号或换行分隔）</label>
            <textarea
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              rows={3}
              className="w-full font-mono text-xs p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-500 block mb-1">理论标准值（可选，算相对误差）</label>
            <input
              value={trueVal}
              onChange={(e) => setTrueVal(e.target.value)}
              placeholder="如：9.80"
              className="w-full font-mono text-sm px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
            />
          </div>
        </div>

        {stats && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-center">
                <div className="text-xs text-zinc-500">平均值 (x̄)</div>
                <div className="text-lg font-bold font-mono text-zinc-900 dark:text-zinc-100 mt-0.5">
                  {stats.mean.toFixed(4)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-center">
                <div className="text-xs text-zinc-500">标准差 (s)</div>
                <div className="text-lg font-bold font-mono text-sky-600 dark:text-sky-400 mt-0.5">
                  {stats.std.toFixed(4)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-center">
                <div className="text-xs text-zinc-500">A类不确定度</div>
                <div className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                  ±{stats.ua.toFixed(4)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-center">
                <div className="text-xs text-zinc-500">相对误差</div>
                <div className="text-lg font-bold font-mono text-amber-600 dark:text-amber-400 mt-0.5">
                  {stats.relErr !== null ? `${stats.relErr.toFixed(2)}%` : '--'}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">可直接粘贴进实验报告的结果表述</span>
                <button
                  onClick={copyReport}
                  className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:underline"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? '已复制' : '复制段落'}
                </button>
              </div>
              <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">{reportText}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
