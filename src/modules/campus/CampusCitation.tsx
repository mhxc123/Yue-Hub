import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const LATEX_SNIPPETS = [
  { label: '分数', code: '\\frac{a}{b}' },
  { label: '根号', code: '\\sqrt{x^2 + y^2}' },
  { label: '求和', code: '\\sum_{i=1}^{n} x_i' },
  { label: '定积分', code: '\\int_{a}^{b} f(x)\\,dx' },
  { label: '极限', code: '\\lim_{x \\to \\infty} \\frac{1}{x} = 0' },
  { label: '偏导数', code: '\\frac{\\partial f}{\\partial x}' },
  { label: '2×2 矩阵', code: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}' },
  { label: '属于 / 子集', code: 'x \\in A \\subseteq B' },
  { label: '希腊字母', code: '\\alpha, \\beta, \\gamma, \\theta, \\lambda, \\sigma, \\Omega' },
  { label: '不等号', code: '\\leq, \\geq, \\neq, \\approx' },
];

export const CampusCitation: React.FC = () => {
  const { darkMode } = useApp();
  const [author, setAuthor] = useState('张三, 李四');
  const [title, setTitle] = useState('基于深度学习的校园智能助手设计与实现');
  const [journal, setJournal] = useState('计算机应用研究');
  const [year, setYear] = useState('2026');
  const [volume, setVolume] = useState('43(5)');
  const [pages, setPages] = useState('102-108');
  const [copied, setCopied] = useState('');

  const gbt = `${author}. ${title}[J]. ${journal}, ${year}, ${volume}: ${pages}.`;
  const apa = `${author} (${year}). ${title}. ${journal}, ${volume}, ${pages}.`;
  const mla = `${author}. "${title}." ${journal}, vol. ${volume}, ${year}, pp. ${pages}.`;

  const copy = (txt: string) => {
    navigator.clipboard.writeText(txt);
    setCopied(txt);
    setTimeout(() => setCopied(''), 1400);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className={`p-6 rounded-3xl border space-y-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <h3 className="font-bold text-base">📚 论文参考文献一键生成</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { label: '作者（多人用逗号隔开）', val: author, set: setAuthor },
            { label: '文章标题', val: title, set: setTitle },
            { label: '期刊 / 会议名称', val: journal, set: setJournal },
            { label: '发表年份', val: year, set: setYear },
            { label: '卷(期)', val: volume, set: setVolume },
            { label: '起止页码', val: pages, set: setPages },
          ].map((f) => (
            <div key={f.label}>
              <label className="text-xs text-slate-400">{f.label}</label>
              <input
                value={f.val}
                onChange={(e) => f.set(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm outline-none"
              />
            </div>
          ))}
        </div>

        <div className="space-y-3 pt-2">
          {[
            { name: '国标 GB/T 7714（国内毕设最常用）', text: gbt },
            { name: 'APA 格式（社科/外文常用）', text: apa },
            { name: 'MLA 格式（人文/语言常用）', text: mla },
          ].map((item) => (
            <div key={item.name} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-indigo-400">{item.name}</span>
                <button
                  onClick={() => copy(item.text)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-indigo-500 text-white text-xs flex items-center gap-1 cursor-pointer"
                >
                  {copied === item.text ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied === item.text ? '已复制' : '复制'}
                </button>
              </div>
              <p className="text-sm text-slate-200 select-all">{item.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* LaTeX Cheat Sheet */}
      <div className={`p-6 rounded-3xl border space-y-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <h3 className="font-bold text-base">∑ 常用 LaTeX 数学公式速查（点击一键复制）</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {LATEX_SNIPPETS.map((s) => (
            <button
              key={s.label}
              onClick={() => copy(s.code)}
              className="p-3 rounded-2xl bg-slate-950 border border-slate-800 hover:border-indigo-500 flex items-center justify-between gap-2 text-left cursor-pointer transition-colors"
            >
              <div className="min-w-0">
                <div className="text-xs text-slate-400">{s.label}</div>
                <div className="text-xs font-mono text-cyan-300 truncate mt-0.5">{s.code}</div>
              </div>
              {copied === s.code ? <Check className="w-4 h-4 text-emerald-400 shrink-0" /> : <Copy className="w-4 h-4 text-slate-500 shrink-0" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
