import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, RotateCcw, Heart, Trophy } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

const WORD_POOL = [
  'campus', 'study', 'focus', 'logic', 'matrix', 'python', 'react', 'render',
  'future', 'bright', 'coding', 'design', 'memory', 'rocket', 'planet', 'energy',
  'coffee', 'sprint', 'thesis', 'credit', 'verify', 'kernel', 'stream', 'vector',
  'signal', 'canvas', 'module', 'syntax', 'binary', 'server', 'client', 'window',
  'layout', 'shadow', 'border', 'scroll', 'button', 'dialog', 'status', 'result',
  'target', 'growth', 'wisdom', 'effort', 'create', 'invent', 'polish', 'launch',
];

interface FallingWord {
  id: number;
  text: string;
  x: number; // percent 8..82
  y: number; // percent 0..100
  speed: number;
}

export const GameWordRain: React.FC = () => {
  const [status, setStatus] = useState<'idle' | 'playing' | 'over'>('idle');
  const [words, setWords] = useState<FallingWord[]>([]);
  const [typed, setTyped] = useState('');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(5);
  const [best, setBest] = useState(() => loadStorage('wordrain_best', 0));
  const nextId = useRef(1);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const start = useCallback(() => {
    setStatus('playing');
    setWords([]);
    setTyped('');
    setScore(0);
    setLives(5);
    window.setTimeout(() => inputRef.current?.focus(), 50);
  }, []);

  useEffect(() => {
    if (score > best) {
      setBest(score);
      saveStorage('wordrain_best', score);
    }
  }, [score, best]);

  // Spawn words
  useEffect(() => {
    if (status !== 'playing') return;
    const spawnMs = Math.max(950, 2000 - Math.floor(score / 40) * 100);
    const id = window.setInterval(() => {
      const text = WORD_POOL[Math.floor(Math.random() * WORD_POOL.length)];
      const item: FallingWord = {
        id: nextId.current++,
        text,
        x: 8 + Math.random() * 72,
        y: 0,
        speed: 0.55 + Math.min(score / 350, 1.1) + Math.random() * 0.25,
      };
      setWords((prev) => [...prev, item]);
    }, spawnMs);
    return () => window.clearInterval(id);
  }, [status, score]);

  // Animate fall
  useEffect(() => {
    if (status !== 'playing') return;
    const id = window.setInterval(() => {
      setWords((prev) => {
        const survived: FallingWord[] = [];
        let missed = 0;
        for (const w of prev) {
          const ny = w.y + w.speed;
          if (ny >= 92) missed++;
          else survived.push({ ...w, y: ny });
        }
        if (missed > 0) {
          setLives((l) => {
            const nl = Math.max(0, l - missed);
            if (nl === 0) setStatus('over');
            return nl;
          });
        }
        return survived;
      });
    }, 50);
    return () => window.clearInterval(id);
  }, [status]);

  const handleInput = (val: string) => {
    const clean = val.trim().toLowerCase();
    setTyped(clean);
    const hitIdx = words.findIndex((w) => w.text === clean);
    if (hitIdx !== -1) {
      const hit = words[hitIdx];
      setWords((prev) => prev.filter((w) => w.id !== hit.id));
      setScore((s) => s + hit.text.length * 10);
      setTyped('');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">☄️ 单词陨石雨打字防卫</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            在掉落的英文单词触底前快速拼写击落，练盲打与四六级拼写两不误
          </p>
        </div>
        <button
          onClick={start}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
        >
          {status === 'playing' ? <RotateCcw className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {status === 'playing' ? '重新开始' : '开始防御'}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs text-zinc-500">得分</span>
          <span className="text-lg font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">{score}</span>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs text-zinc-500 inline-flex items-center gap-1">
            <Heart className="w-3.5 h-3.5 text-rose-500" /> 生命值
          </span>
          <span className="text-lg font-bold text-rose-600 tabular-nums">{'❤️'.repeat(lives) || '0'}</span>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs text-zinc-500 inline-flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5 text-amber-500" /> 最高分
          </span>
          <span className="text-lg font-bold text-amber-600 dark:text-amber-400 tabular-nums">{best}</span>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden">
        <div className="relative h-[360px] bg-gradient-to-b from-slate-50 to-sky-50/60 dark:from-zinc-950 dark:to-zinc-900 overflow-hidden">
          {words.map((w) => {
            const matchedPrefix = typed && w.text.startsWith(typed);
            return (
              <div
                key={w.id}
                style={{ left: `${w.x}%`, top: `${w.y}%` }}
                className={`absolute px-3 py-1 rounded-full border text-sm font-mono font-bold shadow-xs transition-transform ${
                  matchedPrefix
                    ? 'bg-emerald-500 text-white border-emerald-600 scale-110 z-10'
                    : 'bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 border-zinc-200 dark:border-zinc-700'
                }`}
              >
                {matchedPrefix ? (
                  <>
                    <span className="underline">{w.text.slice(0, typed.length)}</span>
                    <span>{w.text.slice(typed.length)}</span>
                  </>
                ) : (
                  w.text
                )}
              </div>
            );
          })}

          {/* Defense baseline */}
          <div className="absolute bottom-0 inset-x-0 h-2 bg-rose-400/40" />

          {status !== 'playing' && (
            <div className="absolute inset-0 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xs flex flex-col items-center justify-center gap-3 text-center p-6">
              <div className="text-4xl">{status === 'over' ? '💥' : '☄️'}</div>
              <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                {status === 'over' ? `防线失守！最终得分 ${score}` : '准备好迎接单词雨了吗？'}
              </h3>
              <button
                onClick={start}
                className="px-5 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-semibold"
              >
                {status === 'over' ? '再来一局' : '立即开始'}
              </button>
            </div>
          )}
        </div>

        <div className="p-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-2">
          <input
            ref={inputRef}
            value={typed}
            onChange={(e) => handleInput(e.target.value)}
            disabled={status !== 'playing'}
            placeholder={status === 'playing' ? '直接输入正在下落的单词即可自动击落...' : '点击上方“开始防御”后在此输入'}
            className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 font-mono text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-zinc-500"
          />
        </div>
      </div>
    </div>
  );
};
