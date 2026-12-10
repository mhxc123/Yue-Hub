import React, { useState } from 'react';
import { Check, Copy, RefreshCw } from 'lucide-react';

const MORSE: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
  I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.',
  Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..', '0': '-----', '1': '.----', '2': '..---', '3': '...--',
  '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
};
const MORSE_REV = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));

function genPassword(len: number, upper: boolean, lower: boolean, nums: boolean, syms: boolean) {
  let pool = '';
  if (upper) pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (lower) pool += 'abcdefghijklmnopqrstuvwxyz';
  if (nums) pool += '0123456789';
  if (syms) pool += '!@#$%^&*()-_=+[]{}';
  if (!pool) pool = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const arr = new Uint32Array(len);
  crypto.getRandomValues(arr);
  return Array.from(arr, (n) => pool[n % pool.length]).join('');
}

export const ToolPasswordCrypto: React.FC = () => {
  const [len, setLen] = useState(16);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [nums, setNums] = useState(true);
  const [syms, setSyms] = useState(true);
  const [pwd, setPwd] = useState(() => genPassword(16, true, true, true, true));
  const [copied, setCopied] = useState(false);

  // Codec
  const [input, setInput] = useState('Hello Campus Hub 2026');
  const [output, setOutput] = useState('');

  const regenerate = () => setPwd(genPassword(len, upper, lower, nums, syms));

  const strength =
    (len >= 12 ? 1 : 0) + (upper ? 1 : 0) + (lower ? 1 : 0) + (nums ? 1 : 0) + (syms ? 1 : 0);

  const copy = (txt: string) => {
    navigator.clipboard.writeText(txt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  const toBase64 = () => {
    try {
      setOutput(btoa(unescape(encodeURIComponent(input))));
    } catch {
      setOutput('编码失败');
    }
  };

  const fromBase64 = () => {
    try {
      setOutput(decodeURIComponent(escape(atob(input.trim()))));
    } catch {
      setOutput('无效的 Base64 字符串');
    }
  };

  const toMorse = () => {
    setOutput(
      input
        .toUpperCase()
        .split('')
        .map((ch) => (ch === ' ' ? '/' : MORSE[ch] || ch))
        .join(' ')
    );
  };

  const fromMorse = () => {
    setOutput(
      input
        .trim()
        .split(' ')
        .map((tok) => (tok === '/' ? ' ' : MORSE_REV[tok] || tok))
        .join('')
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Password Generator */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base">🔐 安全随机密码生成器</h3>
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${
              strength >= 4
                ? 'bg-emerald-500/15 text-emerald-500'
                : strength >= 3
                ? 'bg-amber-500/15 text-amber-500'
                : 'bg-rose-500/15 text-rose-500'
            }`}
          >
            强度：{strength >= 4 ? '极强' : strength >= 3 ? '中等' : '偏弱'}
          </span>
        </div>

        <div className="flex items-center gap-2 p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
          <code className="flex-1 text-lg font-mono font-bold break-all select-all">{pwd}</code>
          <button
            onClick={() => copy(pwd)}
            className="p-2 rounded-xl bg-slate-800 cursor-pointer"
            title="复制密码"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
          </button>
          <button
            onClick={regenerate}
            className="px-3.5 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> 重新生成
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="flex items-center gap-2">
            <span>长度：{len}</span>
            <input
              type="range"
              min={6}
              max={32}
              value={len}
              onChange={(e) => {
                const v = Number(e.target.value);
                setLen(v);
                setPwd(genPassword(v, upper, lower, nums, syms));
              }}
              className="w-28 accent-zinc-900 dark:accent-zinc-100"
            />
          </label>
          {[
            { label: '大写 A-Z', val: upper, set: setUpper },
            { label: '小写 a-z', val: lower, set: setLower },
            { label: '数字 0-9', val: nums, set: setNums },
            { label: '符号 !@#', val: syms, set: setSyms },
          ].map((opt) => (
            <label key={opt.label} className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={opt.val}
                onChange={(e) => opt.set(e.target.checked)}
              />
              {opt.label}
            </label>
          ))}
        </div>
      </div>

      {/* Text Codec */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <h3 className="font-bold text-base">🧩 文本编解码（Base64 / URL / 摩斯电码）</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <textarea
            rows={5}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="输入待处理文本..."
            className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-sm font-mono outline-none"
          />
          <textarea
            rows={5}
            readOnly
            value={output}
            placeholder="转换结果会显示在这里..."
            className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-sm font-mono outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={toBase64} className="px-3.5 py-2 rounded-xl bg-slate-800 text-xs font-semibold cursor-pointer">Base64 编码</button>
          <button onClick={fromBase64} className="px-3.5 py-2 rounded-xl bg-slate-800 text-xs font-semibold cursor-pointer">Base64 解码</button>
          <button onClick={() => setOutput(encodeURIComponent(input))} className="px-3.5 py-2 rounded-xl bg-slate-800 text-xs font-semibold cursor-pointer">URL 编码</button>
          <button onClick={() => { try { setOutput(decodeURIComponent(input)); } catch { setOutput('解码失败'); } }} className="px-3.5 py-2 rounded-xl bg-slate-800 text-xs font-semibold cursor-pointer">URL 解码</button>
          <button onClick={toMorse} className="px-3.5 py-2 rounded-xl bg-slate-800 text-xs font-semibold cursor-pointer">转摩斯电码</button>
          <button onClick={fromMorse} className="px-3.5 py-2 rounded-xl bg-slate-800 text-xs font-semibold cursor-pointer">摩斯电码解码</button>
        </div>
      </div>
    </div>
  );
};
