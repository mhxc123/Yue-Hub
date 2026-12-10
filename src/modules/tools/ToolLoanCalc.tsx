import React, { useState, useMemo } from 'react';

function calcIrrMonthly(principal: number, payment: number, months: number): number {
  if (principal <= 0 || payment <= 0 || months <= 0) return 0;
  if (payment * months <= principal) return 0;
  let low = 0;
  let high = 1;
  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    let pv = 0;
    for (let m = 1; m <= months; m++) {
      pv += payment / Math.pow(1 + mid, m);
    }
    if (pv > principal) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

export const ToolLoanCalc: React.FC = () => {
  const [tab, setTab] = useState<'installment' | 'mortgage'>('installment');

  // Installment (IRR anti-trap)
  const [price, setPrice] = useState(6000);
  const [months, setMonths] = useState(12);
  const [monthlyFeeRate, setMonthlyFeeRate] = useState(0.6); // %

  // Mortgage
  const [loanWan, setLoanWan] = useState(100);
  const [years, setYears] = useState(30);
  const [annualRate, setAnnualRate] = useState(3.2);

  const instResult = useMemo(() => {
    const monthlyPrincipal = price / months;
    const monthlyFee = price * (monthlyFeeRate / 100);
    const payment = monthlyPrincipal + monthlyFee;
    const totalPay = payment * months;
    const totalInterest = totalPay - price;
    const irrM = calcIrrMonthly(price, payment, months);
    const realApr = irrM * 12 * 100;
    const nominalSimple = monthlyFeeRate * 12;
    return { payment, totalPay, totalInterest, realApr, nominalSimple };
  }, [price, months, monthlyFeeRate]);

  const mortResult = useMemo(() => {
    const P = loanWan * 10000;
    const n = years * 12;
    const r = annualRate / 100 / 12;
    // Equal payment (等额本息)
    const eqPay = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const eqTotal = eqPay * n;
    const eqInt = eqTotal - P;

    // Equal principal (等额本金)
    const firstPay = P / n + P * r;
    const monthlyDrop = (P / n) * r;
    const epInt = ((n + 1) * P * r) / 2;
    const epTotal = P + epInt;

    return { eqPay, eqTotal, eqInt, firstPay, monthlyDrop, epTotal, epInt };
  }, [loanWan, years, annualRate]);

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🏦 分期真实年化 & 房贷计算器</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            防消费分期套路：精准反推真实 IRR 年化利率；附等额本息 vs 等额本金房贷对比
          </p>
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => setTab('installment')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
              tab === 'installment'
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-white text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
            }`}
          >
            分期真实利率 (IRR)
          </button>
          <button
            onClick={() => setTab('mortgage')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
              tab === 'mortgage'
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-white text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
            }`}
          >
            房贷双算法对比
          </button>
        </div>
      </div>

      {tab === 'installment' ? (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-zinc-500 block mb-1">分期总金额 (元)</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(Math.max(1, Number(e.target.value)))}
                className="w-full text-sm px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500 block mb-1">分期期数 (月)</label>
              <input
                type="number"
                value={months}
                onChange={(e) => setMonths(Math.max(1, Number(e.target.value)))}
                className="w-full text-sm px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500 block mb-1">宣传每期手续费率 (%)</label>
              <input
                type="number"
                step="0.05"
                value={monthlyFeeRate}
                onChange={(e) => setMonthlyFeeRate(Math.max(0, Number(e.target.value)))}
                className="w-full text-sm px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30">
              <div className="text-xs text-rose-700 dark:text-rose-300">真实年化 (IRR)</div>
              <div className="text-xl font-bold text-rose-700 dark:text-rose-300 tabular-nums mt-0.5">
                {instResult.realApr.toFixed(2)}%
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <div className="text-xs text-zinc-500">表面名义年率</div>
              <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100 tabular-nums mt-0.5">
                {instResult.nominalSimple.toFixed(2)}%
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <div className="text-xs text-zinc-500">每月需还款</div>
              <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100 tabular-nums mt-0.5">
                ¥{instResult.payment.toFixed(1)}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <div className="text-xs text-zinc-500">多付总利息</div>
              <div className="text-xl font-bold text-amber-600 dark:text-amber-400 tabular-nums mt-0.5">
                ¥{instResult.totalInterest.toFixed(1)}
              </div>
            </div>
          </div>

          <p className="text-xs text-zinc-500 leading-relaxed">
            💡 提示：因为本金每月都在减少，但很多消费分期仍按<strong>初始全额本金</strong>收手续费，导致真实年化利率（IRR）往往接近表面费率的 <strong>1.8~1.9 倍</strong>。
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-zinc-500 block mb-1">贷款总额 (万元)</label>
              <input
                type="number"
                value={loanWan}
                onChange={(e) => setLoanWan(Math.max(1, Number(e.target.value)))}
                className="w-full text-sm px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500 block mb-1">贷款年限 (年)</label>
              <input
                type="number"
                value={years}
                onChange={(e) => setYears(Math.max(1, Number(e.target.value)))}
                className="w-full text-sm px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500 block mb-1">贷款年利率 (%)</label>
              <input
                type="number"
                step="0.05"
                value={annualRate}
                onChange={(e) => setAnnualRate(Math.max(0, Number(e.target.value)))}
                className="w-full text-sm px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1.5">
              <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">等额本息（每月固定）</div>
              <div className="text-2xl font-bold text-sky-600 dark:text-sky-400 tabular-nums">
                ¥{mortResult.eqPay.toFixed(0)} / 月
              </div>
              <div className="text-xs text-zinc-500">
                总利息：{(mortResult.eqInt / 10000).toFixed(2)} 万元 · 还款总额：{(mortResult.eqTotal / 10000).toFixed(2)} 万元
              </div>
            </div>
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1.5">
              <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">等额本金（首月最高，逐月递减）</div>
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                首月 ¥{mortResult.firstPay.toFixed(0)}
              </div>
              <div className="text-xs text-zinc-500">
                每月递减 ¥{mortResult.monthlyDrop.toFixed(1)} · 总利息：{(mortResult.epInt / 10000).toFixed(2)} 万元（省{' '}
                {((mortResult.eqInt - mortResult.epInt) / 10000).toFixed(2)} 万）
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
