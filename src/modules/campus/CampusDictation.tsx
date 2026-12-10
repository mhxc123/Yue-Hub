import React, { useState } from 'react';
import { Volume2, Eye, EyeOff, ArrowRight, RotateCcw } from 'lucide-react';

interface SentenceItem {
  en: string;
  zh: string;
  level: string;
}

const SENTENCES: SentenceItem[] = [
  {
    level: 'CET-4',
    en: 'Consistent daily practice is the most reliable path to fluency.',
    zh: '每天坚持不懈的练习是通往流利表达最可靠的途径。',
  },
  {
    level: 'CET-4',
    en: 'Universities encourage students to participate in interdisciplinary research.',
    zh: '高校鼓励学生参与跨学科研究。',
  },
  {
    level: 'CET-6',
    en: 'Artificial intelligence is transforming how scholars analyze massive datasets.',
    zh: '人工智能正在改变学者分析海量数据集的方式。',
  },
  {
    level: 'CET-6',
    en: 'Effective communication requires both clarity of thought and active listening.',
    zh: '有效的沟通既需要清晰的思维，也需要积极的倾听。',
  },
  {
    level: '考研英语',
    en: 'Innovation thrives in environments where constructive failure is tolerated.',
    zh: '在能够包容建设性失败的环境中，创新才会蓬勃发展。',
  },
  {
    level: '考研英语',
    en: 'Sustainable development balances economic growth with environmental protection.',
    zh: '可持续发展在经济增长与环境保护之间寻求平衡。',
  },
];

export const CampusDictation: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const [rate, setRate] = useState(0.95);
  const [typed, setTyped] = useState('');
  const [reveal, setReveal] = useState(false);

  const cur = SENTENCES[idx];

  const speak = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(cur.en);
    utter.lang = 'en-US';
    utter.rate = rate;
    window.speechSynthesis.speak(utter);
  };

  const targetWords = cur.en.replace(/[.,!?]/g, '').split(/\s+/);
  const typedWords = typed
    .trim()
    .replace(/[.,!?]/g, '')
    .split(/\s+/)
    .filter(Boolean);

  const correctCount = targetWords.filter(
    (w, i) => typedWords[i]?.toLowerCase() === w.toLowerCase()
  ).length;
  const accuracy = Math.round((correctCount / targetWords.length) * 100);

  const nextSentence = () => {
    setIdx((idx + 1) % SENTENCES.length);
    setTyped('');
    setReveal(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🎧 四六级 / 考研英语精听听写</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            离线英语语音朗读，支持多档语速反复盲听、逐词拼写实时核对与译文对照
          </p>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-medium">
          第 {idx + 1} / {SENTENCES.length} 句 · {cur.level}
        </span>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={speak}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-semibold hover:opacity-90"
          >
            <Volume2 className="w-4 h-4" /> 播放英语朗读
          </button>

          <div className="flex items-center gap-1.5">
            <span className="text-xs text-zinc-500">语速：</span>
            {[0.75, 0.95, 1.15].map((r) => (
              <button
                key={r}
                onClick={() => setRate(r)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                  rate === r
                    ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                    : 'bg-zinc-50 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
                }`}
              >
                {r}x
              </button>
            ))}
          </div>
        </div>

        <textarea
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          rows={3}
          placeholder="听完朗读后在此输入听到的英文句子（忽略大小写与标点自动比对）..."
          className="w-full font-mono text-sm p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-zinc-400"
        />

        {/* Word-by-word live feedback */}
        {typedWords.length > 0 && (
          <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2">
            <div className="flex justify-between text-xs text-zinc-500">
              <span>逐词拼写校对</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                匹配度 {accuracy}% ({correctCount}/{targetWords.length} 词)
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 text-xs font-mono">
              {typedWords.map((w, i) => {
                const ok = targetWords[i]?.toLowerCase() === w.toLowerCase();
                return (
                  <span
                    key={i}
                    className={`px-2 py-0.5 rounded-md ${
                      ok
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300'
                    }`}
                  >
                    {w}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {reveal && (
          <div className="p-4 rounded-xl bg-sky-50/70 dark:bg-sky-500/10 border border-sky-200/80 dark:border-sky-500/30 space-y-1">
            <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{cur.en}</div>
            <div className="text-xs text-zinc-600 dark:text-zinc-400">{cur.zh}</div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex gap-2">
            <button
              onClick={() => setReveal((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-700 dark:text-zinc-200"
            >
              {reveal ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {reveal ? '隐藏原文' : '查看原文与译文'}
            </button>
            <button
              onClick={() => setTyped('')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-600 dark:text-zinc-300"
            >
              <RotateCcw className="w-3.5 h-3.5" /> 清空
            </button>
          </div>
          <button
            onClick={nextSentence}
            className="inline-flex items-center gap-1 px-4 py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
          >
            下一句 <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
