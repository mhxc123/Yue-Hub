import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';
import { useApp } from '../../context/AppContext';

interface EventItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  color: string;
}

const DEFAULT_EVENTS: EventItem[] = [
  { id: '1', title: '大学英语四六级考试 (CET)', date: '2026-12-12', color: 'from-indigo-500 to-blue-600' },
  { id: '2', title: '全国硕士研究生招生考试', date: '2026-12-20', color: 'from-rose-500 to-pink-600' },
  { id: '3', title: '期末考试周开始', date: '2027-01-05', color: 'from-amber-500 to-orange-600' },
  { id: '4', title: '寒假放假回家 🚄', date: '2027-01-18', color: 'from-emerald-500 to-teal-600' },
];

const COLORS = [
  'from-indigo-500 to-blue-600',
  'from-rose-500 to-pink-600',
  'from-amber-500 to-orange-600',
  'from-emerald-500 to-teal-600',
  'from-violet-500 to-purple-600',
];

export const CampusCountdown: React.FC = () => {
  const { darkMode } = useApp();
  const [events, setEvents] = useState<EventItem[]>(() => loadStorage('countdown_events', DEFAULT_EVENTS));
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('2027-06-15');
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const addEvent = () => {
    if (!title.trim() || !date) return;
    const next = [
      ...events,
      { id: String(Date.now()), title: title.trim(), date, color: COLORS[events.length % COLORS.length] },
    ];
    setEvents(next);
    saveStorage('countdown_events', next);
    setTitle('');
  };

  const removeEvent = (id: string) => {
    const next = events.filter((e) => e.id !== id);
    setEvents(next);
    saveStorage('countdown_events', next);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className={`p-5 rounded-3xl border flex flex-wrap gap-3 items-end ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex-1 min-w-[200px]">
          <label className="text-xs text-slate-400">重要节点 / 考试名称</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例如：教师资格证笔试 / 毕业答辩"
            className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm outline-none"
          />
        </div>
        <div>
          <label className="text-xs text-slate-400">目标日期</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="block mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm outline-none"
          />
        </div>
        <button
          onClick={addEvent}
          className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold text-sm flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> 添加倒计时
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {events.map((ev) => {
          const target = new Date(`${ev.date}T00:00:00`).getTime();
          const diff = target - now;
          const past = diff <= 0;
          const abs = Math.abs(diff);
          const days = Math.floor(abs / 86400000);
          const hours = Math.floor((abs % 86400000) / 3600000);
          const mins = Math.floor((abs % 3600000) / 60000);
          const secs = Math.floor((abs % 60000) / 1000);

          return (
            <div key={ev.id} className={`relative p-6 rounded-3xl bg-gradient-to-br ${ev.color} text-white shadow-xl space-y-3`}>
              <button
                onClick={() => removeEvent(ev.id)}
                className="absolute top-4 right-4 p-1.5 rounded-xl bg-black/20 hover:bg-black/35 cursor-pointer"
                title="删除"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <div className="text-xs text-white/80 font-medium">目标日期：{ev.date}</div>
              <h3 className="text-lg font-extrabold pr-8">{ev.title}</h3>
              <div className="flex items-baseline gap-2 pt-1">
                <span className="text-xs text-white/85">{past ? '已过去' : '距离还有'}</span>
                <span className="text-4xl font-black font-mono">{days}</span>
                <span className="text-sm font-bold">天</span>
                <span className="text-xs font-mono text-white/90 ml-2">
                  {String(hours).padStart(2, '0')}:{String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
