import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Trophy } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';
import { audioEngine } from '../../utils/audioEngine';
import { useApp } from '../../context/AppContext';

const GRID = 20;
const CELL = 22;

type Pt = { x: number; y: number };

export const GameSnake: React.FC = () => {
  const { darkMode } = useApp();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => loadStorage('best_snake', 0));
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [wrapWall, setWrapWall] = useState(true);
  const [speedMs, setSpeedMs] = useState(115);

  const snakeRef = useRef<Pt[]>([
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ]);
  const dirRef = useRef<Pt>({ x: 1, y: 0 });
  const nextDirRef = useRef<Pt>({ x: 1, y: 0 });
  const foodRef = useRef<Pt>({ x: 15, y: 10 });
  const scoreRef = useRef(0);

  const spawnFood = (snake: Pt[]): Pt => {
    let pt: Pt;
    do {
      pt = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
    } while (snake.some((s) => s.x === pt.x && s.y === pt.y));
    return pt;
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, GRID * CELL, GRID * CELL);

    // Subtle grid
    ctx.strokeStyle = 'rgba(148,163,184,0.08)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL, 0);
      ctx.lineTo(i * CELL, GRID * CELL);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL);
      ctx.lineTo(GRID * CELL, i * CELL);
      ctx.stroke();
    }

    // Food glow
    const f = foodRef.current;
    ctx.shadowColor = '#f43f5e';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(f.x * CELL + CELL / 2, f.y * CELL + CELL / 2, CELL * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Snake
    snakeRef.current.forEach((seg, i) => {
      const isHead = i === 0;
      ctx.fillStyle = isHead ? '#34d399' : `hsl(${160 + i * 2}, 75%, ${Math.max(38, 56 - i * 0.8)}%)`;
      if (isHead) {
        ctx.shadowColor = '#10b981';
        ctx.shadowBlur = 12;
      }
      ctx.beginPath();
      ctx.roundRect(seg.x * CELL + 2, seg.y * CELL + 2, CELL - 4, CELL - 4, isHead ? 7 : 5);
      ctx.fill();
      ctx.shadowBlur = 0;
    });
  };

  const reset = (autoStart = true) => {
    snakeRef.current = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ];
    dirRef.current = { x: 1, y: 0 };
    nextDirRef.current = { x: 1, y: 0 };
    foodRef.current = spawnFood(snakeRef.current);
    scoreRef.current = 0;
    setScore(0);
    setGameOver(false);
    setRunning(autoStart);
    draw();
  };

  const setDir = (dx: number, dy: number) => {
    const cur = dirRef.current;
    if (cur.x + dx === 0 && cur.y + dy === 0) return;
    nextDirRef.current = { x: dx, y: dy };
  };

  useEffect(() => {
    draw();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', ' '].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowUp' || e.key === 'w') setDir(0, -1);
      if (e.key === 'ArrowDown' || e.key === 's') setDir(0, 1);
      if (e.key === 'ArrowLeft' || e.key === 'a') setDir(-1, 0);
      if (e.key === 'ArrowRight' || e.key === 'd') setDir(1, 0);
      if (e.key === ' ') setRunning((r) => (gameOver ? r : !r));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [gameOver]);

  useEffect(() => {
    if (!running || gameOver) return;
    const timer = window.setInterval(() => {
      dirRef.current = nextDirRef.current;
      const head = snakeRef.current[0];
      let nx = head.x + dirRef.current.x;
      let ny = head.y + dirRef.current.y;

      if (wrapWall) {
        nx = (nx + GRID) % GRID;
        ny = (ny + GRID) % GRID;
      } else if (nx < 0 || nx >= GRID || ny < 0 || ny >= GRID) {
        setGameOver(true);
        setRunning(false);
        audioEngine.playSfx('gameover');
        return;
      }

      if (snakeRef.current.some((s) => s.x === nx && s.y === ny)) {
        setGameOver(true);
        setRunning(false);
        audioEngine.playSfx('gameover');
        return;
      }

      const nextSnake = [{ x: nx, y: ny }, ...snakeRef.current];
      if (nx === foodRef.current.x && ny === foodRef.current.y) {
        scoreRef.current += 10;
        setScore(scoreRef.current);
        if (scoreRef.current > best) {
          setBest(scoreRef.current);
          saveStorage('best_snake', scoreRef.current);
        }
        foodRef.current = spawnFood(nextSnake);
        audioEngine.playSfx('score');
      } else {
        nextSnake.pop();
      }

      snakeRef.current = nextSnake;
      draw();
    }, speedMs);

    return () => clearInterval(timer);
  }, [running, gameOver, wrapWall, speedMs, best]);

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2.5">
          <div className={`px-4 py-2 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="text-[11px] text-slate-400">得分</div>
            <div className="text-xl font-extrabold text-emerald-400">{score}</div>
          </div>
          <div className={`px-4 py-2 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <Trophy className="w-3 h-3 text-amber-400" /> 最高分
            </div>
            <div className="text-xl font-extrabold text-indigo-400">{best}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-xl bg-slate-800/70 text-slate-200 cursor-pointer">
            <input type="checkbox" checked={wrapWall} onChange={(e) => setWrapWall(e.target.checked)} className="accent-emerald-500" />
            穿墙模式
          </label>
          <select
            value={speedMs}
            onChange={(e) => setSpeedMs(Number(e.target.value))}
            className="text-xs px-3 py-2 rounded-xl bg-slate-800 text-slate-200 outline-none"
          >
            <option value={155}>慢速</option>
            <option value={115}>标准</option>
            <option value={75}>极速</option>
          </select>
          <button
            onClick={() => (gameOver ? reset(true) : setRunning((r) => !r))}
            className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? '暂停' : gameOver ? '重玩' : '开始'}
          </button>
          <button
            onClick={() => reset(true)}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
            title="重新开始"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="relative flex justify-center">
        <canvas
          ref={canvasRef}
          width={GRID * CELL}
          height={GRID * CELL}
          className="rounded-2xl border-2 border-slate-800 shadow-2xl max-w-full h-auto"
        />
        {(!running || gameOver) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/60 backdrop-blur-[2px] rounded-2xl text-white gap-3">
            <div className="text-3xl">{gameOver ? '💀' : '🐍'}</div>
            <div className="text-xl font-bold">{gameOver ? `游戏结束 · 得分 ${score}` : '准备好了吗？'}</div>
            <button
              onClick={() => (gameOver ? reset(true) : setRunning(true))}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 font-semibold text-sm cursor-pointer"
            >
              {gameOver ? '再来一局' : '开始游戏'}
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col items-center gap-2">
        <button onClick={() => setDir(0, -1)} className="w-14 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold cursor-pointer">↑</button>
        <div className="flex gap-2">
          <button onClick={() => setDir(-1, 0)} className="w-14 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold cursor-pointer">←</button>
          <button onClick={() => setDir(0, 1)} className="w-14 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold cursor-pointer">↓</button>
          <button onClick={() => setDir(1, 0)} className="w-14 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold cursor-pointer">→</button>
        </div>
        <p className="text-xs text-slate-400">方向键 / WASD 控制方向，空格暂停</p>
      </div>
    </div>
  );
};
