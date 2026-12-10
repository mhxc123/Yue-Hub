import React, { useRef, useState } from 'react';
import { Gift, RotateCcw } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

export const CampusLuckyDraw: React.FC = () => {
  const [poolText, setPoolText] = useState('林星辰\n陈思远\n王语嫣\n张浩然\n周子轩\n李明月\n赵一凡\n孙佳琪\n吴昊宇\n郑欣怡');
  const [drawCount, setDrawCount] = useState(1);
  const [rolling, setRolling] = useState(false);
  const [display, setDisplay] = useState('准备抽奖');
  const [winners, setWinners] = useState<string[]>([]);
  const timerRef = useRef<number | null>(null);

  const allNames = poolText.split('\n').map((s) => s.trim()).filter(Boolean);
  const remaining = allNames.filter((n) => !winners.includes(n));

  const startRoll = () => {
    if (rolling || remaining.length === 0) return;
    setRolling(true);
    audioEngine.playSfx('click');

    let ticks = 0;
    timerRef.current = window.setInterval(() => {
      const rand = remaining[Math.floor(Math.random() * remaining.length)];
      setDisplay(rand);
      ticks++;
      if (ticks >= 22) {
        if (timerRef.current) clearInterval(timerRef.current);
        const shuffled = [...remaining].sort(() => Math.random() - 0.5);
        const picked = shuffled.slice(0, Math.min(drawCount, remaining.length));
        setDisplay(picked.join('  ·  '));
        setWinners((prev) => [...picked, ...prev]);
        setRolling(false);
        audioEngine.playSfx('win');
      }
    }, 65);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Big Stage */}
      <div className="p-10 rounded-3xl bg-zinc-900 text-white text-center space-y-6 shadow-lg">
        <div className="text-xs uppercase tracking-widest text-zinc-400">
          🎉 班级 / 社团活动现场抽奖大屏（剩余候选 {remaining.length} 人）
        </div>
        <div className="text-4xl sm:text-5xl font-black tracking-wide py-4 text-amber-400 min-h-[76px] flex items-center justify-center">
          {display}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-zinc-400">每次抽取：</span>
            {[1, 2, 3, 5].map((n) => (
              <button
                key={n}
                onClick={() => setDrawCount(n)}
                className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${
                  drawCount === n ? 'bg-white text-zinc-900' : 'bg-zinc-800 text-zinc-300'
                }`}
              >
                {n} 人
              </button>
            ))}
          </div>
          <button
            onClick={startRoll}
            disabled={rolling || remaining.length === 0}
            className="px-7 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-zinc-950 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Gift className="w-4 h-4" /> {rolling ? '滚动抽取中...' : remaining.length === 0 ? '名单已抽完' : '开始抽奖！'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <label className="text-xs font-bold text-slate-400">参与者名单（每行一人，共 {allNames.length} 人）</label>
          <textarea
            rows={7}
            value={poolText}
            onChange={(e) => setPoolText(e.target.value)}
            className="w-full p-3 rounded-2xl bg-slate-950 border border-slate-800 text-sm outline-none"
          />
        </div>

        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-400">🏆 已中奖名单（{winners.length} 人，自动防重复）</h4>
            <button
              onClick={() => { setWinners([]); setDisplay('准备抽奖'); }}
              className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> 重置中奖池
            </button>
          </div>
          {winners.length === 0 ? (
            <p className="text-xs text-slate-400 py-10 text-center">暂无中奖记录</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {winners.map((w, i) => (
                <span key={i} className="px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 text-xs font-bold">
                  🎉 {w}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
