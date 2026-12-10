import React, { useEffect, useState } from 'react';
import { Play, Trophy } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import { loadStorage, saveStorage } from '../../utils/storage';

type Diff = 'easy' | 'normal' | 'hard';

function makeProblem(diff: Diff): { q: string; ans: number } {
  const ops = diff === 'easy' ? ['+', '-'] : ['+', '-', '×'];
  const op = ops[Math.floor(Math.random() * ops.length)];
  const max = diff === 'easy' ? 20 : diff === 'normal' ? 40 : 99;
  const a = 2 + Math.floor(Math.random() * max);
  const b = op === '×' ? 2 + Math.floor(Math.random() * (diff === 'hard' ? 19 : 12)) : 2 + Math.floor(Math.random() * max);
  if (op === '+') return { q: `${a} + ${b}`, ans: a + b };
  if (op === '-') return { q: `${Math.max(a, b)} - ${Math.min(a, b)}`, ans: Math.abs(a - b) };
  return { q: `${a} × ${b}`, ans: a * b };
}

export const GameMathBlitz: React.FC = () => {
  const [diff, setDiff] = useState<Diff>('normal');
  const [prob, setProb] = useState(() => makeProblem('normal'));
  const [input, setInput] = useState('');
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [running, setRunning] = useState(false);
  const [best, setBest] = useState<number>(() => loadStorage('best_math_blitz', 0));

  const start = (d = diff) => {
    setDiff(d);
    setProb(makeProblem(d));
    setInput('');
    setScore(0);
    setStreak(0);
    setTimeLeft(60);
    setRunning(true);
    audioEngine.playSfx('click');
  };

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          audioEngine.playSfx('win');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running]);

  const check = (val: string) => {
    setInput(val);
    if (!running) return;
    const n = parseInt(val, 10);
    if (!Number.isNaN(n) && n === prob.ans) {
      const nextStreak = streak + 1;
      const gain = 10 + Math.min(20, nextStreak * 2);
      const nextScore = score + gain;
      setScore(nextScore);
      setStreak(nextStreak);
      if (nextScore > best) {
        setBest(nextScore);
        saveStorage('best_math_blitz', nextScore);
      }
      setProb(makeProblem(diff));
      setInput('');
      audioEngine.playSfx('pop');
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <div className="flex gap-1.5">
          {([['easy', '简单'], ['normal', '标准'], ['hard', '地狱']] as const).map(([id, label]) => (
            <button
              key={id}
              onClick={() => start(id)}
              className={`px-3 py-1.5 rounded-xl cursor-pointer ${
                diff === id ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="text-amber-500 flex items-center gap-1"><Trophy className="w-3.5 h-3.5" /> 最高 {best}</span>
      </div>

      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 text-center space-y-5">
        <div className="flex justify-between text-xs font-bold">
          <span>得分：<strong className="text-emerald-500">{score}</strong></span>
          <span>连击：🔥 {streak}</span>
          <span className={timeLeft <= 10 ? 'text-rose-500' : 'text-blue-500'}>⏱️ {timeLeft}s</span>
        </div>

        {running ? (
          <>
            <div className="text-5xl font-black font-mono py-3">{prob.q} = ?</div>
            <input
              autoFocus
              type="text"
              inputMode="numeric"
              value={input}
              onChange={(e) => check(e.target.value.replace(/[^0-9-]/g, ''))}
              placeholder="直接输入答案（答对自动切下一题）"
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-center font-mono text-2xl outline-none"
            />
          </>
        ) : (
          <div className="space-y-4 py-4">
            <div className="text-4xl">⚡</div>
            <div className="text-xl font-extrabold">{timeLeft === 0 ? `时间到！本局得分 ${score}` : '60 秒极速心算挑战'}</div>
            <button
              onClick={() => start(diff)}
              className="px-6 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-4 h-4" /> 开始挑战
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
