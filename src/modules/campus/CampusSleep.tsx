import React, { useState } from 'react';
import { Moon, Sun } from 'lucide-react';

function fmtHHMM(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export const CampusSleep: React.FC = () => {
  const [wakeTime, setWakeTime] = useState('07:30');
  const [fallAsleepMins, setFallAsleepMins] = useState(15);

  // If going to bed right now -> recommended wake times (4, 5, 6 cycles)
  const nowWakeTimes = [6, 5, 4, 3].map((cycles) => {
    const d = new Date(Date.now() + (fallAsleepMins + cycles * 90) * 60000);
    return { cycles, hours: (cycles * 1.5).toFixed(1), time: fmtHHMM(d) };
  });

  // If waking up at wakeTime -> recommended bedtimes
  const [wh, wm] = wakeTime.split(':').map(Number);
  const bedTimes = [6, 5, 4].map((cycles) => {
    const d = new Date();
    d.setHours(wh || 7, wm || 30, 0, 0);
    const bed = new Date(d.getTime() - (fallAsleepMins + cycles * 90) * 60000);
    return { cycles, hours: (cycles * 1.5).toFixed(1), time: fmtHHMM(bed) };
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div>
          <h3 className="font-bold text-base">🌙 90 分钟睡眠周期推算</h3>
          <p className="text-slate-400 mt-0.5">在浅睡周期结束点醒来，告别早八头晕乏力（默认入睡缓冲 {fallAsleepMins} 分钟）</p>
        </div>
        <label className="flex items-center gap-2">
          <span>入睡耗时：{fallAsleepMins} 分钟</span>
          <input type="range" min={5} max={30} step={5} value={fallAsleepMins} onChange={(e) => setFallAsleepMins(Number(e.target.value))} className="w-24 accent-zinc-900 dark:accent-zinc-100" />
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Wake at target -> When to sleep */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-sm flex items-center gap-1.5">
              <Sun className="w-4 h-4 text-amber-500" /> 明天定好几点起床？
            </h4>
            <input
              type="time"
              value={wakeTime}
              onChange={(e) => setWakeTime(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-sm font-bold outline-none"
            />
          </div>
          <p className="text-xs text-slate-400">建议在以下时间点上床准备入睡：</p>
          <div className="space-y-2.5">
            {bedTimes.map((b) => (
              <div key={b.cycles} className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xl font-extrabold font-mono">{b.time}</span>
                  <span className="text-xs text-slate-400 ml-2">睡满 {b.cycles} 周期（{b.hours} 小时）</span>
                </div>
                {b.cycles === 5 && (
                  <span className="text-[11px] px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-500 font-bold">最推荐</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Sleep now -> When to wake */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h4 className="font-bold text-sm flex items-center gap-1.5">
            <Moon className="w-4 h-4 text-indigo-500" /> 如果我现在立刻去睡...
          </h4>
          <p className="text-xs text-slate-400">建议将闹钟定在以下时间点：</p>
          <div className="grid grid-cols-2 gap-2.5">
            {nowWakeTimes.map((w) => (
              <div key={w.cycles} className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-center">
                <div className="text-xl font-extrabold font-mono">{w.time}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">{w.cycles} 周期 · {w.hours}h</div>
              </div>
            ))}
          </div>
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs">
            ☕ 午休小贴士：中午小睡建议控制在 <strong>20 分钟</strong> 左右，避免进入深睡期导致下午更困。
          </div>
        </div>
      </div>
    </div>
  );
};
