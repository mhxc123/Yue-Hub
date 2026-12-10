import React, { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

interface ErrorEntry {
  id: string;
  subject: string;
  reason: string;
  question: string;
  solution: string;
  mastered: boolean;
}

const DEFAULT_ERRORS: ErrorEntry[] = [
  {
    id: 'e1',
    subject: '高等数学',
    reason: '概念/公式遗忘',
    question: '洛必达法则使用前忘记验证是否为 0/0 或 ∞/∞ 型未定式',
    solution: '每次求极限先代入判断类型，非未定式直接代入或用等价无穷小替换。',
    mastered: false,
  },
];

export const CampusErrorBook: React.FC = () => {
  const [list, setList] = useState<ErrorEntry[]>(() => loadStorage('campus_errorbook_v1', DEFAULT_ERRORS));
  const [onlyPending, setOnlyPending] = useState(false);

  const [subject, setSubject] = useState('高等数学');
  const [reason, setReason] = useState('概念/公式遗忘');
  const [question, setQuestion] = useState('');
  const [solution, setSolution] = useState('');

  useEffect(() => {
    saveStorage('campus_errorbook_v1', list);
  }, [list]);

  const addError = () => {
    if (!question.trim()) return;
    setList([
      {
        id: `err-${Date.now()}`,
        subject: subject.trim() || '专业课',
        reason,
        question: question.trim(),
        solution: solution.trim() || '待补充解析',
        mastered: false,
      },
      ...list,
    ]);
    setQuestion('');
    setSolution('');
  };

  const toggleMastered = (id: string) =>
    setList((prev) => prev.map((e) => (e.id === id ? { ...e, mastered: !e.mastered } : e)));

  const remove = (id: string) => setList((prev) => prev.filter((e) => e.id !== id));

  const visible = onlyPending ? list.filter((e) => !e.mastered) : list;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">❌ 轻量期末电子错题本</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            随手记录高数、线代、专业课易错点与正确解法，考前只刷“未攻克”错题效率翻倍
          </p>
        </div>
        <button
          onClick={() => setOnlyPending((v) => !v)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
            onlyPending
              ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
              : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
          }`}
        >
          {onlyPending ? '当前：仅看未攻克' : '当前：显示全部错题'}
        </button>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="科目（如：概率论 / 数据结构）"
            className="text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          >
            {['概念/公式遗忘', '计算粗心失误', '审题条件漏看', '解题思路卡壳'].map((r) => (
              <option key={r} value={r}>
                错因：{r}
              </option>
            ))}
          </select>
        </div>
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="题干关键词或易错坑点..."
          className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
        />
        <div className="flex gap-2">
          <input
            value={solution}
            onChange={(e) => setSolution(e.target.value)}
            placeholder="正确思路 / 避坑总结..."
            className="flex-1 text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
          <button
            onClick={addError}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium shrink-0"
          >
            <Plus className="w-3.5 h-3.5" /> 录入错题
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {visible.map((e) => (
          <div
            key={e.id}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200">
                  {e.subject}
                </span>
                <span className="text-[11px] text-rose-600 dark:text-rose-400">{e.reason}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleMastered(e.id)}
                  className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg ${
                    e.mastered
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                      : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
                  }`}
                >
                  {e.mastered ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                  {e.mastered ? '已攻克' : '标记攻克'}
                </button>
                <button onClick={() => remove(e.id)} className="text-zinc-400 hover:text-rose-500">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{e.question}</div>
            <div className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50/60 dark:bg-emerald-500/10 rounded-lg p-2.5">
              ✅ 解法与复盘：{e.solution}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
