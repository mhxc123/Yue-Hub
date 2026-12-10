import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';
import { audioEngine } from '../../utils/audioEngine';

function playWoodfishTone() {
  try {
    const ctx = audioEngine.getContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.08);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  } catch {
    // ignore
  }
}

export const GameZenPop: React.FC = () => {
  const [merit, setMerit] = useState<number>(() => loadStorage('zen_merit', 0));
  const [label, setLabel] = useState('功德 +1');
  const [floats, setFloats] = useState<{ id: number; text: string }[]>([]);
  const [bubbles, setBubbles] = useState<boolean[]>(() => Array(30).fill(false));

  const knock = () => {
    const next = merit + 1;
    setMerit(next);
    saveStorage('zen_merit', next);
    playWoodfishTone();
    const id = Date.now() + Math.random();
    setFloats((prev) => [...prev.slice(-5), { id, text: label }]);
    setTimeout(() => {
      setFloats((prev) => prev.filter((f) => f.id !== id));
    }, 750);
  };

  const popBubble = (idx: number) => {
    if (bubbles[idx]) return;
    const next = [...bubbles];
    next[idx] = true;
    setBubbles(next);
    audioEngine.playSfx('pop');
  };

  const poppedCount = bubbles.filter(Boolean).length;

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Electronic Woodfish */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col items-center justify-between gap-5">
        <div className="w-full flex items-center justify-between">
          <h3 className="font-bold text-base">🪵 期末解压电子木鱼</h3>
          <span className="text-xs font-semibold text-amber-500">累计：{merit}</span>
        </div>

        <div className="flex flex-wrap gap-1.5 justify-center">
          {['功德 +1', '绩点 +0.1', '高数不挂', '烦恼 -1', '论文秒过'].map((t) => (
            <button
              key={t}
              onClick={() => setLabel(t)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                label === t ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="relative py-6">
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none">
            {floats.map((f) => (
              <span key={f.id} className="text-sm font-bold text-amber-500 animate-bounce">
                {f.text}
              </span>
            ))}
          </div>

          <button
            onClick={knock}
            className="w-36 h-36 rounded-full bg-amber-100 dark:bg-amber-900/40 border-4 border-amber-300 dark:border-amber-700 flex flex-col items-center justify-center text-6xl shadow-md active:scale-90 transition-transform cursor-pointer select-none"
          >
            🪵
          </button>
        </div>

        <p className="text-xs text-slate-400">点击木鱼静心解压，带真实合成木鱼音效</p>
      </div>

      {/* Infinite Bubble Wrap */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base">🫧 无限捏泡泡纸 ({poppedCount}/30)</h3>
          <button
            onClick={() => {
              setBubbles(Array(30).fill(false));
              audioEngine.playSfx('click');
            }}
            className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 换一张新的
          </button>
        </div>

        <div className="grid grid-cols-6 gap-2.5">
          {bubbles.map((popped, idx) => (
            <button
              key={idx}
              onClick={() => popBubble(idx)}
              className={`aspect-square rounded-full border-2 transition-all cursor-pointer ${
                popped
                  ? 'bg-zinc-200/50 dark:bg-zinc-800/40 border-dashed border-zinc-300 dark:border-zinc-700 scale-90'
                  : 'bg-sky-100 dark:bg-sky-500/20 border-sky-300 dark:border-sky-500/50 shadow-inner hover:scale-105 active:scale-75'
              }`}
              aria-label={`泡泡 ${idx + 1}`}
            />
          ))}
        </div>

        {poppedCount === 30 && (
          <div className="text-center text-xs font-semibold text-emerald-500">
            🎉 全部捏爆啦！点击右上角换一张新的继续解压
          </div>
        )}
      </div>
    </div>
  );
};
