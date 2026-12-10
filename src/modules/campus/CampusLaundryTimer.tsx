import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Bell } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

const MODES = [
  { label: '单脱水 (8 分钟)', mins: 8 },
  { label: '快洗 (15 分钟)', mins: 15 },
  { label: '标准洗 (38 分钟)', mins: 38 },
  { label: '强力大件 (52 分钟)', mins: 52 },
  { label: '抢课前预警 (5 分钟)', mins: 5 },
];

export const CampusLaundryTimer: React.FC = () => {
  const [selectedMins, setSelectedMins] = useState(38);
  const [leftSec, setLeftSec] = useState(38 * 60);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!running) return;
    if (leftSec <= 0) {
      setRunning(false);
      setDone(true);
      audioEngine.playSfx('win');
      return;
    }
    const id = window.setTimeout(() => setLeftSec((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [running, leftSec]);

  const pickMode = (mins: number) => {
    setSelectedMins(mins);
    setLeftSec(mins * 60);
    setRunning(false);
    setDone(false);
  };

  const mm = String(Math.floor(leftSec / 60)).padStart(2, '0');
  const ss = String(leftSec % 60).padStart(2, '0');
  const pct = Math.round(((selectedMins * 60 - leftSec) / (selectedMins * 60)) * 100);

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🧺 宿舍洗衣机 / 抢课提醒倒计时</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          宿舍公用洗衣机洗完自动响铃提醒及时去取衣服，再也不怕忘拿被下一位同学翻出来
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {MODES.map((m) => (
          <button
            key={m.label}
            onClick={() => pickMode(m.mins)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
              selectedMins === m.mins
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 text-center space-y-5">
        <div className="text-6xl sm:text-7xl font-mono font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">
          {mm}:{ss}
        </div>

        <div className="w-full h-2.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
          <div style={{ width: `${pct}%` }} className="h-full bg-sky-500 rounded-full transition-all" />
        </div>

        {done && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-sm font-bold text-emerald-800 dark:text-emerald-200 inline-flex items-center gap-2">
            <Bell className="w-4 h-4 text-emerald-600" /> 时间到！快去洗衣房拿衣服（或准备抢课）吧！
          </div>
        )}

        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => {
              setDone(false);
              setRunning((r) => !r);
            }}
            className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-semibold"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? '暂停' : '开始倒计时'}
          </button>
          <button
            onClick={() => pickMode(selectedMins)}
            className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-700 dark:text-zinc-200"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 重置
          </button>
        </div>
      </div>
    </div>
  );
};
