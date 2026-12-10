import React, { useEffect, useRef, useState } from 'react';
import { RefreshCw, Trash2 } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';
import { audioEngine } from '../../utils/audioEngine';

function genScramble(len = 20): string {
  const faces = ['U', 'D', 'L', 'R', 'F', 'B'];
  const mods = ['', "'", '2'];
  const out: string[] = [];
  let prev = '';
  for (let i = 0; i < len; i++) {
    let f = faces[Math.floor(Math.random() * faces.length)];
    while (f === prev) f = faces[Math.floor(Math.random() * faces.length)];
    prev = f;
    out.push(f + mods[Math.floor(Math.random() * mods.length)]);
  }
  return out.join(' ');
}

function fmt(ms: number): string {
  const sec = Math.floor(ms / 1000);
  const rem = Math.floor((ms % 1000) / 10);
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}:${String(s).padStart(2, '0')}.${String(rem).padStart(2, '0')}` : `${s}.${String(rem).padStart(2, '0')}s`;
}

export const GameCubeTimer: React.FC = () => {
  const [scramble, setScramble] = useState(() => genScramble());
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [solves, setSolves] = useState<number[]>(() => loadStorage('cube_solves', []));
  const startRef = useRef<number>(0);

  const toggle = () => {
    if (!running) {
      startRef.current = performance.now();
      setElapsed(0);
      setRunning(true);
      audioEngine.playSfx('click');
    } else {
      const finalMs = Math.round(performance.now() - startRef.current);
      setRunning(false);
      setElapsed(finalMs);
      const next = [finalMs, ...solves].slice(0, 30);
      setSolves(next);
      saveStorage('cube_solves', next);
      setScramble(genScramble());
      audioEngine.playSfx('score');
    }
  };

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    const tick = () => {
      setElapsed(Math.round(performance.now() - startRef.current));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [running, solves]);

  const best = solves.length ? Math.min(...solves) : null;
  const ao5 =
    solves.length >= 5
      ? (() => {
          const s = [...solves.slice(0, 5)].sort((a, b) => a - b);
          return Math.round((s[1] + s[2] + s[3]) / 3);
        })()
      : null;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3">
        <div className="font-mono text-sm sm:text-base font-bold tracking-wide">{scramble}</div>
        <button
          onClick={() => setScramble(genScramble())}
          className="p-2 rounded-xl bg-slate-800 shrink-0 cursor-pointer"
          title="换一个打乱公式"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <button
        onClick={toggle}
        className={`w-full py-16 rounded-3xl border text-center transition-all cursor-pointer select-none ${
          running
            ? 'bg-emerald-500/15 border-emerald-500/40'
            : 'bg-slate-900 border-slate-800 hover:border-zinc-400'
        }`}
      >
        <div className="text-6xl sm:text-7xl font-black font-mono tracking-tight">{fmt(elapsed)}</div>
        <div className="text-xs text-slate-400 mt-4">
          {running ? '再次按空格或点击屏幕停止计时' : '按空格键或点击此处开始复原计时'}
        </div>
      </button>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="text-xs text-slate-400">单次最快 PB</div>
          <div className="text-xl font-extrabold font-mono text-emerald-500 mt-1">{best ? fmt(best) : '--'}</div>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="text-xs text-slate-400">近 5 次去头尾 (Ao5)</div>
          <div className="text-xl font-extrabold font-mono text-blue-500 mt-1">{ao5 ? fmt(ao5) : '--'}</div>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="text-xs text-slate-400">累计复原</div>
          <div className="text-xl font-extrabold font-mono mt-1">{solves.length} 次</div>
        </div>
      </div>

      {solves.length > 0 && (
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>历史成绩</span>
            <button
              onClick={() => { setSolves([]); saveStorage('cube_solves', []); }}
              className="text-rose-500 flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> 清空
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {solves.map((s, i) => (
              <span key={i} className="px-2.5 py-1 rounded-lg bg-slate-800 font-mono text-xs">
                #{solves.length - i} {fmt(s)}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
