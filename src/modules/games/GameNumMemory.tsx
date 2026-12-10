import React, { useEffect, useState } from 'react';
import { Play, Trophy } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import { loadStorage, saveStorage } from '../../utils/storage';

function randDigits(len: number): string {
  let out = '';
  for (let i = 0; i < len; i++) {
    out += i === 0 ? String(1 + Math.floor(Math.random() * 9)) : String(Math.floor(Math.random() * 10));
  }
  return out;
}

export const GameNumMemory: React.FC = () => {
  const [level, setLevel] = useState(1);
  const [target, setTarget] = useState('');
  const [input, setInput] = useState('');
  const [phase, setPhase] = useState<'idle' | 'show' | 'input' | 'fail'>('idle');
  const [best, setBest] = useState<number>(() => loadStorage('best_num_mem', 0));

  const startLevel = (lv: number) => {
    const num = randDigits(lv);
    setLevel(lv);
    setTarget(num);
    setInput('');
    setPhase('show');
    audioEngine.playSfx('click');
  };

  useEffect(() => {
    if (phase !== 'show') return;
    const ms = Math.min(4800, 1200 + level * 420);
    const t = window.setTimeout(() => setPhase('input'), ms);
    return () => clearTimeout(t);
  }, [phase, level]);

  const submit = () => {
    if (input.trim() === target) {
      if (level > best) {
        setBest(level);
        saveStorage('best_num_mem', level);
      }
      audioEngine.playSfx('score');
      startLevel(level + 1);
    } else {
      setPhase('fail');
      audioEngine.playSfx('gameover');
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div className="flex items-center justify-between text-sm font-bold">
        <span>当前位数：{level} 位</span>
        <span className="text-amber-500 flex items-center gap-1"><Trophy className="w-4 h-4" /> 最高记录：{best} 位</span>
      </div>

      <div className="p-10 rounded-3xl bg-slate-900 border border-slate-800 text-center space-y-5 min-h-[260px] flex flex-col items-center justify-center">
        {phase === 'idle' && (
          <>
            <div className="text-4xl">🧠</div>
            <div className="text-lg font-bold">瞬时数字记忆极限测试</div>
            <p className="text-xs text-slate-400">普通人平均记住 7 位数字，看看你的大脑极限是多少位！</p>
            <button
              onClick={() => startLevel(1)}
              className="px-6 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-4 h-4" /> 开始测试
            </button>
          </>
        )}

        {phase === 'show' && (
          <>
            <div className="text-xs text-slate-400">请记住下方数字（即将隐藏）</div>
            <div className="text-4xl sm:text-5xl font-black font-mono tracking-widest break-all">{target}</div>
          </>
        )}

        {phase === 'input' && (
          <>
            <div className="text-xs text-slate-400">刚才出现的 {level} 位数字是什么？</div>
            <input
              autoFocus
              value={input}
              onChange={(e) => setInput(e.target.value.replace(/\D/g, ''))}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              className="w-full max-w-xs px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-center font-mono text-2xl tracking-widest outline-none"
            />
            <button
              onClick={submit}
              className="px-6 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold text-sm cursor-pointer"
            >
              提交验证
            </button>
          </>
        )}

        {phase === 'fail' && (
          <>
            <div className="text-3xl">😅</div>
            <div className="text-lg font-extrabold">止步第 {level} 位！</div>
            <div className="text-xs space-y-1 font-mono">
              <div className="text-emerald-500">正确答案：{target}</div>
              <div className="text-rose-500">你的输入：{input || '（空）'}</div>
            </div>
            <button
              onClick={() => startLevel(1)}
              className="px-6 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold text-sm cursor-pointer"
            >
              再来一次
            </button>
          </>
        )}
      </div>
    </div>
  );
};
