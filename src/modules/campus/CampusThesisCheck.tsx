import React, { useState, useEffect } from 'react';
import { CheckSquare, Square, Plus, RotateCcw } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

interface CheckItem {
  id: string;
  group: string;
  text: string;
  done: boolean;
}

const DEFAULT_ITEMS: CheckItem[] = [
  { id: 't1', group: '封面与前置', text: '封面题目、学院、专业、学号、指导教师职称核对无误', done: false },
  { id: 't2', group: '封面与前置', text: '中英文摘要字数达标，关键词 3~5 个且中英文一一对应', done: false },
  { id: 't3', group: '封面与前置', text: '目录使用 Word 自动目录生成并已点击「更新整个目录」', done: false },
  { id: 't4', group: '正文排版', text: '正文字体（宋体小四）与英文字体（Times New Roman）统一', done: false },
  { id: 't5', group: '正文排版', text: '段前段后间距、1.5 倍或固定值 20 磅行距、首行缩进 2 字符', done: false },
  { id: 't6', group: '正文排版', text: '页眉奇偶页与章标题一致，正文从第 1 页起用阿拉伯数字编页码', done: false },
  { id: 't7', group: '图表公式', text: '图题置于图下方居中、表题置于表上方居中，编号按章连续', done: false },
  { id: 't8', group: '图表公式', text: '所有表格已规范为学术三线表（无多余竖线），表内字体小一号', done: false },
  { id: 't9', group: '图表公式', text: '数学公式右对齐编号，正文首次提及图表/公式处有文字呼应', done: false },
  { id: 't10', group: '参考文献', text: '参考文献严格符合 GB/T 7714 格式，英文标点与空格统一', done: false },
  { id: 't11', group: '参考文献', text: '正文右上角引用标号 [1] 与文末参考文献序号完全一致', done: false },
  { id: 't12', group: '提交前终审', text: '已去除批注、修订痕迹与 AI 痕迹词，查重率符合学院标准', done: false },
  { id: 't13', group: '提交前终审', text: '导出 PDF 后逐页检查无孤行寡行、无表格跨页断头与乱码', done: false },
];

export const CampusThesisCheck: React.FC = () => {
  const [items, setItems] = useState<CheckItem[]>(() =>
    loadStorage('campus_thesis_check_v1', DEFAULT_ITEMS)
  );
  const [newText, setNewText] = useState('');

  useEffect(() => {
    saveStorage('campus_thesis_check_v1', items);
  }, [items]);

  const toggle = (id: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, done: !it.done } : it)));
  };

  const addCustom = () => {
    if (!newText.trim()) return;
    setItems([
      ...items,
      { id: `custom-${Date.now()}`, group: '本校补充要求', text: newText.trim(), done: false },
    ]);
    setNewText('');
  };

  const resetAll = () => {
    setItems(DEFAULT_ITEMS);
  };

  const doneCount = items.filter((i) => i.done).length;
  const pct = items.length > 0 ? Math.round((doneCount / items.length) * 100) : 0;
  const groups = Array.from(new Set(items.map((i) => i.group)));

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">📑 毕业论文格式自查清单</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            交盲审/定稿前逐条核验一遍，避开导师最常打回的 13 处格式细节，支持补充本校专属要求
          </p>
        </div>
        <button
          onClick={resetAll}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200"
        >
          <RotateCcw className="w-3.5 h-3.5" /> 重置勾选
        </button>
      </div>

      {/* Progress */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-2">
        <div className="flex justify-between text-xs">
          <span className="font-semibold text-zinc-700 dark:text-zinc-200">
            核查完备度：{doneCount} / {items.length} 项
          </span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400">{pct}%</span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
          <div style={{ width: `${pct}%` }} className="h-full bg-emerald-500 rounded-full transition-all" />
        </div>
      </div>

      {/* Groups */}
      <div className="space-y-4">
        {groups.map((g) => (
          <div
            key={g}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-2"
          >
            <div className="text-xs font-bold text-zinc-500 uppercase tracking-wide pb-1 border-b border-zinc-100 dark:border-zinc-800">
              {g}
            </div>
            {items
              .filter((i) => i.group === g)
              .map((it) => (
                <button
                  key={it.id}
                  onClick={() => toggle(it.id)}
                  className="w-full flex items-start gap-2.5 py-1.5 text-left group"
                >
                  {it.done ? (
                    <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-4 h-4 text-zinc-400 group-hover:text-zinc-700 shrink-0 mt-0.5" />
                  )}
                  <span
                    className={`text-xs sm:text-sm leading-relaxed ${
                      it.done
                        ? 'line-through text-zinc-400'
                        : 'text-zinc-800 dark:text-zinc-200'
                    }`}
                  >
                    {it.text}
                  </span>
                </button>
              ))}
          </div>
        ))}
      </div>

      {/* Custom add */}
      <div className="flex gap-2">
        <input
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addCustom()}
          placeholder="补充本校/本院特殊格式要求（回车添加）..."
          className="flex-1 text-xs px-3.5 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
        />
        <button
          onClick={addCustom}
          className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
        >
          <Plus className="w-3.5 h-3.5" /> 添加项
        </button>
      </div>
    </div>
  );
};
