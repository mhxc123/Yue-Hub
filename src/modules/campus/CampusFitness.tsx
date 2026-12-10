import React, { useState } from 'react';

type Gender = 'male' | 'female';

function scoreLinear(val: number, passVal: number, fullVal: number, lowerIsBetter = false): number {
  if (lowerIsBetter) {
    if (val <= fullVal) return 100;
    if (val <= passVal) return Math.round(60 + ((passVal - val) / (passVal - fullVal)) * 40);
    return Math.max(0, Math.round(60 - ((val - passVal) / (passVal * 0.25)) * 60));
  }
  if (val >= fullVal) return 100;
  if (val >= passVal) return Math.round(60 + ((val - passVal) / (fullVal - passVal)) * 40);
  return Math.max(0, Math.round((val / Math.max(1, passVal)) * 60));
}

function scoreBmi(bmi: number, gender: Gender): { score: number; label: string } {
  const low = gender === 'male' ? 17.9 : 17.2;
  const high = 23.9;
  const over = 27.9;
  if (bmi >= low && bmi <= high) return { score: 100, label: '正常' };
  if (bmi < low) return { score: 80, label: '偏瘦' };
  if (bmi <= over) return { score: 80, label: '超重' };
  return { score: 60, label: '肥胖' };
}

export const CampusFitness: React.FC = () => {
  const [gender, setGender] = useState<Gender>('male');
  const [heightCm, setHeightCm] = useState(175);
  const [weightKg, setWeightKg] = useState(66);
  const [lung, setLung] = useState(4200);
  const [run50, setRun50] = useState(7.5);
  const [sitReach, setSitReach] = useState(14.5);
  const [jumpCm, setJumpCm] = useState(235);
  const [strength, setStrength] = useState(12); // pull-ups (male) or sit-ups (female)
  const [runLongSec, setRunLongSec] = useState(235); // 1000m (male) or 800m (female)

  const switchGender = (g: Gender) => {
    setGender(g);
    if (g === 'male') {
      setHeightCm(175); setWeightKg(66); setLung(4200); setRun50(7.5);
      setSitReach(14.5); setJumpCm(235); setStrength(12); setRunLongSec(235);
    } else {
      setHeightCm(163); setWeightKg(52); setLung(2900); setRun50(8.6);
      setSitReach(17.5); setJumpCm(178); setStrength(42); setRunLongSec(225);
    }
  };

  const bmi = heightCm > 0 ? weightKg / ((heightCm / 100) ** 2) : 0;
  const bmiRes = scoreBmi(bmi, gender);

  const sLung = gender === 'male' ? scoreLinear(lung, 3100, 5040) : scoreLinear(lung, 2000, 3400);
  const s50 = gender === 'male' ? scoreLinear(run50, 9.1, 6.7, true) : scoreLinear(run50, 10.3, 7.5, true);
  const sReach = gender === 'male' ? scoreLinear(sitReach, 3.7, 24.9) : scoreLinear(sitReach, 6.0, 25.8);
  const sJump = gender === 'male' ? scoreLinear(jumpCm, 208, 273) : scoreLinear(jumpCm, 151, 207);
  const sStr = gender === 'male' ? scoreLinear(strength, 10, 19) : scoreLinear(strength, 26, 56);
  const sLong = gender === 'male' ? scoreLinear(runLongSec, 272, 197, true) : scoreLinear(runLongSec, 274, 198, true);

  const total = Number(
    (
      bmiRes.score * 0.15 +
      sLung * 0.15 +
      s50 * 0.2 +
      sReach * 0.1 +
      sJump * 0.1 +
      sStr * 0.1 +
      sLong * 0.2
    ).toFixed(1)
  );

  const grade =
    total >= 90 ? { text: '优秀', cls: 'text-emerald-500' } :
    total >= 80 ? { text: '良好', cls: 'text-blue-500' } :
    total >= 60 ? { text: '及格', cls: 'text-amber-500' } :
    { text: '不及格（需补测）', cls: 'text-rose-500' };

  const formatTime = (sec: number) => `${Math.floor(sec / 60)}分${String(sec % 60).padStart(2, '0')}秒`;

  const items = [
    { name: `BMI (${bmi.toFixed(1)} · ${bmiRes.label})`, weight: '15%', score: bmiRes.score },
    { name: '肺活量', weight: '15%', score: sLung },
    { name: '50 米短跑', weight: '20%', score: s50 },
    { name: '坐位体前屈', weight: '10%', score: sReach },
    { name: '立定跳远', weight: '10%', score: sJump },
    { name: gender === 'male' ? '引体向上' : '1分钟仰卧起坐', weight: '10%', score: sStr },
    { name: gender === 'male' ? '1000 米跑' : '800 米跑', weight: '20%', score: sLong },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-sm">
          <div className="text-xs opacity-75">大学体测综合得分</div>
          <div className="text-4xl font-extrabold mt-1">{total}</div>
        </div>
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800">
          <div className="text-xs text-slate-400">体测评定等级</div>
          <div className={`text-3xl font-extrabold mt-1 ${grade.cls}`}>{grade.text}</div>
        </div>
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
          <div className="text-xs text-slate-400">切换评分标准</div>
          <div className="flex gap-2 mt-2">
            <button
              onClick={() => switchGender('male')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                gender === 'male' ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
              }`}
            >
              👦 男生标准
            </button>
            <button
              onClick={() => switchGender('female')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                gender === 'female' ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
              }`}
            >
              👧 女生标准
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inputs */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 grid grid-cols-2 gap-3.5 text-xs">
          <div>
            <label className="text-slate-400">身高 (cm)</label>
            <input type="number" value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
          </div>
          <div>
            <label className="text-slate-400">体重 (kg)</label>
            <input type="number" value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
          </div>
          <div>
            <label className="text-slate-400">肺活量 (ml)</label>
            <input type="number" step={100} value={lung} onChange={(e) => setLung(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
          </div>
          <div>
            <label className="text-slate-400">50 米短跑 (秒)</label>
            <input type="number" step={0.1} value={run50} onChange={(e) => setRun50(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
          </div>
          <div>
            <label className="text-slate-400">坐位体前屈 (cm)</label>
            <input type="number" step={0.5} value={sitReach} onChange={(e) => setSitReach(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
          </div>
          <div>
            <label className="text-slate-400">立定跳远 (cm)</label>
            <input type="number" value={jumpCm} onChange={(e) => setJumpCm(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
          </div>
          <div>
            <label className="text-slate-400">{gender === 'male' ? '引体向上 (个)' : '仰卧起坐 (个/分)'}</label>
            <input type="number" value={strength} onChange={(e) => setStrength(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
          </div>
          <div>
            <label className="text-slate-400">{gender === 'male' ? '1000 米' : '800 米'} ({formatTime(runLongSec)})</label>
            <input type="number" value={runLongSec} onChange={(e) => setRunLongSec(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none" />
          </div>
        </div>

        {/* Breakdown */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-2.5">
          <h3 className="font-bold text-sm mb-2">📊 各单项得分明细（参考国家体测标准）</h3>
          {items.map((it) => (
            <div key={it.name} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span>{it.name} <span className="text-slate-400">({it.weight})</span></span>
                <span className="font-bold">{it.score} 分</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full ${it.score >= 85 ? 'bg-emerald-500' : it.score >= 60 ? 'bg-blue-500' : 'bg-rose-500'}`}
                  style={{ width: `${it.score}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
