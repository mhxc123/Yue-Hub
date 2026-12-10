import React, { useState, useMemo } from 'react';
import { Search, Copy, Check } from 'lucide-react';

interface UpgradeEntry {
  basic: string;
  category: '动词' | '形容词' | '连接词' | '高频短语';
  upgrades: string[];
  meaning: string;
  example: string;
}

const ENTRIES: UpgradeEntry[] = [
  {
    basic: 'important',
    category: '形容词',
    upgrades: ['crucial', 'indispensable', 'vital', 'paramount', 'of great significance'],
    meaning: '重要的、不可或缺的',
    example: 'Time management plays an indispensable role in academic success.',
  },
  {
    basic: 'think / believe',
    category: '动词',
    upgrades: ['contend', 'maintain', 'assert', 'be firmly convinced that', 'hold the view that'],
    meaning: '认为、主张、坚信',
    example: 'A growing number of educators contend that AI should assist rather than replace learning.',
  },
  {
    basic: 'good / great',
    category: '形容词',
    upgrades: ['beneficial', 'favorable', 'remarkable', 'constructive', 'rewarding'],
    meaning: '有益的、显著的、有收获的',
    example: 'Participating in volunteer work is a profoundly rewarding experience for undergraduates.',
  },
  {
    basic: 'bad / harmful',
    category: '形容词',
    upgrades: ['detrimental', 'adverse', 'unfavorable', 'counterproductive'],
    meaning: '有害的、不利的、适得其反的',
    example: 'Excessive screen time before sleep has a detrimental impact on memory consolidation.',
  },
  {
    basic: 'many / a lot of',
    category: '高频短语',
    upgrades: ['a multitude of', 'numerous', 'a wide array of', 'substantial', 'abundant'],
    meaning: '大量的、众多的',
    example: 'Modern campuses provide students with a wide array of digital learning resources.',
  },
  {
    basic: 'improve / make better',
    category: '动词',
    upgrades: ['enhance', 'foster', 'elevate', 'optimize', 'strengthen'],
    meaning: '提升、促进、优化',
    example: 'Regular mock exams can markedly enhance candidates’ confidence and accuracy.',
  },
  {
    basic: 'solve / deal with',
    category: '动词',
    upgrades: ['address', 'tackle', 'resolve', 'mitigate', 'cope with'],
    meaning: '解决、应对、缓解',
    example: 'Effective policies are urgently required to tackle urban traffic congestion.',
  },
  {
    basic: 'cause / lead to',
    category: '动词',
    upgrades: ['give rise to', 'trigger', 'contribute to', 'result in', 'bring about'],
    meaning: '引发、导致、促成',
    example: 'Chronic procrastination often gives rise to unnecessary anxiety before finals.',
  },
  {
    basic: 'but / however',
    category: '连接词',
    upgrades: ['nevertheless', 'nonetheless', 'conversely', 'by contrast', 'on the contrary'],
    meaning: '然而、相反地',
    example: 'Online courses offer flexibility; nevertheless, they demand higher self-discipline.',
  },
  {
    basic: 'so / therefore',
    category: '连接词',
    upgrades: ['consequently', 'accordingly', 'hence', 'as a consequence', 'thus'],
    meaning: '因此、结果是',
    example: 'She maintained a consistent study schedule; consequently, she earned a top scholarship.',
  },
  {
    basic: 'more and more',
    category: '高频短语',
    upgrades: ['an increasing number of', 'a growing proportion of', 'increasingly prevalent'],
    meaning: '越来越多的、日益普遍的',
    example: 'An increasing number of graduates are opting for interdisciplinary careers.',
  },
  {
    basic: 'very / really',
    category: '形容词',
    upgrades: ['exceedingly', 'remarkably', 'profoundly', 'considerably', 'substantially'],
    meaning: '极其、显著地、深刻地',
    example: 'The newly introduced library system is considerably more efficient than before.',
  },
];

const CATEGORIES = ['全部', '动词', '形容词', '连接词', '高频短语'] as const;

export const CampusWritingDict: React.FC = () => {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>('全部');
  const [copiedWord, setCopiedWord] = useState('');

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ENTRIES.filter((e) => {
      if (cat !== '全部' && e.category !== cat) return false;
      if (!q) return true;
      return (
        e.basic.toLowerCase().includes(q) ||
        e.meaning.includes(q) ||
        e.upgrades.some((u) => u.toLowerCase().includes(q))
      );
    });
  }, [query, cat]);

  const copyText = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedWord(text);
    window.setTimeout(() => setCopiedWord(''), 1200);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">📖 英语写作高分替换词库</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          四六级 / 考研英语作文提分利器：搜普通基础词，一键替换为地道学术高分表达与范例句
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-3.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="输入基础词（如 important / think / many）或中文释义..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                cat === c
                  ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'bg-zinc-50 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {list.map((item) => (
          <div
            key={item.basic}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs line-through text-zinc-400 font-mono">{item.basic}</span>
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">{item.meaning}</span>
              </div>
              <span className="text-[11px] px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-500">
                {item.category}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {item.upgrades.map((u) => (
                <button
                  key={u}
                  onClick={() => copyText(u)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-medium hover:bg-emerald-100 transition"
                  title="点击复制"
                >
                  {u}
                  {copiedWord === u ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3 opacity-50" />}
                </button>
              ))}
            </div>

            <p className="text-xs text-zinc-500 dark:text-zinc-400 italic leading-relaxed border-t border-zinc-100 dark:border-zinc-800 pt-2">
              {item.example}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
