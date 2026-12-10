import React, { useState } from 'react';

export const CampusPartTime: React.FC = () => {
  const [pay, setPay] = useState(160);
  const [workHours, setWorkHours] = useState(4);
  const [commuteMins, setCommuteMins] = useState(60); // round-trip
  const [trafficCost, setTrafficCost] = useState(12);
  const [mealCost, setMealCost] = useState(15);

  const totalHours = workHours + commuteMins / 60;
  const netPay = pay - trafficCost - mealCost;
  const nominalHourly = workHours > 0 ? pay / workHours : 0;
  const realHourly = totalHours > 0 ? netPay / totalHours : 0;

  const verdict =
    realHourly >= 40
      ? { label: '🔥 高性价比优质兼职', color: 'text-emerald-600 dark:text-emerald-400' }
      : realHourly >= 24
      ? { label: '✅ 正常合理，可接', color: 'text-sky-600 dark:text-sky-400' }
      : { label: '⚠️ 扣除通勤与开销偏低，建议慎重', color: 'text-rose-600 dark:text-rose-400' };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">⏰ 大学生兼职真实时薪算器</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          算清往返通勤时间、车费和在外吃饭成本，一眼识别表面高薪、实则白忙活的兼职坑
        </p>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs text-zinc-500 block mb-1">单次到手报酬 (元)</label>
            <input
              type="number"
              value={pay}
              onChange={(e) => setPay(Math.max(0, Number(e.target.value)))}
              className="w-full text-sm px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500 block mb-1">实际工作时长 (小时)</label>
            <input
              type="number"
              step="0.5"
              value={workHours}
              onChange={(e) => setWorkHours(Math.max(0.5, Number(e.target.value)))}
              className="w-full text-sm px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500 block mb-1">往返总通勤时间 (分钟)</label>
            <input
              type="number"
              value={commuteMins}
              onChange={(e) => setCommuteMins(Math.max(0, Number(e.target.value)))}
              className="w-full text-sm px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500 block mb-1">往返交通费 (元)</label>
            <input
              type="number"
              value={trafficCost}
              onChange={(e) => setTrafficCost(Math.max(0, Number(e.target.value)))}
              className="w-full text-sm px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500 block mb-1">额外餐饮/杂费 (元)</label>
            <input
              type="number"
              value={mealCost}
              onChange={(e) => setMealCost(Math.max(0, Number(e.target.value)))}
              className="w-full text-sm px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-center">
            <div className="text-xs text-zinc-500">表面时薪</div>
            <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100 tabular-nums mt-0.5">
              ¥{nominalHourly.toFixed(1)} / h
            </div>
          </div>
          <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-center">
            <div className="text-xs text-zinc-500">真实净赚 (扣车餐费)</div>
            <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">
              ¥{netPay.toFixed(1)}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/30 text-center">
            <div className="text-xs text-amber-800 dark:text-amber-300">真实综合净时薪</div>
            <div className="text-2xl font-bold text-amber-700 dark:text-amber-300 tabular-nums mt-0.5">
              ¥{realHourly.toFixed(1)} / h
            </div>
          </div>
        </div>

        <div className={`text-sm font-bold text-center ${verdict.color}`}>{verdict.label}</div>
      </div>
    </div>
  );
};
