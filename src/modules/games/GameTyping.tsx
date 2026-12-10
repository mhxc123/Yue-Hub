import React, { useEffect, useState } from 'react';
import { RotateCcw, Trophy } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';
import { audioEngine } from '../../utils/audioEngine';

const PASSAGES: Record<'english' | 'code', string[]> = {
  english: [
    'Success is the sum of small efforts repeated day in and day out on campus.',
    'The secret of getting ahead is getting started and staying consistent every week.',
    'Good design is as little design as possible, simple, clean, and easy to understand.',
    'Education is not the learning of facts, but the training of the mind to think clearly.',
  ],
  code: [
    'const sum = nums.reduce((acc, cur) => acc + cur, 0);',
    'function fib(n: number): number { return n <= 1 ? n : fib(n - 1) + fib(n - 2); }',
    'export async function fetchData(url: string) { const res = await fetch(url); return res.json(); }',
  ],
};

export const GameTyping: React.FC = () => {
  const [mode, setMode] = useState<'english' | 'code'>('english');
  const [text, setText] = useState(() => PASSAGES.english[0]);
  const [input, setInput] = useState('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [bestWpm, setBestWpm] = useState<number>(() => loadStorage('best_typing_wpm', 0));

  const pickNew = (m = mode) => {
    const list = PASSAGES[m];
    const next = list[Math.floor(Math.random() * list.length)];
    setMode(m);
    setText(next);
    setInput('');
    setStartTime(null);
    setEndTime(null);
  };

  const handleChange = (val: string) => {
    if (endTime) return;
    if (startTime === null && val.length > 0) setStartTime(performance.now());
    setInput(val);
    if (val.length >= text.length) {
      const now = performance.now();
      setEndTime(now);
      const mins = Math.max(0.01, (now - (startTime || now)) / 60000);
      const wpm = Math.round(text.length / 5 / mins);
      if (wpm > bestWpm) {
        setBestWpm(wpm);
        saveStorage('best_typing_wpm', wpm);
      }
      audioEngine.playSfx('win');
    }
  };

  const elapsedMins = startTime ? Math.max(0.01, ((endTime || performance.now()) - startTime) / 60000) : 0;
  const wpm = startTime && input.length > 0 ? Math.round(input.length / 5 / elapsedMins) : 0;
  let correct = 0;
  for (let i = 0; i < input.length; i++) {
    if (input[i] === text[i]) correct++;
  }
  const acc = input.length > 0 ? Math.round((correct / input.length) * 100) : 100;

  useEffect(() => {
    if (!startTime || endTime) return;
    const t = window.setInterval(() => {
      // trigger lightweight re-render for live WPM
      setInput((v) => v);
    }, 500);
    return () => clearInterval(t);
  }, [startTime, endTime]);

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            onClick={() => pickNew('english')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
              mode === 'english' ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
            }`}
          >
            📖 英文句子
          </button>
          <button
            onClick={() => pickNew('code')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
              mode === 'code' ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
            }`}
          >
            💻 代码片段
          </button>
        </div>

        <div className="flex items-center gap-3 text-sm font-bold">
          <span>速度：<strong className="text-blue-600 dark:text-blue-400">{wpm} WPM</strong></span>
          <span>准确率：<strong className="text-emerald-500">{acc}%</strong></span>
          <span className="text-amber-500 flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" /> {bestWpm}
          </span>
          <button onClick={() => pickNew(mode)} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs flex items-center gap-1 cursor-pointer">
            <RotateCcw className="w-3.5 h-3.5" /> 换一句
          </button>
        </div>
      </div>

      {/* Target Display */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 font-mono text-lg sm:text-xl leading-relaxed tracking-wide select-none">
        {text.split('').map((ch, i) => {
          let cls = 'text-slate-400';
          if (i < input.length) {
            cls = input[i] === ch ? 'text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/25 text-rose-500 rounded';
          } else if (i === input.length) {
            cls = 'underline decoration-2 decoration-blue-500 text-zinc-900 dark:text-white';
          }
          return (
            <span key={i} className={cls}>
              {ch}
            </span>
          );
        })}
      </div>

      <textarea
        rows={3}
        value={input}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="点击此处开始打字计时..."
        className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-base outline-none"
        autoFocus
      />

      {endTime && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-center font-bold text-sm">
          🎉 完成！速度 {wpm} WPM · 准确率 {acc}% · 点击右上角“换一句”继续刷新纪录
        </div>
      )}
    </div>
  );
};
