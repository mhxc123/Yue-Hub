import React, { useRef, useState } from 'react';
import { Zap, MousePointerClick, Trophy } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import { loadStorage, saveStorage } from '../../utils/storage';

export const GameReaction: React.FC = () => {
  // Reaction test state
  const [phase, setPhase] = useState<'idle' | 'waiting' | 'go' | 'tooSoon' | 'result'>('idle');
  const [ms, setMs] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const [bestMs, setBestMs] = useState<number>(() => loadStorage('best_reaction_ms', 0));
  const timerRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  // CPS test state
  const [cpsDuration, setCpsDuration] = useState<5 | 10>(5);
  const [cpsRunning, setCpsRunning] = useState(false);
  const [cpsDone, setCpsDone] = useState(false);
  const [clicks, setClicks] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number>(5);
  const [bestCps, setBestCps] = useState<number>(() => loadStorage('best_cps', 0));
  const cpsTimerRef = useRef<number | null>(null);

  const startReaction = () => {
    setPhase('waiting');
    setMs(null);
    const delay = 1500 + Math.random() * 2800;
    timerRef.current = window.setTimeout(() => {
      startRef.current = performance.now();
      setPhase('go');
      audioEngine.playSfx('pop');
    }, delay);
  };

  const handleBoxClick = () => {
    if (phase === 'idle' || phase === 'tooSoon' || phase === 'result') {
      startReaction();
    } else if (phase === 'waiting') {
      if (timerRef.current) clearTimeout(timerRef.current);
      setPhase('tooSoon');
      audioEngine.playSfx('gameover');
    } else if (phase === 'go') {
      const diff = Math.round(performance.now() - startRef.current);
      setMs(diff);
      setPhase('result');
      setHistory((prev) => [diff, ...prev].slice(0, 8));
      audioEngine.playSfx('score');
      if (bestMs === 0 || diff < bestMs) {
        setBestMs(diff);
        saveStorage('best_reaction_ms', diff);
      }
    }
  };

  const handleCpsClick = () => {
    if (cpsDone) return;
    if (!cpsRunning) {
      setCpsRunning(true);
      setClicks(1);
      setTimeLeft(cpsDuration);
      const endTime = performance.now() + cpsDuration * 1000;
      cpsTimerRef.current = window.setInterval(() => {
        const rem = Math.max(0, (endTime - performance.now()) / 1000);
        setTimeLeft(Number(rem.toFixed(1)));
        if (rem <= 0) {
          if (cpsTimerRef.current) clearInterval(cpsTimerRef.current);
          setCpsRunning(false);
          setCpsDone(true);
          audioEngine.playSfx('win');
        }
      }, 100);
    } else {
      setClicks((c) => {
        const next = c + 1;
        const rate = Number((next / cpsDuration).toFixed(2));
        if (rate > bestCps) {
          setBestCps(rate);
          saveStorage('best_cps', rate);
        }
        return next;
      });
    }
  };

  const resetCps = (d: 5 | 10 = cpsDuration) => {
    if (cpsTimerRef.current) clearInterval(cpsTimerRef.current);
    setCpsDuration(d);
    setCpsRunning(false);
    setCpsDone(false);
    setClicks(0);
    setTimeLeft(d);
  };

  const avgMs = history.length ? Math.round(history.reduce((a, b) => a + b, 0) / history.length) : null;

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Visual Reaction Time */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400" /> 视觉反应速度测试
          </h3>
          <span className="text-xs text-amber-400 font-semibold flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" /> 最佳：{bestMs ? `${bestMs} ms` : '--'}
          </span>
        </div>

        <button
          onClick={handleBoxClick}
          className={`w-full h-64 rounded-3xl flex flex-col items-center justify-center gap-2 text-white font-bold transition-all cursor-pointer select-none shadow-xl ${
            phase === 'waiting'
              ? 'bg-rose-600'
              : phase === 'go'
              ? 'bg-emerald-500 scale-[1.01]'
              : phase === 'tooSoon'
              ? 'bg-amber-600'
              : 'bg-gradient-to-br from-indigo-600 to-purple-700'
          }`}
        >
          <div className="text-4xl">
            {phase === 'waiting' ? '✋' : phase === 'go' ? '⚡' : phase === 'tooSoon' ? '😅' : '🎯'}
          </div>
          <div className="text-2xl">
            {phase === 'idle' && '点击开始测试'}
            {phase === 'waiting' && '等待变绿...'}
            {phase === 'go' && '现在点击！'}
            {phase === 'tooSoon' && '点太早啦！点击重试'}
            {phase === 'result' && `${ms} ms`}
          </div>
          <div className="text-xs text-white/80">
            {phase === 'result'
              ? ms! < 200
                ? '职业电竞级反应！点击再来一次'
                : ms! < 280
                ? '反应很灵敏！点击再来一次'
                : '继续加油！点击再来一次'
              : '变绿瞬间以最快速度点击'}
          </div>
        </button>

        <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-center justify-between text-xs text-slate-300">
          <span>近 {history.length} 次平均：{avgMs ? `${avgMs} ms` : '--'}</span>
          <div className="flex gap-1.5 flex-wrap">
            {history.slice(0, 5).map((h, i) => (
              <span key={i} className="px-2 py-0.5 rounded-md bg-slate-800 text-indigo-300">
                {h}ms
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* CPS Click Speed Test */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <MousePointerClick className="w-5 h-5 text-cyan-400" /> CPS 手速测试
          </h3>
          <div className="flex items-center gap-2">
            {([5, 10] as const).map((d) => (
              <button
                key={d}
                onClick={() => resetCps(d)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  cpsDuration === d ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                }`}
              >
                {d} 秒
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleCpsClick}
          className={`w-full h-64 rounded-3xl flex flex-col items-center justify-center gap-2 text-white font-bold select-none shadow-xl transition-transform active:scale-[0.98] cursor-pointer ${
            cpsDone
              ? 'bg-gradient-to-br from-emerald-600 to-teal-700'
              : cpsRunning
              ? 'bg-gradient-to-br from-cyan-500 to-blue-600'
              : 'bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700'
          }`}
        >
          <div className="text-4xl font-extrabold">
            {cpsDone ? `${(clicks / cpsDuration).toFixed(2)} CPS` : clicks}
          </div>
          <div className="text-sm text-white/85">
            {cpsDone
              ? `${cpsDuration} 秒内共点击 ${clicks} 次`
              : cpsRunning
              ? `剩余时间：${timeLeft}s · 疯狂连点！`
              : '点击此处开始手速测试'}
          </div>
        </button>

        <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-center justify-between text-xs text-slate-300">
          <span className="text-amber-400 font-semibold">历史最高：{bestCps ? `${bestCps} CPS` : '--'}</span>
          <button
            onClick={() => resetCps(cpsDuration)}
            className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
          >
            重置测试
          </button>
        </div>
      </div>
    </div>
  );
};
