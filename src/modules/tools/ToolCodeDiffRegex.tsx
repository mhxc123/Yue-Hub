import React, { useState } from 'react';

const REGEX_PRESETS = [
  { name: '手机号', pattern: '1[3-9]\\d{9}' },
  { name: '电子邮箱', pattern: '[\\w.-]+@[\\w.-]+\\.\\w+' },
  { name: '网址 URL', pattern: 'https?://[^\\s]+' },
  { name: '日期 YYYY-MM-DD', pattern: '\\d{4}-\\d{2}-\\d{2}' },
  { name: '中文汉字', pattern: '[\\u4e00-\\u9fa5]+' },
];

export const ToolCodeDiffRegex: React.FC = () => {
  const [tab, setTab] = useState<'diff' | 'regex'>('diff');

  // Diff state
  const [leftText, setLeftText] = useState('第一章 绪论\n本文提出了一种基于传统方法的校园助手。\n实验结果表明效率提升了 20%。\n未来将考虑增加移动端适配。');
  const [rightText, setRightText] = useState('第一章 绪论\n本文提出了一种基于纯前端架构的校园百宝箱平台。\n实验结果表明效率提升了 45%，且完全离线可用。\n未来将考虑增加移动端适配。\n致谢：感谢指导老师的建议。');

  // Regex state
  const [pattern, setPattern] = useState('[\\w.-]+@[\\w.-]+\\.\\w+');
  const [flags, setFlags] = useState('g');
  const [sample, setSample] = useState('联系邮箱：alice@campus.edu.cn，备用 bob_2026@gmail.com，官网 https://campushub.local，电话 13812345678。');

  const leftLines = leftText.split('\n');
  const rightLines = rightText.split('\n');
  const maxLines = Math.max(leftLines.length, rightLines.length);

  let regexMatches: string[] = [];
  let regexErr = '';
  try {
    if (pattern) {
      const re = new RegExp(pattern, flags.includes('g') ? flags : flags + 'g');
      regexMatches = Array.from(sample.matchAll(re), (m) => m[0]);
    }
  } catch (e) {
    regexErr = e instanceof Error ? e.message : '正则表达式语法错误';
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex gap-2">
        <button
          onClick={() => setTab('diff')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
            tab === 'diff' ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
          }`}
        >
          🔍 文本 / 论文逐行对比 (Diff)
        </button>
        <button
          onClick={() => setTab('regex')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
            tab === 'regex' ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
          }`}
        >
          ⚡ 正则表达式实时测试
        </button>
      </div>

      {tab === 'diff' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400">原版本（V1）</label>
              <textarea
                rows={6}
                value={leftText}
                onChange={(e) => setLeftText(e.target.value)}
                className="w-full mt-1 p-3 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400">修改版（V2）</label>
              <textarea
                rows={6}
                value={rightText}
                onChange={(e) => setRightText(e.target.value)}
                className="w-full mt-1 p-3 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs outline-none"
              />
            </div>
          </div>

          <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-1.5 font-mono text-xs overflow-x-auto">
            <div className="text-slate-400 font-sans font-semibold mb-2">差异对比结果（红=改动/删除，绿=新增/修改后）：</div>
            {Array.from({ length: maxLines }, (_, i) => {
              const l = leftLines[i] ?? '';
              const r = rightLines[i] ?? '';
              const same = l === r;
              return (
                <div key={i} className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div className={`px-3 py-1.5 rounded-lg ${same ? 'bg-slate-950/60' : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'}`}>
                    <span className="opacity-45 mr-2">{i + 1}</span>
                    {l || '∅'}
                  </div>
                  <div className={`px-3 py-1.5 rounded-lg ${same ? 'bg-slate-950/60' : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'}`}>
                    <span className="opacity-45 mr-2">{i + 1}</span>
                    {r || '∅'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {REGEX_PRESETS.map((p) => (
              <button
                key={p.name}
                onClick={() => setPattern(p.pattern)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-semibold cursor-pointer"
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="输入正则表达式..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-sm outline-none"
            />
            <input
              value={flags}
              onChange={(e) => setFlags(e.target.value)}
              placeholder="修饰符"
              className="w-20 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-sm text-center outline-none"
            />
          </div>

          {regexErr && <div className="text-xs text-rose-500">❌ {regexErr}</div>}

          <textarea
            rows={5}
            value={sample}
            onChange={(e) => setSample(e.target.value)}
            className="w-full p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-sm outline-none"
          />

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-400">共匹配到 {regexMatches.length} 处结果：</div>
            <div className="flex flex-wrap gap-2">
              {regexMatches.length === 0 ? (
                <span className="text-xs text-slate-400">暂无匹配项</span>
              ) : (
                regexMatches.map((m, i) => (
                  <span key={i} className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-mono text-xs font-semibold">
                    {m}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
