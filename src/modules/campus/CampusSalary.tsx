import React, { useState } from 'react';

function calcAnnualTax(taxable: number): number {
  if (taxable <= 0) return 0;
  if (taxable <= 36000) return taxable * 0.03;
  if (taxable <= 144000) return taxable * 0.1 - 2520;
  if (taxable <= 300000) return taxable * 0.2 - 16920;
  if (taxable <= 420000) return taxable * 0.25 - 31920;
  if (taxable <= 660000) return taxable * 0.3 - 52920;
  if (taxable <= 960000) return taxable * 0.35 - 85920;
  return taxable * 0.45 - 181920;
}

export const CampusSalary: React.FC = () => {
  const [tab, setTab] = useState<'intern' | 'offer'>('intern');

  // Intern
  const [dailyRate, setDailyRate] = useState(250);
  const [days, setDays] = useState(21);
  const [subsidy, setSubsidy] = useState(1000); // housing/meal subsidy

  // Full-time offer
  const [monthlyGross, setMonthlyGross] = useState(15000);
  const [months, setMonths] = useState(14);
  const [socialPct, setSocialPct] = useState(10.5); // 养老8+医疗2+失业0.5
  const [fundPct, setFundPct] = useState(12); // 公积金比例
  const [deduction, setDeduction] = useState(1500); // 租房专项附加扣除

  // Intern labor tax estimation (pre-withholding)
  const internGross = dailyRate * days + subsidy;
  const internTax =
    internGross <= 800
      ? 0
      : internGross <= 4000
      ? (internGross - 800) * 0.2
      : internGross * 0.8 * 0.2;
  const internNet = internGross - internTax;

  // Full-time annual estimation
  const monthlySocial = monthlyGross * (socialPct / 100);
  const monthlyFund = monthlyGross * (fundPct / 100);
  const annualGross = monthlyGross * months;
  const annualTaxable = Math.max(0, annualGross - (monthlySocial + monthlyFund) * 12 - (5000 + deduction) * 12);
  const annualTax = calcAnnualTax(annualTaxable);
  const annualNetCash = annualGross - (monthlySocial + monthlyFund) * 12 - annualTax;
  const avgMonthlyNet = annualNetCash / 12;
  const annualDoubleFund = monthlyFund * 2 * 12; // 个人+公司双边公积金

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex gap-2">
        <button
          onClick={() => setTab('intern')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
            tab === 'intern' ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
          }`}
        >
          💼 日薪实习生估算
        </button>
        <button
          onClick={() => setTab('offer')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
            tab === 'offer' ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
          }`}
        >
          🎓 校招全职 Offer 税后计算
        </button>
      </div>

      {tab === 'intern' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
            <div>
              <label className="text-slate-400">实习日薪 (元/天)</label>
              <input type="number" value={dailyRate} onChange={(e) => setDailyRate(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
            </div>
            <div>
              <label className="text-slate-400">本月出勤天数</label>
              <input type="number" value={days} onChange={(e) => setDays(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
            </div>
            <div>
              <label className="text-slate-400">房补 / 餐补等补贴 (元/月)</label>
              <input type="number" value={subsidy} onChange={(e) => setSubsidy(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="p-4 rounded-2xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900">
              <div className="text-xs opacity-75">预估当月税后到手</div>
              <div className="text-3xl font-extrabold mt-1">¥ {internNet.toFixed(0)}</div>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span>税前总计</span><strong>¥ {internGross.toFixed(0)}</strong></div>
              <div className="flex justify-between"><span>劳务报酬预扣个税</span><strong className="text-rose-500">-¥ {internTax.toFixed(0)}</strong></div>
              <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-800">
                💡 提示：实习生一般按劳务报酬预扣 20% 税款，次年 3-6 月在「个人所得税 App」汇算清缴时，若全年收入未超 6 万元，预扣税款可全额申请退税！
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 grid grid-cols-2 gap-3.5 text-xs">
            <div>
              <label className="text-slate-400">税前月薪 (元)</label>
              <input type="number" step={500} value={monthlyGross} onChange={(e) => setMonthlyGross(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
            </div>
            <div>
              <label className="text-slate-400">年发月数 (如 14 薪)</label>
              <input type="number" value={months} onChange={(e) => setMonths(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
            </div>
            <div>
              <label className="text-slate-400">个人社保比例 (%)</label>
              <input type="number" step={0.5} value={socialPct} onChange={(e) => setSocialPct(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
            </div>
            <div>
              <label className="text-slate-400">公积金比例 (%)</label>
              <input type="number" step={1} value={fundPct} onChange={(e) => setFundPct(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
            </div>
            <div className="col-span-2">
              <label className="text-slate-400">专项附加扣除（如一线城市租房 1500/月）</label>
              <input type="number" step={100} value={deduction} onChange={(e) => setDeduction(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="p-4 rounded-2xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900">
              <div className="text-xs opacity-75">全年税后到手现金（月均 ¥{avgMonthlyNet.toFixed(0)}）</div>
              <div className="text-3xl font-extrabold mt-1">¥ {(annualNetCash / 10000).toFixed(2)} 万</div>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between"><span>税前年包总计</span><strong>¥ {(annualGross / 10000).toFixed(2)} 万</strong></div>
              <div className="flex justify-between"><span>全年预估个税</span><strong className="text-rose-500">-¥ {annualTax.toFixed(0)}</strong></div>
              <div className="flex justify-between"><span>全年双边公积金（个人+公司）</span><strong className="text-emerald-500">+¥ {annualDoubleFund.toFixed(0)}</strong></div>
              <div className="flex justify-between pt-2 border-t border-slate-800 text-sm">
                <span className="font-bold">真实综合收益（现金+公积金）</span>
                <strong className="text-blue-600 dark:text-blue-400">¥ {((annualNetCash + annualDoubleFund) / 10000).toFixed(2)} 万</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
