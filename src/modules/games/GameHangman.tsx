import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

const WORDS: { w: string; hint: string }[] = [
  { w: 'ALGORITHM', hint: 'n. 算法（计算机核心词汇）' },
  { w: 'UNIVERSITY', hint: 'n. 大学，高等学府' },
  { w: 'SCHOLARSHIP', hint: 'n. 奖学金，学术成就' },
  { w: 'HYPOTHESIS', hint: 'n. 假设，假说（论文高频词）' },
  { w: 'RESILIENT', hint: 'adj. 有韧性的，能迅速恢复的' },
  { w: 'UBIQUITOUS', hint: 'adj. 无处不在的（六级核心）' },
  { w: 'EXPERIMENT', hint: 'n. 实验，试验' },
  { w: 'INNOVATION', hint: 'n. 创新，革新' },
  { w: 'CONSENSUS', hint: 'n. 共识，一致意见' },
  { w: 'DISCIPLINE', hint: 'n. 学科；纪律，自律' },
  { w: 'KNOWLEDGE', hint: 'n. 知识，学问' },
  { w: 'GRADUATION', hint: 'n. 毕业，毕业典礼' },
];

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const GameHangman: React.FC = () => {
  const [item, setItem] = useState(() => WORDS[Math.floor(Math.random() * WORDS.length)]);
  const [guessed, setGuessed] = useState<string[]>([]);

  const wrong = guessed.filter((ch) => !item.w.includes(ch)).length;
  const maxWrong = 6;
  const won = item.w.split('').every((ch) => guessed.includes(ch));
  const lost = wrong >= maxWrong;

  const reset = () => {
    setItem(WORDS[Math.floor(Math.random() * WORDS.length)]);
    setGuessed([]);
    audioEngine.playSfx('click');
  };

  const pick = (ch: string) => {
    if (won || lost || guessed.includes(ch)) return;
    const next = [...guessed, ch];
    setGuessed(next);
    if (item.w.includes(ch)) {
      const done = item.w.split('').every((c) => next.includes(c));
      audioEngine.playSfx(done ? 'win' : 'pop');
    } else {
      audioEngine.playSfx('gameover');
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="flex items-center justify-between text-sm font-bold">
        <span>剩余容错：{'❤️'.repeat(Math.max(0, maxWrong - wrong))}</span>
        <button onClick={reset} className="px-3.5 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs flex items-center gap-1 cursor-pointer">
          <RotateCcw className="w-3.5 h-3.5" /> 换个单词
        </button>
      </div>

      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 text-center space-y-5">
        <div className="text-xs px-3 py-1 rounded-full bg-slate-800 inline-block text-slate-400">
          💡 释义线索：{item.hint}
        </div>

        <div className="flex flex-wrap justify-center gap-2 font-mono text-2xl sm:text-3xl font-black">
          {item.w.split('').map((ch, i) => (
            <span
              key={i}
              className="w-9 h-11 border-b-2 border-zinc-400 flex items-center justify-center"
            >
              {guessed.includes(ch) || lost ? ch : ''}
            </span>
          ))}
        </div>

        {(won || lost) && (
          <div className={`text-sm font-bold ${won ? 'text-emerald-500' : 'text-rose-500'}`}>
            {won ? '🎉 拼写全对！记忆力满分！' : `😢 次数用完，正确单词是 ${item.w}`}
          </div>
        )}
      </div>

      <div className="flex flex-wrap justify-center gap-1.5">
        {ALPHABET.map((ch) => {
          const used = guessed.includes(ch);
          const right = used && item.w.includes(ch);
          return (
            <button
              key={ch}
              disabled={used || won || lost}
              onClick={() => pick(ch)}
              className={`w-9 h-10 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                right
                  ? 'bg-emerald-500 text-white'
                  : used
                  ? 'bg-rose-500/20 text-rose-400 opacity-50'
                  : 'bg-slate-800 hover:bg-zinc-900 hover:text-white'
              }`}
            >
              {ch}
            </button>
          );
        })}
      </div>
    </div>
  );
};
