import React, { useEffect, useState } from 'react';
import { Play, Trophy } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import { loadStorage, saveStorage } from '../../utils/storage';

type HoleKind = 'empty' | 'mole' | 'gold' | 'bomb';

export const GameWhackMole: React.FC = () => {
  const [holes, setHoles] = useState<HoleKind[]>(Array(9).fill('empty'));
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => loadStorage('best_mole', 0));
  const [timeLeft, setTimeLeft] = useState(30);
  const [running, setRunning] = useState(false);

  const start = () => {
    setScore(0);
    setTimeLeft(30);
    setHoles(Array(9).fill('empty'));
    setRunning(true);
    audioEngine.playSfx('click');
  };

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setHoles(Array(9).fill('empty'));
          audioEngine.playSfx('win');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (!running) return;
    const spawn = window.setInterval(() => {
      const next: HoleKind[] = Array(9).fill('empty');
      const count = Math.random() < 0.45 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const idx = Math.floor(Math.random() * 9);
        const r = Math.random();
        next[idx] = r < 0.16 ? 'bomb' : r < 0.34 ? 'gold' : 'mole';
      }
      setHoles(next);
    }, 680);
    return () => clearInterval(spawn);
  }, [running]);

  const whack = (idx: number) => {
    if (!running) return;
    const kind = holes[idx];
    if (kind === 'empty') return;
    const delta = kind === 'gold' ? 30 : kind === 'bomb' ? -20 : 10;
    const nextScore = Math.max(0, score + delta);
    setScore(nextScore);
    if (nextScore > best) {
      setBest(nextScore);
      saveStorage('best_mole', nextScore);
    }
    setHoles((prev) => prev.map((v, i) => (i === idx ? 'empty' : v)));
    audioEngine.playSfx(kind === 'bomb' ? 'gameover' : kind === 'gold' ? 'score' : 'pop');
  };

  return (
    <div className="max-w-md mx-auto space-y-5">
      <div className="flex items-center justify-between text-sm font-bold">
        <span>得分：<strong className="text-emerald-500">{score}</strong></span>
        <span className={timeLeft <= 6 ? 'text-rose-500' : 'text-blue-500'}>⏱️ {timeLeft}s</span>
        <span className="text-amber-500 flex items-center gap-1"><Trophy className="w-4 h-4" /> {best}</span>
        <button
          onClick={start}
          className="px-4 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold flex items-center gap-1 cursor-pointer"
        >
          <Play className="w-3.5 h-3.5" /> {running ? '重来' : '开始'}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 p-4 rounded-3xl bg-slate-900 border border-slate-800 aspect-square">
        {holes.map((kind, i) => (
          <button
            key={i}
            onClick={() => whack(i)}
            className={`rounded-2xl border flex items-center justify-center text-4xl sm:text-5xl transition-all active:scale-90 cursor-pointer select-none ${
              kind === 'gold'
                ? 'bg-amber-400/20 border-amber-400'
                : kind === 'bomb'
                ? 'bg-rose-500/20 border-rose-500'
                : kind === 'mole'
                ? 'bg-emerald-500/15 border-emerald-500/50'
                : 'bg-slate-950 border-slate-800'
            }`}
          >
            {kind === 'mole' ? '🐹' : kind === 'gold' ? '👑' : kind === 'bomb' ? '💣' : ''}
          </button>
        ))}
      </div>
      <p className="text-center text-xs text-slate-400">🐹 普通地鼠 +10 · 👑 金冠地鼠 +30 · 💣 炸弹 -20（千万别点！）</p>
    </div>
  );
};
