import React, { useState, useEffect } from 'react';
import { Shuffle, Play, Pause, RotateCcw, Save } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

interface QaItem {
  id: string;
  tag: string;
  question: string;
  tip: string;
}

const QUESTIONS: QaItem[] = [
  {
    id: 'q1',
    tag: '必考开场',
    question: '请用 1~2 分钟做一个简短的自我介绍。',
    tip: '公式：教育背景 + 核心技能/实习经历 + 1个量化成果 + 为什么匹配该岗位。',
  },
  {
    id: 'q2',
    tag: 'STAR 项目',
    question: '讲一个你最有成就感的项目或校园活动经历？',
    tip: '用 STAR 法则：背景(S) → 你的职责(T) → 你采取的关键行动(A) → 量化结果(R)。',
  },
  {
    id: 'q3',
    tag: '团队协作',
    question: '在小组合作中，如果和队友意见严重分歧你会怎么处理？',
    tip: '强调“对事不对人”：先倾听对方诉求，用数据/方案对比寻找共识，推动落地。',
  },
  {
    id: 'q4',
    tag: '抗压复盘',
    question: '分享一次你遇到挫折或时间非常紧张（赶 DDL）的经历？',
    tip: '重点不在惨，而在“如何拆分优先级、及时沟通止损、事后复盘沉淀”。',
  },
  {
    id: 'q5',
    tag: '自我认知',
    question: '你认为自己最大的优点和需要改进的缺点分别是什么？',
    tip: '优点要配具体例子；缺点选真实但非致命项，并说明你正在如何改进。',
  },
  {
    id: 'q6',
    tag: '反问环节',
    question: '面试最后，你有什么问题想问面试官的吗？',
    tip: '推荐问：团队目前的核心业务挑战、实习生/新人前 3 个月的成长预期。',
  },
];

export const CampusInterview: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const [notes, setNotes] = useState<Record<string, string>>(() =>
    loadStorage('campus_interview_notes_v1', {})
  );
  const [timer, setTimer] = useState(120);
  const [running, setRunning] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const current = QUESTIONS[idx];

  useEffect(() => {
    if (!running) return;
    if (timer <= 0) {
      setRunning(false);
      return;
    }
    const id = window.setTimeout(() => setTimer((t) => t - 1), 1000);
    return () => window.clearTimeout(id);
  }, [running, timer]);

  const updateNote = (val: string) => {
    const next = { ...notes, [current.id]: val };
    setNotes(next);
    saveStorage('campus_interview_notes_v1', next);
  };

  const randomPick = () => {
    let next = Math.floor(Math.random() * QUESTIONS.length);
    if (next === idx && QUESTIONS.length > 1) next = (idx + 1) % QUESTIONS.length;
    setIdx(next);
    setRunning(false);
    setTimer(120);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🎙️ 秋招 / 实习面试 STAR 题库</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            高频 HR 与行为面试题演练：支持 2 分钟倒计时模拟口述 + 个人逐字稿自动本地保存
          </p>
        </div>
        <button
          onClick={randomPick}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
        >
          <Shuffle className="w-3.5 h-3.5" /> 随机抽题模拟
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Question list */}
        <div className="lg:col-span-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-3 space-y-1.5">
          {QUESTIONS.map((q, i) => (
            <button
              key={q.id}
              onClick={() => {
                setIdx(i);
                setRunning(false);
                setTimer(120);
              }}
              className={`w-full text-left p-2.5 rounded-xl transition ${
                idx === i
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
              }`}
            >
              <div className="text-[10px] opacity-70">{q.tag}</div>
              <div className="text-xs font-medium line-clamp-2 mt-0.5">{q.question}</div>
            </button>
          ))}
        </div>

        {/* Practice Panel */}
        <div className="lg:col-span-8 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-medium">
              {current.tag}
            </span>
            <div className="flex items-center gap-2">
              <span className={`font-mono text-sm font-bold tabular-nums ${timer <= 20 ? 'text-rose-600' : 'text-zinc-900 dark:text-zinc-100'}`}>
                {Math.floor(timer / 60)}:{String(timer % 60).padStart(2, '0')}
              </span>
              <button
                onClick={() => setRunning((r) => !r)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs"
              >
                {running ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                {running ? '暂停' : '计时口述'}
              </button>
              <button
                onClick={() => {
                  setRunning(false);
                  setTimer(120);
                }}
                className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
            {current.question}
          </h3>

          <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/20 text-xs text-amber-900 dark:text-amber-200">
            💡 答题思路：{current.tip}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-zinc-500">你的 STAR 答题草稿（自动保存）</label>
              <button
                onClick={() => {
                  saveStorage('campus_interview_notes_v1', notes);
                  setSavedToast(true);
                  window.setTimeout(() => setSavedToast(false), 1200);
                }}
                className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400"
              >
                <Save className="w-3.5 h-3.5" /> {savedToast ? '已保存' : '保存'}
              </button>
            </div>
            <textarea
              value={notes[current.id] || ''}
              onChange={(e) => updateNote(e.target.value)}
              rows={8}
              placeholder={'S (背景)：...\nT (任务)：...\nA (行动)：...\nR (量化结果)：...'}
              className="w-full text-xs leading-relaxed p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
