import React, { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

const MOODS = [
  { emoji: '☀️', label: '元气满满' },
  { emoji: '🌤️', label: '平静顺心' },
  { emoji: '🌧️', label: '有点焦虑' },
  { emoji: '😴', label: '早八困倦' },
  { emoji: '🔥', label: '干劲十足' },
];

interface MoodEntry {
  id: string;
  date: string;
  emoji: string;
  label: string;
  text: string;
}

export const CampusMoodJournal: React.FC = () => {
  const [entries, setEntries] = useState<MoodEntry[]>(() => loadStorage('campus_mood_v1', []));
  const [moodIdx, setMoodIdx] = useState(0);
  const [text, setText] = useState('');

  useEffect(() => {
    saveStorage('campus_mood_v1', entries);
  }, [entries]);

  const saveEntry = () => {
    if (!text.trim()) return;
    const m = MOODS[moodIdx];
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setEntries([{ id: `md-${Date.now()}`, date, emoji: m.emoji, label: m.label, text: text.trim() }, ...entries]);
    setText('');
  };

  const remove = (id: string) => setEntries((prev) => prev.filter((e) => e.id !== id));

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🌤️ 校园情绪树洞 & 每日小确幸</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          100% 私密保存在你的本地浏览器，记录今天值得开心的三件小事或悄悄吐槽，照顾好自己的情绪
        </p>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          {MOODS.map((m, idx) => (
            <button
              key={m.label}
              onClick={() => setMoodIdx(idx)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                moodIdx === idx
                  ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'bg-zinc-50 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
              }`}
            >
              {m.emoji} {m.label}
            </button>
          ))}
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={4}
          placeholder="写下今天发生的小确幸、学习突破，或者想对自己说的话..."
          className="w-full text-sm p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
        />

        <div className="flex justify-end">
          <button
            onClick={saveEntry}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" /> 放进树洞保存
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {entries.length === 0 ? (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 text-center text-xs text-zinc-400">
            还没有日记记录，写下今天的第一件开心事吧 ☀️
          </div>
        ) : (
          entries.map((e) => (
            <div
              key={e.id}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-2"
            >
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                  {e.emoji} {e.label} · {e.date}
                </span>
                <button onClick={() => remove(e.id)} className="text-zinc-400 hover:text-rose-500">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-sm text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap leading-relaxed">{e.text}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
