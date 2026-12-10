import React, { useState } from 'react';
import { Copy, Check, Sparkles, Trash2 } from 'lucide-react';

const SAMPLE = `从PDF里复制论文文字时，经常会出现莫名其妙的
硬换行和多余   空格，导致粘贴到Word里排版
非常难看！
同时中英文混排比如React和TypeScript没有空格也会显得拥挤。

重复的一行文字
重复的一行文字`;

export const ToolTextClean: React.FC = () => {
  const [text, setText] = useState(SAMPLE);
  const [copied, setCopied] = useState(false);

  const actions: { label: string; fn: (s: string) => string }[] = [
    {
      label: '去 PDF 乱换行',
      fn: (s) =>
        s
          .replace(/([a-zA-Z0-9])-\r?\n([a-zA-Z0-9])/g, '$1$2')
          .replace(/(?<!\n)\r?\n(?!\n)/g, '')
          .replace(/[ \t]{2,}/g, ' '),
    },
    {
      label: '中英文自动加空格',
      fn: (s) =>
        s
          .replace(/([\u4e00-\u9fa5])([A-Za-z0-9])/g, '$1 $2')
          .replace(/([A-Za-z0-9])([\u4e00-\u9fa5])/g, '$1 $2'),
    },
    {
      label: '去除多余空格',
      fn: (s) =>
        s
          .split(/\r?\n/)
          .map((l) => l.trim().replace(/[ \t]{2,}/g, ' '))
          .join('\n'),
    },
    {
      label: '去除空白行',
      fn: (s) =>
        s
          .split(/\r?\n/)
          .filter((l) => l.trim() !== '')
          .join('\n'),
    },
    {
      label: '按行去重',
      fn: (s) => Array.from(new Set(s.split(/\r?\n/))).join('\n'),
    },
    {
      label: '英文标点转中文标点',
      fn: (s) =>
        s
          .replace(/,/g, '，')
          .replace(/;/g, '；')
          .replace(/\?/g, '？')
          .replace(/!/g, '！'),
    },
  ];

  const copyText = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🧹 论文 / PDF 复制文本清洗箱</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            专治从 PDF / 知网 / 网页复制文字产生的乱换行、多余空格、重复行与中英排版拥挤
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={copyText}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? '已复制' : '复制清洗结果'}
          </button>
          <button
            onClick={() => setText('')}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-600 dark:text-zinc-300"
          >
            <Trash2 className="w-3.5 h-3.5" /> 清空
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {actions.map((a) => (
          <button
            key={a.label}
            onClick={() => setText((prev) => a.fn(prev))}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:border-zinc-400 transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> {a.label}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-2">
        <div className="flex justify-between text-xs text-zinc-500">
          <span>文本编辑区（点击上方任意按钮实时处理）</span>
          <span>
            字符数：{text.length} · 行数：{text ? text.split(/\r?\n/).length : 0}
          </span>
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={14}
          placeholder="在此粘贴从 PDF 或网页复制过来的凌乱文本..."
          className="w-full text-sm leading-relaxed bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-zinc-400"
        />
      </div>
    </div>
  );
};
