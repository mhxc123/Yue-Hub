import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

const ZONES = [
  { city: '🇨🇳 北京 / 上海', tz: 'Asia/Shanghai' },
  { city: '🇯🇵 东京', tz: 'Asia/Tokyo' },
  { city: '🇬🇧 伦敦', tz: 'Europe/London' },
  { city: '🇺🇸 纽约 (美东)', tz: 'America/New_York' },
  { city: '🇺🇸 洛杉矶 (美西)', tz: 'America/Los_Angeles' },
  { city: '🇦🇺 悉尼', tz: 'Australia/Sydney' },
];

const CRON_CHEAT = [
  { expr: '0 8 * * *', desc: '每天早上 8:00 执行' },
  { expr: '*/15 * * * *', desc: '每 15 分钟执行一次' },
  { expr: '0 9 * * 1-5', desc: '每周一至周五早上 9:00' },
  { expr: '0 0 1 * *', desc: '每月 1 号零点执行' },
];

export const ToolTimeCron: React.FC = () => {
  const [now, setNow] = useState(Date.now());
  const [tsInput, setTsInput] = useState(String(Math.floor(Date.now() / 1000)));
  const [dateInput, setDateInput] = useState(new Date().toISOString().slice(0, 16));

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const parsedTs = (() => {
    const n = Number(tsInput.trim());
    if (!Number.isFinite(n)) return '无效时间戳';
    const ms = tsInput.trim().length >= 12 ? n : n * 1000;
    return new Date(ms).toLocaleString('zh-CN', { hour12: false });
  })();

  const parsedDateSec = (() => {
    const d = new Date(dateInput).getTime();
    return Number.isNaN(d) ? '--' : Math.floor(d / 1000);
  })();

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* World Clocks */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-500" /> 世界主要城市实时时钟（留学/国际会议对照）
          </h3>
          <span className="text-xs font-mono text-slate-400">当前 Unix：{Math.floor(now / 1000)}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ZONES.map((z) => {
            const timeStr = new Intl.DateTimeFormat('zh-CN', {
              timeZone: z.tz,
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              hour12: false,
            }).format(now);
            const dayStr = new Intl.DateTimeFormat('zh-CN', {
              timeZone: z.tz,
              month: 'numeric',
              day: 'numeric',
              weekday: 'short',
            }).format(now);
            return (
              <div key={z.tz} className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <div className="text-xs text-slate-400">{z.city}</div>
                <div className="text-2xl font-extrabold font-mono mt-1">{timeStr}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">{dayStr}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Timestamp converter */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
          <h4 className="font-bold text-sm">🔄 Unix 时间戳转日期</h4>
          <input
            value={tsInput}
            onChange={(e) => setTsInput(e.target.value)}
            placeholder="输入 10 位秒或 13 位毫秒时间戳"
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 font-mono text-sm outline-none"
          />
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-sm font-mono font-bold text-emerald-500">
            {parsedTs}
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
          <h4 className="font-bold text-sm">📅 日期转 Unix 时间戳</h4>
          <input
            type="datetime-local"
            value={dateInput}
            onChange={(e) => setDateInput(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 font-mono text-sm outline-none"
          />
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-sm font-mono font-bold text-blue-500">
            秒：{parsedDateSec}
          </div>
        </div>
      </div>

      {/* Cron Cheat */}
      <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
        <h4 className="font-bold text-sm">⏰ 常用 Cron 定时表达式速查</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          {CRON_CHEAT.map((c) => (
            <div key={c.expr} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <code className="font-mono font-bold text-blue-500">{c.expr}</code>
              <span className="text-slate-400">{c.desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
