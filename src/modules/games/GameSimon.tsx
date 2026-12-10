import React, { useState } from 'react';
import { Play, Trophy } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import { loadStorage, saveStorage } from '../../utils/storage';

const PADS = [
  { id: 0, color: 'bg-emerald-500', active: 'bg-emerald-300 scale-95 ring-4 ring-emerald-300', freq: 329.63, label: '绿' },
  { id: 1, color: 'bg-rose-500', active: 'bg-rose-300 scale-95 ring-4 ring-rose-300', freq: 440.0, label: '红' },
  { id: 2, color: 'bg-amber-400', active: 'bg-amber-200 scale-95 ring-4 ring-amber-200', freq: 554.37, label: '黄' },
  { id: 3, color: 'bg-blue-500', active: 'bg-blue-300 scale-95 ring-4 ring-blue-300', freq: 659.25, label: '蓝' },
];

function playTone(freq: number) {
  try {
    const ctx = audioEngine.getContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.22, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch {
    // ignore
  }
}

export const GameSimon: React.FC = () => {
  const [seq, setSeq] = useState<number[]>([]);
  const [userIdx, setUserIdx] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const [phase, setPhase] = useState<'idle' | 'showing' | 'input' | 'over'>('idle');
  const [best, setBest] = useState<number>(() => loadStorage('best_simon', 0));

  const playSequence = (nextSeq: number[]) => {
    setPhase('showing');
    nextSeq.forEach((padId, i) => {
      setTimeout(() => {
        setLit(padId);
        playTone(PADS[padId].freq);
        setTimeout(() => setLit(null), 320);
        if (i === nextSeq.length - 1) {
          setTimeout(() => {
            setUserIdx(0);
            setPhase('input');
          }, 380);
        }
      }, i * 560 + 280);
    });
  };

  const start = () => {
    const first = [Math.floor(Math.random() * 4)];
    setSeq(first);
    playSequence(first);
  };

  const press = (padId: number) => {
    if (phase !== 'input') return;
    setLit(padId);
    playTone(PADS[padId].freq);
    setTimeout(() => setLit(null), 180);

    if (padId !== seq[userIdx]) {
      setPhase('over');
      audioEngine.playSfx('gameover');
      return;
    }

    if (userIdx + 1 === seq.length) {
      const score = seq.length;
      if (score > best) {
        setBest(score);
        saveStorage('best_simon', score);
      }
      const nextSeq = [...seq, Math.floor(Math.random() * 4)];
      setSeq(nextSeq);
      setTimeout(() => playSequence(nextSeq), 450);
    } else {
      setUserIdx((i) => i + 1);
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-5">
      <div className="flex items-center justify-between text-sm font-bold">
        <span>当前关卡：{seq.length}</span>
        <span className="text-amber-500 flex items-center gap-1"><Trophy className="w-4 h-4" /> 最高：{best} 关</span>
        <button
          onClick={start}
          className="px-4 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold flex items-center gap-1 cursor-pointer"
        >
          <Play className="w-3.5 h-3.5" /> {phase === 'idle' ? '开始挑战' : '重新开始'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 aspect-square p-4 rounded-3xl bg-slate-900 border border-slate-800">
        {PADS.map((p) => (
          <button
            key={p.id}
            onClick={() => press(p.id)}
            className={`rounded-3xl transition-all duration-150 cursor-pointer shadow-md ${
              lit === p.id ? p.active : `${p.color} opacity-80 hover:opacity-100`
            }`}
            aria-label={p.label}
          />
        ))}
      </div>

      <div className="text-center text-sm font-semibold text-slate-400">
        {phase === 'idle' && '点击「开始挑战」，记住亮起和发声的顺序并按原顺序点击'}
        {phase === 'showing' && '👀 仔细看亮灯顺序...'}
        {phase === 'input' && `👆 轮到你了！（还剩 ${seq.length - userIdx} 步）`}
        {phase === 'over' && `💥 记错啦！本局止步第 ${seq.length} 关，点击重新开始`}
      </div>
    </div>
  );
};
