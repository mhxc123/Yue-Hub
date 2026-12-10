import React, { useState } from 'react';
import { Check, Copy, Search } from 'lucide-react';

const ITEMS = [
  // 物理常数
  { cat: '物理常数', name: '真空光速 c', val: '2.99792458e8', unit: 'm/s', note: '精确值 299,792,458 m/s' },
  { cat: '物理常数', name: '普朗克常数 h', val: '6.62607015e-34', unit: 'J·s', note: '量子力学基本常数' },
  { cat: '物理常数', name: '万有引力常数 G', val: '6.67430e-11', unit: 'N·m²/kg²', note: 'F = G m₁m₂ / r²' },
  { cat: '物理常数', name: '元电荷 e', val: '1.602176634e-19', unit: 'C', note: '单个质子/电子电荷量' },
  { cat: '物理常数', name: '玻尔兹曼常数 k_B', val: '1.380649e-23', unit: 'J/K', note: '热力学统计常数' },
  { cat: '物理常数', name: '标准重力加速度 g', val: '9.80665', unit: 'm/s²', note: '常规计算取 9.8' },
  // 化学常数
  { cat: '化学常数', name: '阿伏伽德罗常数 N_A', val: '6.02214076e23', unit: 'mol⁻¹', note: '1 摩尔粒子数' },
  { cat: '化学常数', name: '理想气体常数 R', val: '8.3144626', unit: 'J/(mol·K)', note: 'PV = nRT' },
  { cat: '化学常数', name: '法拉第常数 F', val: '96485.332', unit: 'C/mol', note: '1 mol 电子电荷量' },
  // 高数公式
  { cat: '高数/微积分', name: '泰勒展开 e^x', val: '1 + x + x^2/2! + x^3/3! + o(x^3)', unit: '', note: '考研高数高频等价无穷小' },
  { cat: '高数/微积分', name: '泰勒展开 sin(x)', val: 'x - x^3/3! + x^5/5! + o(x^5)', unit: '', note: 'x → 0 时 sin(x) ~ x' },
  { cat: '高数/微积分', name: '分部积分公式', val: '∫ u dv = uv - ∫ v du', unit: '', note: '反对幂指三优先级' },
  { cat: '高数/微积分', name: '欧拉公式', val: 'e^(iπ) + 1 = 0', unit: '', note: 'e^(iθ) = cosθ + i sinθ' },
  // 概率统计
  { cat: '概率统计', name: '正态分布密度 N(μ,σ²)', val: 'f(x) = 1/(σ√(2π)) * exp(-(x-μ)²/(2σ²))', unit: '', note: '3σ 原则覆盖 99.73%' },
  { cat: '概率统计', name: '贝叶斯公式', val: 'P(A|B) = P(B|A)P(A) / P(B)', unit: '', note: '条件概率与后验推断' },
  { cat: '概率统计', name: '方差计算公式', val: 'D(X) = E(X²) - [E(X)]²', unit: '', note: '概率论最常用化简式' },
];

export const ToolStemRef: React.FC = () => {
  const [cat, setCat] = useState('全部');
  const [q, setQ] = useState('');
  const [copied, setCopied] = useState('');

  const cats = ['全部', '物理常数', '化学常数', '高数/微积分', '概率统计'];
  const filtered = ITEMS.filter((it) => {
    const mc = cat === '全部' || it.cat === cat;
    const mq = !q.trim() || it.name.toLowerCase().includes(q.toLowerCase()) || it.note.toLowerCase().includes(q.toLowerCase());
    return mc && mq;
  });

  const copy = (val: string) => {
    navigator.clipboard.writeText(val);
    setCopied(val);
    setTimeout(() => setCopied(''), 1200);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {cats.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                cat === c ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-60">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="搜索常数或公式..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map((it) => (
          <div key={it.name} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400">{it.cat}</span>
                <span className="font-bold text-sm">{it.name}</span>
              </div>
              <div className="font-mono text-sm font-bold text-blue-600 dark:text-blue-400 break-all">
                {it.val} <span className="text-xs text-slate-400">{it.unit}</span>
              </div>
              <div className="text-xs text-slate-400">{it.note}</div>
            </div>
            <button
              onClick={() => copy(it.val)}
              className="p-2 rounded-xl bg-slate-800 shrink-0 cursor-pointer"
              title="复制数值/公式"
            >
              {copied === it.val ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
