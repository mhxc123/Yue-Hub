import React, { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, CloudRain } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';
import { audioEngine } from '../../utils/audioEngine';
import { useApp } from '../../context/AppContext';

type Mode = 'focus' | 'short' | 'long';
const MODES: Record<Mode, { label: string; mins: number; color: string }> = {
  focus: { label: '专注学习', mins: 25, color: 'from-rose-500 to-orange-500' },
  short: { label: '短休息', mins: 5, color: 'from-emerald-500 to-teal-500' },
  long: { label: '长休息', mins: 15, color: 'from-sky-500 to-indigo-500' },
};

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export const CampusPomodoro: React.FC = () => {
  const { darkMode, setActiveModule, isAnyAmbientActive } = useApp();
  const [mode, setMode] = useState<Mode>('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [stats, setStats] = useState<Record<string, number>>(() => loadStorage('pomo_stats', {}));

  const switchMode = (m: Mode) => {
    setMode(m);
    setSecondsLeft(MODES[m].mins * 60);
    setRunning(false);
  };

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          audioEngine.playSfx('win');
          if (mode === 'focus') {
            setStats((old) => {
              const key = todayKey();
              const next = { ...old, [key]: (old[key] || 0) + MODES.focus.mins };
              saveStorage('pomo_stats', next);
              return next;
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running, mode]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const totalSec = MODES[mode].mins * 60;
  const pct = ((totalSec - secondsLeft) / totalSec) * 100;

  // Last 7 days bar chart data
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    return { label: `${d.getMonth() + 1}/${d.getDate()}`, mins: stats[key] || 0 };
  });
  const maxMins = Math.max(60, ...days.map((d) => d.mins));
  const todayMins = stats[todayKey()] || 0;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className={`p-8 rounded-3xl border text-center space-y-6 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex justify-center gap-2">
          {(['focus', 'short', 'long'] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => switchMode(m)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                mode === m ? `bg-gradient-to-r ${MODES[m].color} text-white` : 'bg-slate-800 text-slate-300'
              }`}
            >
              {MODES[m].label} ({MODES[m].mins}m)
            </button>
          ))}
        </div>

        {/* Circular / Progress Clock */}
        <div className="relative inline-flex items-center justify-center w-60 h-60 rounded-full bg-slate-950 border-4 border-slate-800 shadow-2xl">
          <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="5" />
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke={mode === 'focus' ? '#f43f5e' : '#10b981'}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 45}`}
              strokeDashoffset={`${2 * Math.PI * 45 * (1 - pct / 100)}`}
              className="transition-all duration-500"
            />
          </svg>
          <div>
            <div className="text-5xl font-extrabold font-mono tracking-tight text-white">
              {mins}:{secs}
            </div>
            <div className="text-xs text-slate-400 mt-1">{MODES[mode].label}</div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => {
              audioEngine.playSfx('click');
              setRunning((r) => !r);
            }}
            className={`px-7 py-3 rounded-2xl bg-gradient-to-r ${MODES[mode].color} text-white font-bold flex items-center gap-2 shadow-lg cursor-pointer`}
          >
            {running ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            {running ? '暂停专注' : '开始计时'}
          </button>
          <button
            onClick={() => switchMode(mode)}
            className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
            title="重置"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
          <button
            onClick={() => setActiveModule('tool-whitenoise')}
            className={`px-4 py-3 rounded-2xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              isAnyAmbientActive ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <CloudRain className="w-4 h-4" /> {isAnyAmbientActive ? '白噪音播放中' : '搭配白噪音'}
          </button>
        </div>
      </div>

      {/* 7-day Stats Chart */}
      <div className={`p-6 rounded-3xl border space-y-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm">📊 近 7 天专注时长统计</h3>
          <span className="text-xs text-rose-400 font-semibold">今日已专注：{todayMins} 分钟</span>
        </div>
        <div className="grid grid-cols-7 gap-3 items-end h-36 pt-4">
          {days.map((d) => (
            <div key={d.label} className="flex flex-col items-center gap-1.5 h-full justify-end">
              <div className="text-[11px] text-slate-400">{d.mins > 0 ? `${d.mins}m` : ''}</div>
              <div
                className="w-full max-w-[36px] rounded-t-xl bg-gradient-to-t from-rose-600 to-amber-400 transition-all"
                style={{ height: `${Math.max(8, (d.mins / maxMins) * 100)}%`, opacity: d.mins > 0 ? 1 : 0.2 }}
              />
              <div className="text-[11px] text-slate-400">{d.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
