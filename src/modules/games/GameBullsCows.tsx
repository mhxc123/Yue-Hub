import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

function genSecret(): string {
  const digits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  for (let i = digits.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [digits[i], digits[j]] = [digits[j], digits[i]];
  }
  return digits.slice(0, 4).join('');
}

function eval1A2B(guess: string, secret: string): { a: number; b: number } {
  let a = 0, b = 0;
  for (let i = 0; i < 4; i++) {
    if (guess[i] === secret[i]) a++;
    else if (secret.includes(guess[i])) b++;
  }
  return { a, b };
}

export const GameBullsCows: React.FC = () => {
  const [secret, setSecret] = useState(genSecret);
  const [input, setInput] = useState('');
  const [logs, setLogs] = useState<{ guess: string; a: number; b: number }[]>([]);
  const [won, setWon] = useState(false);
  const [err, setErr] = useState('');

  const reset = () => {
    setSecret(genSecret());
    setInput('');
    setLogs([]);
    setWon(false);
    setErr('');
    audioEngine.playSfx('click');
  };

  const submit = () => {
    if (won) return;
    const g = input.trim();
    if (!/^\d{4}$/.test(g)) {
      setErr('请输入 4 位数字');
      return;
    }
    if (new Set(g.split('')).size !== 4) {
      setErr('4 位数字不能重复哦');
      return;
    }
    setErr('');
    const { a, b } = eval1A2B(g, secret);
    setLogs((prev) => [{ guess: g, a, b }, ...prev]);
    setInput('');
    if (a === 4) {
      setWon(true);
      audioEngine.playSfx('win');
    } else {
      audioEngine.playSfx('pop');
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div className="text-xs text-slate-400">
          破译 4 位不重复数字密码 · <strong>A</strong>=位置对，<strong>B</strong>=数字对位置错
        </div>
        <button onClick={reset} className="px-3 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0">
          <RotateCcw className="w-3.5 h-3.5" /> 新密码
        </button>
      </div>

      <div className="flex gap-2">
        <input
          value={input}
          maxLength={4}
          onChange={(e) => setInput(e.target.value.replace(/\D/g, ''))}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder="输入 4 位不重复数字，如 1234"
          className="flex-1 px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-lg tracking-widest text-center outline-none"
        />
        <button
          onClick={submit}
          disabled={won}
          className="px-6 py-3 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold text-sm cursor-pointer disabled:opacity-40"
        >
          猜测
        </button>
      </div>

      {err && <div className="text-xs text-rose-500 text-center">{err}</div>}
      {won && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-center font-bold text-sm">
          🎉 破译成功！密码就是 {secret}，共用 {logs.length} 次猜测
        </div>
      )}

      <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-2 max-h-80 overflow-y-auto">
        {logs.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400">暂无猜测记录，输入第一组数字开始推理吧</div>
        ) : (
          logs.map((l, i) => (
            <div key={i} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between font-mono text-sm">
              <span className="text-xs text-slate-400">#{logs.length - i}</span>
              <span className="font-extrabold tracking-widest">{l.guess}</span>
              <span className={`font-bold ${l.a === 4 ? 'text-emerald-500' : 'text-blue-500'}`}>
                {l.a}A{l.b}B
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
