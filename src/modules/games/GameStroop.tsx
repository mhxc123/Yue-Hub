import React, { useState, useEffect, useCallback } from 'react';
import { RotateCcw, Trophy, Zap, Play } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

interface ColorItem {
  id: string;
  label: string;
  textClass: string;
  btnClass: string;
}

const COLORS: ColorItem[] = [
  { id: 'red', label: '红', textClass: 'text-rose-600 dark:text-rose-400', btnClass: 'bg-rose-500 hover:bg-rose-600 text-white' },
  { id: 'blue', label: '蓝', textClass: 'text-blue-600 dark:text-blue-400', btnClass: 'bg-blue-500 hover:bg-blue-600 text-white' },
  { id: 'green', label: '绿', textClass: 'text-emerald-600 dark:text-emerald-400', btnClass: 'bg-emerald-500 hover:bg-emerald-600 text-white' },
  { id: 'yellow', label: '黄', textClass: 'text-amber-500 dark:text-amber-400', btnClass: 'bg-amber-500 hover:bg-amber-600 text-white' },
  { id: 'purple', label: '紫', textClass: 'text-violet-600 dark:text-violet-400', btnClass: 'bg-violet-500 hover:bg-violet-600 text-white' },
];

interface Prompt {
  word: ColorItem;
  ink: ColorItem;
  ask: 'ink' | 'word';
}

function makePrompt(mixed: boolean): Prompt {
  const word = COLORS[Math.floor(Math.random() * COLORS.length)];
  let ink = COLORS[Math.floor(Math.random() * COLORS.length)];
  // 75% chance of incongruent Stroop interference
  if (Math.random() < 0.75 && ink.id === word.id) {
    const others = COLORS.filter((c) => c.id !== word.id);
    ink = others[Math.floor(Math.random() * others.length)];
  }
  const ask: 'ink' | 'word' = mixed && Math.random() < 0.45 ? 'word' : 'ink';
  return { word, ink, ask };
}

export const GameStroop: React.FC = () => {
  const [mixedMode, setMixedMode] = useState(false);
  const [status, setStatus] = useState<'idle' | 'playing' | 'over'>('idle');
  const [timeLeft, setTimeLeft] = useState(45);
  const [prompt, setPrompt] = useState<Prompt>(() => makePrompt(false));
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [total, setTotal] = useState(0);
  const [feedback, setFeedback] = useState<'none' | 'ok' | 'err'>('none');
  const [best, setBest] = useState(() => loadStorage('stroop_best', 0));

  const start = useCallback((mixed = mixedMode) => {
    setMixedMode(mixed);
    setStatus('playing');
    setTimeLeft(45);
    setScore(0);
    setStreak(0);
    setCorrect(0);
    setTotal(0);
    setFeedback('none');
    setPrompt(makePrompt(mixed));
  }, [mixedMode]);

  useEffect(() => {
    if (status !== 'playing') return;
    if (timeLeft <= 0) {
      setStatus('over');
      return;
    }
    const id = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(id);
  }, [status, timeLeft]);

  useEffect(() => {
    if (score > best) {
      setBest(score);
      saveStorage('stroop_best', score);
    }
  }, [score, best]);

  const answer = (colorId: string) => {
    if (status !== 'playing') return;
    const expected = prompt.ask === 'ink' ? prompt.ink.id : prompt.word.id;
    setTotal((t) => t + 1);
    if (colorId === expected) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setCorrect((c) => c + 1);
      setScore((s) => s + 10 + Math.min(nextStreak, 10) * 2);
      setFeedback('ok');
    } else {
      setStreak(0);
      setScore((s) => Math.max(0, s - 5));
      setFeedback('err');
    }
    setPrompt(makePrompt(mixedMode));
    window.setTimeout(() => setFeedback('none'), 160);
  };

  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 100;

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🌈 斯特鲁普色彩脑力</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            心理学经典抗干扰挑战：忽略干扰信息，45 秒内尽可能又快又准地作答
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMixedMode(false)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
              !mixedMode
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-white text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
            }`}
          >
            经典选颜色
          </button>
          <button
            onClick={() => setMixedMode(true)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
              mixedMode
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-white text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
            }`}
          >
            地狱混合模式
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2.5">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 text-center">
          <div className="text-[11px] text-zinc-500">得分</div>
          <div className="text-lg font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">{score}</div>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 text-center">
          <div className="text-[11px] text-zinc-500">连击</div>
          <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{streak}x</div>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 text-center">
          <div className="text-[11px] text-zinc-500">倒计时</div>
          <div className={`text-lg font-bold tabular-nums ${timeLeft <= 10 ? 'text-rose-600' : 'text-zinc-900 dark:text-zinc-100'}`}>
            {timeLeft}s
          </div>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 text-center">
          <div className="text-[11px] text-zinc-500 inline-flex items-center gap-1">
            <Trophy className="w-3 h-3 text-amber-500" /> 最高
          </div>
          <div className="text-lg font-bold text-amber-600 dark:text-amber-400 tabular-nums">{best}</div>
        </div>
      </div>

      <div
        className={`bg-white dark:bg-zinc-900 border rounded-2xl p-8 text-center transition-colors ${
          feedback === 'ok'
            ? 'border-emerald-400 bg-emerald-50/40 dark:bg-emerald-500/5'
            : feedback === 'err'
            ? 'border-rose-400 bg-rose-50/40 dark:bg-rose-500/5'
            : 'border-zinc-200 dark:border-zinc-800'
        }`}
      >
        {status === 'idle' && (
          <div className="py-8 space-y-4">
            <div className="text-5xl font-black text-blue-600">红</div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-sm mx-auto">
              例如上方写着「红」但字体是蓝色：要求选<strong>字体颜色</strong>时，应该点「蓝」按钮！
            </p>
            <button
              onClick={() => start(mixedMode)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-medium text-sm hover:opacity-90"
            >
              <Play className="w-4 h-4" /> 开始 45 秒挑战
            </button>
          </div>
        )}

        {status === 'playing' && (
          <div className="space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              {prompt.ask === 'ink' ? '请选择【字体颜色】' : '请选择【文字含义】'}
            </div>
            <div className={`text-7xl sm:text-8xl font-black tracking-wider select-none ${prompt.ink.textClass}`}>
              {prompt.word.label}
            </div>
            <div className="grid grid-cols-5 gap-2.5 pt-2">
              {COLORS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => answer(c.id)}
                  className={`py-3 rounded-xl font-bold text-base shadow-xs active:scale-95 transition ${c.btnClass}`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {status === 'over' && (
          <div className="py-6 space-y-3">
            <div className="text-4xl">🧠</div>
            <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">挑战结束！得分 {score}</h3>
            <p className="text-sm text-zinc-500">
              共作答 {total} 题 · 正确 {correct} 题 · 准确率 {accuracy}%
            </p>
            <p className="text-xs text-zinc-500">
              评级：
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                {score >= 500 ? 'S 级 · 最强大脑' : score >= 320 ? 'A 级 · 反应敏捷' : score >= 180 ? 'B 级 · 稳扎稳打' : 'C 级 · 再热热身'}
              </span>
            </p>
            <button
              onClick={() => start(mixedMode)}
              className="mt-2 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-sm font-medium"
            >
              <RotateCcw className="w-4 h-4" /> 再来一局
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
