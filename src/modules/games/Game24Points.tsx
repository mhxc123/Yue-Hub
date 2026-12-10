import React, { useState } from 'react';
import { Lightbulb, RotateCcw } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

function solve24(nums: number[]): string | null {
  const items = nums.map((n) => ({ val: n, expr: String(n) }));
  const dfs = (arr: { val: number; expr: string }[]): string | null => {
    if (arr.length === 1) {
      return Math.abs(arr[0].val - 24) < 1e-6 ? arr[0].expr : null;
    }
    for (let i = 0; i < arr.length; i++) {
      for (let j = i + 1; j < arr.length; j++) {
        const rest = arr.filter((_, k) => k !== i && k !== j);
        const a = arr[i], b = arr[j];
        const cands: { val: number; expr: string }[] = [
          { val: a.val + b.val, expr: `(${a.expr}+${b.expr})` },
          { val: a.val - b.val, expr: `(${a.expr}-${b.expr})` },
          { val: b.val - a.val, expr: `(${b.expr}-${a.expr})` },
          { val: a.val * b.val, expr: `(${a.expr}*${b.expr})` },
        ];
        if (Math.abs(b.val) > 1e-6) cands.push({ val: a.val / b.val, expr: `(${a.expr}/${b.expr})` });
        if (Math.abs(a.val) > 1e-6) cands.push({ val: b.val / a.val, expr: `(${b.expr}/${a.expr})` });
        for (const c of cands) {
          const found = dfs([...rest, c]);
          if (found) return found;
        }
      }
    }
    return null;
  };
  return dfs(items);
}

function generateSolvableHand(): { nums: number[]; solution: string } {
  for (let tries = 0; tries < 200; tries++) {
    const nums = Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 13));
    const sol = solve24(nums);
    if (sol) return { nums, solution: sol };
  }
  return { nums: [3, 3, 8, 8], solution: '(8/(3-(8/3)))' };
}

export const Game24Points: React.FC = () => {
  const [hand, setHand] = useState(() => generateSolvableHand());
  const [expr, setExpr] = useState('');
  const [streak, setStreak] = useState(0);
  const [msg, setMsg] = useState('');
  const [showSol, setShowSol] = useState(false);

  const nextHand = () => {
    setHand(generateSolvableHand());
    setExpr('');
    setMsg('');
    setShowSol(false);
    audioEngine.playSfx('click');
  };

  const verify = () => {
    const clean = expr.replace(/×/g, '*').replace(/÷/g, '/').trim();
    if (!clean || /[^0-9+\-*/(). ]/.test(clean)) {
      setMsg('❌ 表达式包含非法字符');
      return;
    }
    const usedNums = (clean.match(/\d+/g) || []).map(Number).sort((a, b) => a - b);
    const targetNums = [...hand.nums].sort((a, b) => a - b);
    if (usedNums.length !== 4 || usedNums.some((v, i) => v !== targetNums[i])) {
      setMsg('❌ 必须且只能使用这 4 张牌的数字各一次');
      return;
    }
    try {
      // eslint-disable-next-line no-new-func
      const val = Function(`"use strict"; return (${clean})`)();
      if (Math.abs(val - 24) < 1e-6) {
        setStreak((s) => s + 1);
        setMsg(`🎉 太棒了！${clean} = 24`);
        audioEngine.playSfx('win');
      } else {
        setMsg(`🤔 当前计算结果是 ${Number(val.toFixed(3))}，不等于 24`);
        audioEngine.playSfx('gameover');
      }
    } catch {
      setMsg('❌ 括号或运算符格式有误');
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-amber-500">🔥 连续答对：{streak} 题</span>
        <div className="flex gap-2">
          <button
            onClick={() => setShowSol(true)}
            className="px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5" /> 看参考解
          </button>
          <button
            onClick={nextHand}
            className="px-3 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 下一题
          </button>
        </div>
      </div>

      {/* 4 Cards */}
      <div className="grid grid-cols-4 gap-3">
        {hand.nums.map((n, i) => (
          <button
            key={i}
            onClick={() => setExpr((e) => e + String(n))}
            className="aspect-[3/4] rounded-2xl bg-white border-2 border-zinc-200 shadow-sm hover:-translate-y-1 transition-transform flex flex-col items-center justify-center text-zinc-900 cursor-pointer"
          >
            <span className="text-3xl font-extrabold">{n}</span>
            <span className="text-[11px] text-zinc-400 mt-1">点击填入</span>
          </button>
        ))}
      </div>

      {/* Operators */}
      <div className="flex justify-center gap-2">
        {['+', '-', '*', '/', '(', ')'].map((op) => (
          <button
            key={op}
            onClick={() => setExpr((e) => e + op)}
            className="w-11 h-10 rounded-xl bg-slate-800 font-bold text-base cursor-pointer"
          >
            {op}
          </button>
        ))}
        <button onClick={() => setExpr('')} className="px-3 h-10 rounded-xl bg-rose-500/15 text-rose-500 text-xs font-bold cursor-pointer">
          清空
        </button>
      </div>

      <div className="flex gap-2">
        <input
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && verify()}
          placeholder="输入算式，如 (8-3)*4+4"
          className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-base outline-none"
        />
        <button
          onClick={verify}
          className="px-5 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold text-sm cursor-pointer"
        >
          验证
        </button>
      </div>

      {msg && <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center text-sm font-bold">{msg}</div>}
      {showSol && (
        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-700 dark:text-amber-300 text-center text-xs font-mono">
          参考解法：{hand.solution} = 24
        </div>
      )}
    </div>
  );
};
