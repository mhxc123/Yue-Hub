import React, { useEffect, useState } from 'react';
import { RotateCcw, Trophy } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import { loadStorage, saveStorage } from '../../utils/storage';

function makeLevel(lv: number) {
  const grid = Math.min(7, 2 + Math.floor(lv / 3));
  const h = Math.floor(Math.random() * 360);
  const s = 55 + Math.floor(Math.random() * 25);
  const l = 42 + Math.floor(Math.random() * 18);
  const diff = Math.max(3, 20 - lv * 1.1);
  const baseColor = `hsl(${h}, ${s}%, ${l}%)`;
  const oddColor = `hsl(${h}, ${s}%, ${l + (Math.random() < 0.5 ? diff : -diff)}%)`;
  const oddIdx = Math.floor(Math.random() * grid * grid);
  return { grid, baseColor, oddColor, oddIdx };
}

export const GameColorTest: React.FC = () => {
  const [level, setLevel] = useState(1);
  const [puzzle, setPuzzle] = useState(() => makeLevel(1));
  const [timeLeft, setTimeLeft] = useState(30);
  const [running, setRunning] = useState(false);
  const [over, setOver] = useState(false);
  const [best, setBest] = useState<number>(() => loadStorage('best_color_lv', 0));

  const start = () => {
    setLevel(1);
    setPuzzle(makeLevel(1));
    setTimeLeft(30);
    setRunning(true);
    setOver(false);
  };

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setOver(true);
          audioEngine.playSfx('gameover');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running]);

  const pick = (idx: number) => {
    if (over) return;
    if (!running) setRunning(true);
    if (idx === puzzle.oddIdx) {
      const nextLv = level + 1;
      setLevel(nextLv);
      setPuzzle(makeLevel(nextLv));
      audioEngine.playSfx('pop');
      if (nextLv - 1 > best) {
        setBest(nextLv - 1);
        saveStorage('best_color_lv', nextLv - 1);
      }
    } else {
      setTimeLeft((t) => Math.max(1, t - 2));
      audioEngine.playSfx('gameover');
    }
  };

  const rank =
    level >= 25 ? '🦅 鹰眼设计师' : level >= 15 ? '🎨 色彩达人' : level >= 8 ? '👀 眼力良好' : '🌱 初级辨色师';

  return (
    <div className="max-w-md mx-auto space-y-5">
      <div className="flex items-center justify-between text-sm font-bold">
        <span>第 {level} 关</span>
        <span className={timeLeft <= 8 ? 'text-rose-500' : 'text-blue-500'}>⏱️ {timeLeft}s</span>
        <span className="text-amber-500 flex items-center gap-1"><Trophy className="w-3.5 h-3.5" /> 最高 {best} 关</span>
        <button onClick={start} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs flex items-center gap-1 cursor-pointer">
          <RotateCcw className="w-3.5 h-3.5" /> 重来
        </button>
      </div>

      {over ? (
        <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 text-center space-y-3">
          <div className="text-4xl">🎨</div>
          <div className="text-xl font-extrabold">时间到！通过 {level - 1} 关</div>
          <div className="text-sm text-emerald-500 font-bold">眼力评级：{rank}</div>
          <button onClick={start} className="px-6 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-bold cursor-pointer">
            再测一次
          </button>
        </div>
      ) : (
        <div
          className="grid gap-2 p-3 rounded-3xl bg-slate-900 border border-slate-800 aspect-square"
          style={{ gridTemplateColumns: `repeat(${puzzle.grid}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: puzzle.grid * puzzle.grid }, (_, i) => (
            <button
              key={i}
              onClick={() => pick(i)}
              style={{ backgroundColor: i === puzzle.oddIdx ? puzzle.oddColor : puzzle.baseColor }}
              className="rounded-xl transition-transform active:scale-95 cursor-pointer"
              aria-label={`色块 ${i + 1}`}
            />
          ))}
        </div>
      )}
      <p className="text-center text-xs text-slate-400">找出颜色略微不同的那一块（点错扣 2 秒）</p>
    </div>
  );
};
