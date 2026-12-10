import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';

interface Phase {
  label: string;
  seconds: number;
  scale: string;
}

const MODES: Record<string, { name: string; desc: string; phases: Phase[] }> = {
  '478': {
    name: '4-7-8 助眠减压呼吸',
    desc: '哈佛医学推荐：吸气 4 秒 → 屏息 7 秒 → 缓慢呼气 8 秒，快速平复考前焦虑或助眠',
    phases: [
      { label: '深吸气', seconds: 4, scale: 'scale-115 bg-sky-100 border-sky-400 dark:bg-sky-500/20' },
      { label: '轻屏息', seconds: 7, scale: 'scale-115 bg-indigo-100 border-indigo-400 dark:bg-indigo-500/20' },
      { label: '慢呼气', seconds: 8, scale: 'scale-90 bg-emerald-100 border-emerald-400 dark:bg-emerald-500/20' },
    ],
  },
  box: {
    name: '4-4-4-4 方块专注呼吸',
    desc: '演讲答辩前定神专用：吸气 4 秒 → 屏息 4 秒 → 呼气 4 秒 → 屏息 4 秒',
    phases: [
      { label: '吸气', seconds: 4, scale: 'scale-115 bg-sky-100 border-sky-400 dark:bg-sky-500/20' },
      { label: '屏息', seconds: 4, scale: 'scale-115 bg-indigo-100 border-indigo-400 dark:bg-indigo-500/20' },
      { label: '呼气', seconds: 4, scale: 'scale-90 bg-emerald-100 border-emerald-400 dark:bg-emerald-500/20' },
      { label: '放松屏息', seconds: 4, scale: 'scale-90 bg-zinc-100 border-zinc-400 dark:bg-zinc-800' },
    ],
  },
};

export const CampusBreathe: React.FC = () => {
  const [modeKey, setModeKey] = useState<'478' | 'box'>('478');
  const mode = MODES[modeKey];
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secLeft, setSecLeft] = useState(mode.phases[0].seconds);
  const [cycles, setCycles] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => {
      if (secLeft > 1) {
        setSecLeft((s) => s - 1);
      } else {
        const nextIdx = (phaseIdx + 1) % mode.phases.length;
        if (nextIdx === 0) setCycles((c) => c + 1);
        setPhaseIdx(nextIdx);
        setSecLeft(mode.phases[nextIdx].seconds);
      }
    }, 1000);
    return () => window.clearTimeout(id);
  }, [running, secLeft, phaseIdx, mode]);

  const switchMode = (k: '478' | 'box') => {
    setModeKey(k);
    setRunning(false);
    setPhaseIdx(0);
    setSecLeft(MODES[k].phases[0].seconds);
    setCycles(0);
  };

  const cur = mode.phases[phaseIdx];

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🫧 考前 / 睡前 4-7-8 呼吸引导</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{mode.desc}</p>
      </div>

      <div className="flex gap-2">
        {(['478', 'box'] as const).map((k) => (
          <button
            key={k}
            onClick={() => switchMode(k)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border ${
              modeKey === k
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
            }`}
          >
            {MODES[k].name}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-10 flex flex-col items-center gap-8">
        <div
          className={`w-48 h-48 rounded-full border-4 flex flex-col items-center justify-center transition-all duration-1000 ${
            running ? cur.scale : 'scale-100 bg-zinc-50 border-zinc-200 dark:bg-zinc-950 dark:border-zinc-700'
          }`}
        >
          <div className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            {running ? cur.label : '准备就绪'}
          </div>
          <div className="text-4xl font-mono font-black text-zinc-900 dark:text-zinc-100 mt-1 tabular-nums">
            {secLeft}s
          </div>
        </div>

        <div className="text-xs text-zinc-500">已完成呼吸循环：{cycles} 轮（建议每次练习 4~6 轮）</div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-semibold"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? '暂停引导' : '开始呼吸引导'}
          </button>
          <button
            onClick={() => switchMode(modeKey)}
            className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-700 dark:text-zinc-200"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 重置
          </button>
        </div>
      </div>
    </div>
  );
};
