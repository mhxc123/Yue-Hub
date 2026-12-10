import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Award, Download } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

const QUOTES = [
  '道阻且长，行则将至；行而不辍，未来可期。',
  '种一棵树最好的时间是十年前，其次是现在。',
  '你所付出的每一次安静努力，时间都会给你复利。',
  '把大目标拆成今天的 30 分钟，先开始就赢了一半。',
  '星光不问赶路人，时光不负有心人。',
];

const ROOMS = [
  { id: 'lib', name: '图书馆四楼靠窗座', seat: 'A-402', bg: 'from-amber-50 to-orange-50 dark:from-amber-500/10 dark:to-orange-500/10' },
  { id: 'cafe', name: '校园静谧自习咖啡角', seat: 'C-108', bg: 'from-emerald-50 to-teal-50 dark:from-emerald-500/10 dark:to-teal-500/10' },
  { id: 'night', name: '通宵考研静音专座', seat: 'K-215', bg: 'from-sky-50 to-indigo-50 dark:from-sky-500/10 dark:to-indigo-500/10' },
];

export const CampusStudyRoom: React.FC = () => {
  const [nickname, setNickname] = useState(() => loadStorage('study_nick', '追梦大学生'));
  const [goal, setGoal] = useState(() => loadStorage('study_goal', '复习高数与四六级真题'));
  const [roomIdx, setRoomIdx] = useState(0);
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [totalMins, setTotalMins] = useState(() => loadStorage('study_total_mins', 0));
  const [quoteIdx, setQuoteIdx] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [certUrl, setCertUrl] = useState('');

  useEffect(() => {
    saveStorage('study_nick', nickname);
  }, [nickname]);

  useEffect(() => {
    saveStorage('study_goal', goal);
  }, [goal]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const formatTime = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
  };

  const room = ROOMS[roomIdx];

  const generateCertificate = () => {
    const earnedMin = Math.max(1, Math.round(seconds / 60));
    const nextTotal = totalMins + (seconds >= 60 ? Math.floor(seconds / 60) : 0);
    if (seconds >= 60) {
      setTotalMins(nextTotal);
      saveStorage('study_total_mins', nextTotal);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 900;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clean editorial off-white card background
    ctx.fillStyle = '#FAFAF9';
    ctx.fillRect(0, 0, 900, 540);

    // Inner border
    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, 844, 484);

    ctx.strokeStyle = '#E4E4E7';
    ctx.lineWidth = 1;
    ctx.strokeRect(40, 40, 820, 460);

    // Header badge
    ctx.fillStyle = '#18181B';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('YUE HUB · 沉浸自习室打卡凭证', 72, 95);

    ctx.fillStyle = '#71717A';
    ctx.font = '14px sans-serif';
    ctx.fillText(`座位号：${room.seat} · ${room.name}`, 72, 125);

    // Main title
    ctx.fillStyle = '#18181B';
    ctx.font = 'bold 40px sans-serif';
    ctx.fillText(`${nickname || '自习同学'}`, 72, 200);

    ctx.fillStyle = '#52525B';
    ctx.font = '20px sans-serif';
    ctx.fillText(`专注目标：${goal || '高效完成今日学习任务'}`, 72, 245);

    // Duration box
    ctx.fillStyle = '#F4F4F5';
    ctx.fillRect(72, 285, 756, 105);
    ctx.fillStyle = '#71717A';
    ctx.font = '15px sans-serif';
    ctx.fillText('本次专注时长', 102, 322);
    ctx.fillText('累计打卡时长', 560, 322);

    ctx.fillStyle = '#18181B';
    ctx.font = 'bold 28px monospace';
    ctx.fillText(`${formatTime(seconds)} (约 ${earnedMin} 分钟)`, 102, 366);
    ctx.fillText(`${nextTotal} 分钟`, 560, 366);

    // Footer quote & date
    ctx.fillStyle = '#52525B';
    ctx.font = 'italic 16px sans-serif';
    ctx.fillText(`“${QUOTES[quoteIdx]}”`, 72, 445);

    ctx.fillStyle = '#A1A1AA';
    ctx.font = '14px sans-serif';
    ctx.fillText(`签发日期：${new Date().toLocaleDateString('zh-CN')}`, 72, 478);

    setCertUrl(canvas.toDataURL('image/png'));
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🏫 沉浸自习室 & 打卡证书</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            选一个心仪的自习座位开始专注计时，结束后一键生成高清自习打卡纪念卡片 PNG
          </p>
        </div>
        <div className="text-xs px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300">
          累计自习：<strong className="text-zinc-900 dark:text-zinc-100">{totalMins}</strong> 分钟
        </div>
      </div>

      {/* Room & info */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {ROOMS.map((r, i) => (
          <button
            key={r.id}
            onClick={() => setRoomIdx(i)}
            className={`p-3 rounded-xl border text-left transition ${
              roomIdx === i
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300'
            }`}
          >
            <div className="text-xs font-bold">{r.name}</div>
            <div className={`text-[11px] mt-0.5 ${roomIdx === i ? 'opacity-80' : 'text-zinc-400'}`}>
              座位号 {r.seat}
            </div>
          </button>
        ))}
      </div>

      <div className={`bg-gradient-to-br ${room.bg} border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8 text-center space-y-5`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto text-left">
          <div>
            <label className="text-[11px] font-medium text-zinc-500 block mb-1">你的昵称</label>
            <input
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg bg-white/90 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-zinc-500 block mb-1">本次自习目标</label>
            <input
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg bg-white/90 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none"
            />
          </div>
        </div>

        <div className="py-3">
          <div className="text-xs font-semibold uppercase tracking-widest text-zinc-500 mb-2">
            {room.name} · 座位 {room.seat}
          </div>
          <div className="text-5xl sm:text-6xl font-mono font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">
            {formatTime(seconds)}
          </div>
          <p
            onClick={() => setQuoteIdx((q) => (q + 1) % QUOTES.length)}
            className="mt-3 text-xs text-zinc-600 dark:text-zinc-400 cursor-pointer hover:text-zinc-900 dark:hover:text-zinc-200"
            title="点击切换励志语录"
          >
            “{QUOTES[quoteIdx]}”
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-semibold hover:opacity-90"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? '暂停计时' : seconds > 0 ? '继续自习' : '入座开始自习'}
          </button>
          <button
            onClick={() => {
              setRunning(false);
              setSeconds(0);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-200"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 重置
          </button>
          <button
            onClick={generateCertificate}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
          >
            <Award className="w-4 h-4" /> 生成自习打卡证书
          </button>
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />

      {certUrl && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">打卡纪念卡片预览</span>
            <a
              href={certUrl}
              download={`自习打卡_${nickname}_${new Date().toISOString().slice(0, 10)}.png`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
            >
              <Download className="w-3.5 h-3.5" /> 下载高清 PNG
            </a>
          </div>
          <img src={certUrl} alt="自习打卡证书" className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800" />
        </div>
      )}
    </div>
  );
};
