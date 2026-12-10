import React, { useEffect, useRef, useState } from 'react';
import { Flag, Pause, Play, RotateCcw } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

function fmtMs(ms: number): string {
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const cs = Math.floor((ms % 1000) / 10);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

export const ToolStopwatch: React.FC = () => {
  // Stopwatch
  const [swRunning, setSwRunning] = useState(false);
  const [swMs, setSwMs] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);
  const baseRef = useRef(0);
  const startRef = useRef(0);

  // Quick countdown
  const [cdSec, setCdSec] = useState(180);
  const [cdRunning, setCdRunning] = useState(false);

  useEffect(() => {
    if (!swRunning) return;
    startRef.current = performance.now();
    let raf = 0;
    const tick = () => {
      setSwMs(Math.round(baseRef.current + (performance.now() - startRef.current)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      baseRef.current += performance.now() - startRef.current;
    };
  }, [swRunning]);

  useEffect(() => {
    if (!cdRunning) return;
    const t = window.setInterval(() => {
      setCdSec((prev) => {
        if (prev <= 1) {
          setCdRunning(false);
          audioEngine.playSfx('win');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [cdRunning]);

  const resetSw = () => {
    setSwRunning(false);
    baseRef.current = 0;
    setSwMs(0);
    setLaps([]);
  };

  const cdM = String(Math.floor(cdSec / 60)).padStart(2, '0');
  const cdS = String(cdSec % 60).padStart(2, '0');

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Stopwatch */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-5">
        <h3 className="font-bold text-base">⏱️ 0.01 秒高精度计次秒表</h3>
        <div className="text-5xl font-black font-mono text-center py-6 rounded-2xl bg-slate-950 border border-slate-800">
          {fmtMs(swMs)}
        </div>
        <div className="flex justify-center gap-2">
          <button
            onClick={() => setSwRunning((r) => !r)}
            className="px-5 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            {swRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {swRunning ? '暂停' : '开始'}
          </button>
          <button
            onClick={() => swRunning && setLaps((p) => [swMs, ...p])}
            disabled={!swRunning}
            className="px-4 py-2.5 rounded-xl bg-slate-800 disabled:opacity-40 text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" /> 计次
          </button>
          <button onClick={resetSw} className="p-2.5 rounded-xl bg-slate-800 cursor-pointer" title="归零">
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {laps.length > 0 && (
          <div className="space-y-1.5 max-h-44 overflow-y-auto text-xs font-mono">
            {laps.map((l, i) => (
              <div key={i} className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
                <span className="text-slate-400">第 {laps.length - i} 圈</span>
                <span className="font-bold">{fmtMs(l)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Countdown */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-5">
        <h3 className="font-bold text-base">⏳ 快捷场景倒计时</h3>
        <div className="flex flex-wrap gap-1.5 text-xs">
          {[
            { label: '🍜 3分泡面', s: 180 },
            { label: '☕ 10分小憩', s: 600 },
            { label: '💤 20分午休', s: 1200 },
            { label: '📝 45分模考', s: 2700 },
          ].map((p) => (
            <button
              key={p.label}
              onClick={() => { setCdRunning(false); setCdSec(p.s); }}
              className="px-3 py-1.5 rounded-xl bg-slate-800 font-semibold cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="text-5xl font-black font-mono text-center py-6 rounded-2xl bg-slate-950 border border-slate-800">
          {cdM}:{cdS}
        </div>

        <div className="flex justify-center gap-2">
          <button
            onClick={() => setCdRunning((r) => !r)}
            disabled={cdSec === 0}
            className="px-6 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            {cdRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {cdRunning ? '暂停' : '开始倒计时'}
          </button>
          <button
            onClick={() => { setCdRunning(false); setCdSec(180); }}
            className="px-4 py-2.5 rounded-xl bg-slate-800 text-xs font-bold cursor-pointer"
          >
            重置
          </button>
        </div>
      </div>
    </div>
  );
};
