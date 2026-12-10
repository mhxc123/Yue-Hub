import React, { useState } from 'react';
import { Check, Copy, Trash2 } from 'lucide-react';

const SAMPLE_CSV = `学号,姓名,专业,高数成绩,英语成绩
2023001,林星辰,计算机,92,88
2023002,陈思远,软件工程,85,91
2023003,王语嫣,数据科学,96,94
2023002,陈思远,软件工程,85,91`;

export const ToolCsvStudio: React.FC = () => {
  const [raw, setRaw] = useState(SAMPLE_CSV);
  const [filter, setFilter] = useState('');
  const [copied, setCopied] = useState('');

  const rows = raw
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => line.split(',').map((c) => c.trim()));

  const header = rows[0] || [];
  const body = rows.slice(1).filter((r) => !filter.trim() || r.some((c) => c.toLowerCase().includes(filter.toLowerCase())));

  const dedupe = () => {
    const seen = new Set<string>();
    const unique = raw.split('\n').filter((line) => {
      const k = line.trim();
      if (!k || seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    setRaw(unique.join('\n'));
  };

  const toJson = () => {
    const arr = body.map((r) => Object.fromEntries(header.map((h, i) => [h || `col${i}`, r[i] ?? ''])));
    return JSON.stringify(arr, null, 2);
  };

  const toMd = () => {
    if (!header.length) return '';
    return [
      `| ${header.join(' | ')} |`,
      `| ${header.map(() => '---').join(' | ')} |`,
      ...body.map((r) => `| ${header.map((_, i) => r[i] ?? '').join(' | ')} |`),
    ].join('\n');
  };

  const copy = (txt: string, tag: string) => {
    navigator.clipboard.writeText(txt);
    setCopied(tag);
    setTimeout(() => setCopied(''), 1400);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-400">粘贴 CSV 数据（逗号分隔，支持问卷星/实验数据清洗）</span>
          <div className="flex flex-wrap gap-2">
            <button onClick={dedupe} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer">
              <Trash2 className="w-3.5 h-3.5" /> 一键去重行
            </button>
            <button onClick={() => copy(toJson(), 'json')} className="px-3 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1 cursor-pointer">
              {copied === 'json' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />} 复制为 JSON
            </button>
            <button onClick={() => copy(toMd(), 'md')} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer">
              {copied === 'md' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />} 复制为 Markdown 表
            </button>
          </div>
        </div>
        <textarea
          rows={5}
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          className="w-full p-3.5 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs outline-none"
        />
      </div>

      <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold">📊 实时表格预览（共 {body.length} 条记录）</span>
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="输入关键词筛选行..."
            className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs outline-none w-52"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800">
                {header.map((h, i) => (
                  <th key={i} className="py-2 px-3 font-bold text-blue-600 dark:text-blue-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {body.map((r, ri) => (
                <tr key={ri} className="border-b border-slate-800/60">
                  {header.map((_, ci) => (
                    <td key={ci} className="py-2 px-3 font-mono">{r[ci] ?? ''}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
