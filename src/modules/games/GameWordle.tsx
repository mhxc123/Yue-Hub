import React, { useEffect, useState } from 'react';
import { RotateCcw, Lightbulb } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

const CET_WORDS: { word: string; zh: string }[] = [
  { word: 'STUDY', zh: '学习；研究' },
  { word: 'FOCUS', zh: '专注；焦点' },
  { word: 'LOGIC', zh: '逻辑；推理' },
  { word: 'DREAM', zh: '梦想；做梦' },
  { word: 'SMART', zh: '聪明的；智能的' },
  { word: 'SKILL', zh: '技能；技巧' },
  { word: 'BRAIN', zh: '大脑；智力' },
  { word: 'GRADE', zh: '成绩；年级' },
  { word: 'PAPER', zh: '论文；纸张' },
  { word: 'CLASS', zh: '班级；课程' },
  { word: 'LEARN', zh: '学习；掌握' },
  { word: 'THINK', zh: '思考；认为' },
  { word: 'WRITE', zh: '写作；编写' },
  { word: 'SOLVE', zh: '解决；解答' },
  { word: 'SCORE', zh: '分数；得分' },
  { word: 'VALUE', zh: '价值；重视' },
  { word: 'TREND', zh: '趋势；潮流' },
  { word: 'YOUTH', zh: '青春；青年' },
  { word: 'PEACE', zh: '和平；宁静' },
  { word: 'LIGHT', zh: '光亮；轻的' },
  { word: 'MUSIC', zh: '音乐；乐曲' },
  { word: 'NOVEL', zh: '小说；新颖的' },
  { word: 'HABIT', zh: '习惯；习性' },
  { word: 'TRUST', zh: '信任；信赖' },
  { word: 'POWER', zh: '力量；权力' },
  { word: 'SHARP', zh: '敏锐的；锋利的' },
  { word: 'FRESH', zh: '新鲜的；清新的' },
  { word: 'CLEAR', zh: '清晰的；明白的' },
];

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

function evalGuess(guess: string, answer: string): ('correct' | 'present' | 'absent')[] {
  const res: ('correct' | 'present' | 'absent')[] = Array(5).fill('absent');
  const ansChars = answer.split('');
  for (let i = 0; i < 5; i++) {
    if (guess[i] === ansChars[i]) {
      res[i] = 'correct';
      ansChars[i] = '';
    }
  }
  for (let i = 0; i < 5; i++) {
    if (res[i] === 'correct') continue;
    const idx = ansChars.indexOf(guess[i]);
    if (idx !== -1) {
      res[i] = 'present';
      ansChars[idx] = '';
    }
  }
  return res;
}

export const GameWordle: React.FC = () => {
  const [target, setTarget] = useState(() => CET_WORDS[Math.floor(Math.random() * CET_WORDS.length)]);
  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState('');
  const [showHint, setShowHint] = useState(false);

  const won = guesses.includes(target.word);
  const lost = !won && guesses.length >= 6;

  const reset = () => {
    setTarget(CET_WORDS[Math.floor(Math.random() * CET_WORDS.length)]);
    setGuesses([]);
    setCurrent('');
    setShowHint(false);
    audioEngine.playSfx('click');
  };

  const pressKey = (k: string) => {
    if (won || lost) return;
    if (k === 'BACK') {
      setCurrent((c) => c.slice(0, -1));
    } else if (k === 'ENTER') {
      if (current.length !== 5) return;
      const next = [...guesses, current];
      setGuesses(next);
      setCurrent('');
      if (current === target.word) audioEngine.playSfx('win');
      else if (next.length >= 6) audioEngine.playSfx('gameover');
      else audioEngine.playSfx('pop');
    } else if (/^[A-Z]$/.test(k) && current.length < 5) {
      setCurrent((c) => c + k);
      audioEngine.playSfx('move');
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Backspace') pressKey('BACK');
      else if (e.key === 'Enter') pressKey('ENTER');
      else if (/^[a-zA-Z]$/.test(e.key)) pressKey(e.key.toUpperCase());
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [current, guesses, won, lost, target]);

  const keyStatus: Record<string, 'correct' | 'present' | 'absent'> = {};
  guesses.forEach((g) => {
    const ev = evalGuess(g, target.word);
    g.split('').forEach((ch, i) => {
      if (ev[i] === 'correct') keyStatus[ch] = 'correct';
      else if (ev[i] === 'present' && keyStatus[ch] !== 'correct') keyStatus[ch] = 'present';
      else if (!keyStatus[ch]) keyStatus[ch] = 'absent';
    });
  });

  return (
    <div className="max-w-md mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div className="text-xs text-slate-400">
          四六级 5 字母词汇 · 绿=位置对，黄=字母对位置错
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowHint(true)}
            className="px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-500 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5" /> 词义提示
          </button>
          <button
            onClick={reset}
            className="px-3 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 换一词
          </button>
        </div>
      </div>

      {showHint && (
        <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs text-center font-medium">
          💡 中文释义提示：{target.zh}
        </div>
      )}

      {(won || lost) && (
        <div
          className={`p-3 rounded-xl text-center text-sm font-bold ${
            won
              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
              : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
          }`}
        >
          {won ? `🎉 猜对啦！${target.word}（${target.zh}）` : `😢 次数用完，答案是 ${target.word}（${target.zh}）`}
        </div>
      )}

      {/* 6x5 Grid */}
      <div className="grid grid-rows-6 gap-2 max-w-[300px] mx-auto">
        {Array.from({ length: 6 }, (_, r) => {
          const isSubmitted = r < guesses.length;
          const word = isSubmitted ? guesses[r] : r === guesses.length ? current : '';
          const states = isSubmitted ? evalGuess(word, target.word) : null;
          return (
            <div key={r} className="grid grid-cols-5 gap-2">
              {Array.from({ length: 5 }, (_, c) => {
                const ch = word[c] || '';
                const st = states?.[c];
                return (
                  <div
                    key={c}
                    className={`aspect-square rounded-xl border-2 flex items-center justify-center text-xl font-extrabold select-none transition-all ${
                      st === 'correct'
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : st === 'present'
                        ? 'bg-amber-500 border-amber-500 text-white'
                        : st === 'absent'
                        ? 'bg-zinc-400 dark:bg-zinc-700 border-zinc-400 dark:border-zinc-700 text-white'
                        : ch
                        ? 'border-zinc-500 bg-slate-900'
                        : 'border-slate-800 bg-slate-900'
                    }`}
                  >
                    {ch}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Virtual Keyboard */}
      <div className="space-y-1.5 pt-2">
        {KEY_ROWS.map((row, ri) => (
          <div key={row} className="flex justify-center gap-1">
            {ri === 2 && (
              <button
                onClick={() => pressKey('ENTER')}
                className="px-2.5 py-2.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold cursor-pointer"
              >
                回车
              </button>
            )}
            {row.split('').map((ch) => {
              const st = keyStatus[ch];
              return (
                <button
                  key={ch}
                  onClick={() => pressKey(ch)}
                  className={`w-8 sm:w-9 py-2.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    st === 'correct'
                      ? 'bg-emerald-500 text-white'
                      : st === 'present'
                      ? 'bg-amber-500 text-white'
                      : st === 'absent'
                      ? 'bg-zinc-300 dark:bg-zinc-800 text-zinc-500'
                      : 'bg-slate-800'
                  }`}
                >
                  {ch}
                </button>
              );
            })}
            {ri === 2 && (
              <button
                onClick={() => pressKey('BACK')}
                className="px-2.5 py-2.5 rounded-lg bg-slate-800 text-xs font-bold cursor-pointer"
              >
                ⌫
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
