import React, { useState } from 'react';
import { Check, Copy, Sparkles } from 'lucide-react';

const REPLACEMENTS: [string, string][] = [
  ['很多', '诸多 / 大量'],
  ['非常好', '具有显著优势 / 表现优异'],
  ['越来越', '日益 / 逐步呈现……趋势'],
  ['因为', '鉴于 / 归因于'],
  ['所以', '综上所述 / 因此'],
  ['发现', '观察到 / 揭示了'],
  ['用了', '采用了 / 引入了'],
  ['解决', '有效缓解 / 攻克'],
  ['说明', '充分表明 / 佐证了'],
  ['大概', '约为 / 在一定程度上'],
];

const TEMPLATES = [
  {
    section: '引言 · 研究背景',
    zh: '近年来，随着……的快速发展，……问题日益受到学术界与工业界的广泛关注。然而，现有研究在……方面仍存在明显不足。',
    en: 'In recent years, with the rapid advancement of ..., the issue of ... has attracted widespread attention. However, existing studies still suffer from limitations in ...',
  },
  {
    section: '方法 · 提出方案',
    zh: '针对上述挑战，本文提出了一种基于……的改进方法。该方法通过引入……机制，在保持计算效率的同时显著提升了模型的鲁棒性。',
    en: 'To address the aforementioned challenges, this paper proposes an improved approach based on ... By introducing ..., the proposed method significantly enhances robustness while maintaining efficiency.',
  },
  {
    section: '实验 · 结果分析',
    zh: '实验结果表明，在公开数据集上，本文方法相较于基线模型在准确率与 F1 分数上分别提升了 X% 与 Y%，验证了各模块的有效性。',
    en: 'Experimental results demonstrate that our method outperforms baseline models by X% in accuracy and Y% in F1-score on public benchmarks, validating the effectiveness of each component.',
  },
  {
    section: '结论 · 未来展望',
    zh: '本文系统性地探讨了……问题，并通过充分的实证实验验证了所提方案的可行性。未来工作将进一步探索该方法在更复杂场景下的泛化能力。',
    en: 'This study systematically investigates ... and validates the feasibility of our framework through extensive experiments. Future work will explore its generalization under more complex scenarios.',
  },
];

export const CampusPaperHelper: React.FC = () => {
  const [draft, setDraft] = useState('近年来很多学者发现这个问题非常好解决，因为他们用了新的算法，所以效果越来越好，说明这个方法大概是可行的。');
  const [copied, setCopied] = useState('');

  const foundHits = REPLACEMENTS.filter(([informal]) => {
    if (informal === '用了') return /(?<!采)用了/.test(draft);
    return draft.includes(informal);
  });

  const autoPolish = () => {
    let next = draft;
    REPLACEMENTS.forEach(([informal, formal]) => {
      const target = formal.split(' / ')[0];
      if (informal === '用了') {
        next = next.replace(/(?<!采)用了/g, target);
      } else {
        next = next.split(informal).join(target);
      }
    });
    setDraft(next);
  };

  const copy = (txt: string) => {
    navigator.clipboard.writeText(txt);
    setCopied(txt);
    setTimeout(() => setCopied(''), 1200);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Informal -> Academic Helper */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base">✍️ 论文口语化检测 & 学术书面语替换</h3>
            <p className="text-xs text-slate-400 mt-0.5">粘贴初稿段落，自动检测口语化表达并给出学术替换建议</p>
          </div>
          <button
            onClick={autoPolish}
            className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" /> 一键替换为书面语
          </button>
        </div>

        <textarea
          rows={4}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-sm outline-none leading-relaxed"
        />

        <div className="flex flex-wrap gap-2">
          {foundHits.length === 0 ? (
            <span className="text-xs text-emerald-500 font-semibold">✅ 未检测到常见口语化词汇，表达较为规范！</span>
          ) : (
            foundHits.map(([inf, form]) => (
              <span key={inf} className="px-3 py-1 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs">
                「{inf}」→ 建议改为 <strong>{form}</strong>
              </span>
            ))
          )}
        </div>
      </div>

      {/* Bilingual Academic Templates */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <h3 className="font-bold text-base">📑 论文高频中英双语句型模板（点击一键复制）</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TEMPLATES.map((t) => (
            <div key={t.section} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="text-xs font-bold text-blue-600 dark:text-blue-400">{t.section}</div>
              <div className="space-y-2 text-xs leading-relaxed">
                <div className="flex items-start justify-between gap-2">
                  <p>{t.zh}</p>
                  <button onClick={() => copy(t.zh)} className="p-1.5 rounded-lg bg-slate-800 shrink-0 cursor-pointer" title="复制中文">
                    {copied === t.zh ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <div className="flex items-start justify-between gap-2 pt-2 border-t border-slate-800 text-slate-400">
                  <p>{t.en}</p>
                  <button onClick={() => copy(t.en)} className="p-1.5 rounded-lg bg-slate-800 shrink-0 cursor-pointer" title="复制英文">
                    {copied === t.en ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
