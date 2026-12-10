import React, { useState } from 'react';
import { Check, Copy, Plus, Minus } from 'lucide-react';

export const ToolLatexTable: React.FC = () => {
  const [caption, setCaption] = useState('不同模型在测试集上的性能对比');
  const [grid, setGrid] = useState<string[][]>([
    ['模型名称', '准确率 (%)', 'F1 分数', '推理耗时 (ms)'],
    ['Baseline CNN', '86.4', '0.852', '12.3'],
    ['ResNet-50', '91.2', '0.908', '18.7'],
    ['Ours (改进)', '94.6', '0.941', '14.1'],
  ]);
  const [copied, setCopied] = useState('');

  const cols = grid[0]?.length || 1;
  const addRow = () => setGrid([...grid, Array(cols).fill('')]);
  const delRow = () => grid.length > 2 && setGrid(grid.slice(0, -1));
  const addCol = () => setGrid(grid.map((r) => [...r, '']));
  const delCol = () => cols > 2 && setGrid(grid.map((r) => r.slice(0, -1)));

  const latexCode = [
    '\\begin{table}[htbp]',
    '  \\centering',
    `  \\caption{${caption}}`,
    `  \\begin{tabular}{${'c'.repeat(cols)}}`,
    '    \\toprule',
    `    ${grid[0].join(' & ')} \\\\`,
    '    \\midrule',
    ...grid.slice(1).map((row) => `    ${row.join(' & ')} \\\\`),
    '    \\bottomrule',
    '  \\end{tabular}',
    '\\end{table}',
  ].join('\n');

  const mdCode = [
    `| ${grid[0].join(' | ')} |`,
    `| ${Array(cols).fill('---').join(' | ')} |`,
    ...grid.slice(1).map((row) => `| ${row.join(' | ')} |`),
  ].join('\n');

  const copy = (txt: string, tag: string) => {
    navigator.clipboard.writeText(txt);
    setCopied(tag);
    setTimeout(() => setCopied(''), 1400);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex-1 min-w-[220px]">
            <label className="text-xs text-slate-400">论文表格标题（Caption）</label>
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2 pt-4">
            <button onClick={addRow} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer"><Plus className="w-3.5 h-3.5" /> 加一行</button>
            <button onClick={delRow} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer"><Minus className="w-3.5 h-3.5" /> 删一行</button>
            <button onClick={addCol} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer"><Plus className="w-3.5 h-3.5" /> 加一列</button>
            <button onClick={delCol} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer"><Minus className="w-3.5 h-3.5" /> 删一列</button>
          </div>
        </div>

        {/* Editable Grid */}
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-1.5">
            <tbody>
              {grid.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (
                    <td key={c}>
                      <input
                        value={cell}
                        onChange={(e) => {
                          const next = grid.map((rw) => [...rw]);
                          next[r][c] = e.target.value;
                          setGrid(next);
                        }}
                        className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                          r === 0
                            ? 'bg-slate-800 border-slate-700 font-bold'
                            : 'bg-slate-950 border-slate-800'
                        }`}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Generated outputs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">📄 LaTeX 学术三线表代码（需 booktabs 宏包）</span>
            <button
              onClick={() => copy(latexCode, 'latex')}
              className="px-3 py-1 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              {copied === 'latex' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copied === 'latex' ? '已复制' : '复制 LaTeX'}
            </button>
          </div>
          <pre className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs overflow-auto">{latexCode}</pre>
        </div>

        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">📝 Markdown 表格代码</span>
            <button
              onClick={() => copy(mdCode, 'md')}
              className="px-3 py-1 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              {copied === 'md' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copied === 'md' ? '已复制' : '复制 Markdown'}
            </button>
          </div>
          <pre className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs overflow-auto">{mdCode}</pre>
        </div>
      </div>
    </div>
  );
};
