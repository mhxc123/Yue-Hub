import React, { useEffect, useState } from 'react';
import { Droplets, Eye, Pause, Play, RotateCcw } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';
import { audioEngine } from '../../utils/audioEngine';

const todayKey = () => new Date().toISOString().slice(0, 10);

export const CampusHealth: React.FC = () => {
  const [goalMl, setGoalMl] = useState(2000);
  const [waterMap, setWaterMap] = useState<Record<string, number>>(() => loadStorage('campus_water', {}));
  const [eyeSec, setEyeSec] = useState(20 * 60);
  const [eyeRunning, setEyeRunning] = useState(false);

  const todayMl = waterMap[todayKey()] || 0;
  const pct = Math.min(100, Math.round((todayMl / Math.max(1, goalMl)) * 100));

  const addWater = (ml: number) => {
    const next = { ...waterMap, [todayKey()]: Math.max(0, todayMl + ml) };
    setWaterMap(next);
    saveStorage('campus_water', next);
    audioEngine.playSfx('pop');
  };

  useEffect(() => {
    if (!eyeRunning) return;
    const t = window.setInterval(() => {
      setEyeSec((prev) => {
        if (prev <= 1) {
          setEyeRunning(false);
          audioEngine.playSfx('win');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [eyeRunning]);

  const em = String(Math.floor(eyeSec / 60)).padStart(2, '0');
  const es = String(eyeSec % 60).padStart(2, '0');

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Water tracker */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base flex items-center gap-2">
            <Droplets className="w-5 h-5 text-sky-500" /> 今日饮水打卡
          </h3>
          <div className="text-xs text-slate-400 flex items-center gap-1">
            目标
            <input
              type="number"
              step={200}
              value={goalMl}
              onChange={(e) => setGoalMl(Number(e.target.value) || 2000)}
              className="w-16 px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-center font-bold outline-none"
            />
            ml
          </div>
        </div>

        <div className="text-center py-4 space-y-2">
          <div className="text-5xl font-black font-mono text-sky-500">{todayMl} <span className="text-lg">ml</span></div>
          <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
            <div className="h-full bg-sky-500 transition-all" style={{ width: `${pct}%` }} />
          </div>
          <div className="text-xs text-slate-400">已完成今日饮水目标的 {pct}%</div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[150, 250, 500].map((ml) => (
            <button
              key={ml}
              onClick={() => addWater(ml)}
              className="py-2.5 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 font-bold text-xs cursor-pointer hover:bg-sky-500/25"
            >
              +{ml} ml
            </button>
          ))}
        </div>
        <button onClick={() => addWater(-todayMl)} className="w-full py-2 rounded-xl bg-slate-800 text-xs text-slate-400 cursor-pointer">
          清零今日记录
        </button>
      </div>

      {/* 20-20-20 Eye Care */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-5 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-base flex items-center gap-2">
            <Eye className="w-5 h-5 text-emerald-500" /> 20-20-20 护眼 & 久坐提醒
          </h3>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            国际眼科推荐法则：每盯屏幕 <strong>20 分钟</strong>，眺望 <strong>20 英尺（约 6 米）</strong>外远处至少 <strong>20 秒</strong>，顺便起身活动肩颈！
          </p>
        </div>

        <div className="text-center py-4">
          <div className="text-5xl font-black font-mono">{em}:{es}</div>
          {eyeSec === 0 && (
            <div className="text-sm font-bold text-emerald-500 mt-2">
              👀 时间到！快抬头看窗外远处放松 20 秒，喝口水吧！
            </div>
          )}
        </div>

        <div className="flex justify-center gap-2">
          <button
            onClick={() => setEyeRunning((r) => !r)}
            className="px-6 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            {eyeRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {eyeRunning ? '暂停提醒' : '开启 20 分钟护眼倒计时'}
          </button>
          <button
            onClick={() => { setEyeRunning(false); setEyeSec(20 * 60); }}
            className="p-2.5 rounded-xl bg-slate-800 cursor-pointer"
            title="重置"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
