import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Trophy } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';
import { audioEngine } from '../../utils/audioEngine';

const COLS = 10;
const ROWS = 20;
const BLOCK = 24;

const SHAPES = [
  { matrix: [[1, 1, 1, 1]], color: '#06b6d4' },
  { matrix: [[1, 1], [1, 1]], color: '#eab308' },
  { matrix: [[0, 1, 0], [1, 1, 1]], color: '#a855f7' },
  { matrix: [[1, 0, 0], [1, 1, 1]], color: '#3b82f6' },
  { matrix: [[0, 0, 1], [1, 1, 1]], color: '#f97316' },
  { matrix: [[0, 1, 1], [1, 1, 0]], color: '#10b981' },
  { matrix: [[1, 1, 0], [0, 1, 1]], color: '#f43f5e' },
];

type Piece = { matrix: number[][]; color: string; x: number; y: number };

const randomPiece = (): Piece => {
  const s = SHAPES[Math.floor(Math.random() * SHAPES.length)];
  return { matrix: s.matrix.map((r) => [...r]), color: s.color, x: Math.floor((COLS - s.matrix[0].length) / 2), y: 0 };
};

const rotateMatrix = (m: number[][]) => m[0].map((_, i) => m.map((row) => row[i]).reverse());

export const GameTetris: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [lines, setLines] = useState(0);
  const [best, setBest] = useState<number>(() => loadStorage('best_tetris', 0));
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const boardRef = useRef<(string | null)[][]>(Array.from({ length: ROWS }, () => Array(COLS).fill(null)));
  const pieceRef = useRef<Piece>(randomPiece());
  const scoreRef = useRef(0);
  const linesRef = useRef(0);

  const collide = (b: (string | null)[][], p: Piece, ox = 0, oy = 0, mat = p.matrix) => {
    for (let r = 0; r < mat.length; r++) {
      for (let c = 0; c < mat[r].length; c++) {
        if (!mat[r][c]) continue;
        const nx = p.x + c + ox;
        const ny = p.y + r + oy;
        if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
        if (ny >= 0 && b[ny][nx]) return true;
      }
    }
    return false;
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, COLS * BLOCK, ROWS * BLOCK);

    ctx.strokeStyle = 'rgba(148,163,184,0.08)';
    for (let x = 0; x <= COLS; x++) {
      ctx.beginPath(); ctx.moveTo(x * BLOCK, 0); ctx.lineTo(x * BLOCK, ROWS * BLOCK); ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
      ctx.beginPath(); ctx.moveTo(0, y * BLOCK); ctx.lineTo(COLS * BLOCK, y * BLOCK); ctx.stroke();
    }

    boardRef.current.forEach((row, r) =>
      row.forEach((col, c) => {
        if (col) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.roundRect(c * BLOCK + 1, r * BLOCK + 1, BLOCK - 2, BLOCK - 2, 4);
          ctx.fill();
        }
      })
    );

    const p = pieceRef.current;
    // Ghost drop preview
    let ghostY = 0;
    while (!collide(boardRef.current, p, 0, ghostY + 1)) ghostY++;
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    p.matrix.forEach((row, r) =>
      row.forEach((v, c) => {
        if (v) ctx.fillRect((p.x + c) * BLOCK + 2, (p.y + r + ghostY) * BLOCK + 2, BLOCK - 4, BLOCK - 4);
      })
    );

    ctx.fillStyle = p.color;
    p.matrix.forEach((row, r) =>
      row.forEach((v, c) => {
        if (v) {
          ctx.beginPath();
          ctx.roundRect((p.x + c) * BLOCK + 1, (p.y + r) * BLOCK + 1, BLOCK - 2, BLOCK - 2, 4);
          ctx.fill();
        }
      })
    );
  };

  const lockPiece = () => {
    const p = pieceRef.current;
    p.matrix.forEach((row, r) =>
      row.forEach((v, c) => {
        if (v && p.y + r >= 0) boardRef.current[p.y + r][p.x + c] = p.color;
      })
    );

    let cleared = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (boardRef.current[r].every((cell) => cell !== null)) {
        boardRef.current.splice(r, 1);
        boardRef.current.unshift(Array(COLS).fill(null));
        cleared++;
        r++;
      }
    }

    if (cleared > 0) {
      const pts = [0, 100, 300, 500, 800][cleared] || 1000;
      scoreRef.current += pts;
      linesRef.current += cleared;
      setScore(scoreRef.current);
      setLines(linesRef.current);
      if (scoreRef.current > best) {
        setBest(scoreRef.current);
        saveStorage('best_tetris', scoreRef.current);
      }
      audioEngine.playSfx('score');
    } else {
      audioEngine.playSfx('move');
    }

    const next = randomPiece();
    if (collide(boardRef.current, next)) {
      setGameOver(true);
      setRunning(false);
      audioEngine.playSfx('gameover');
      return;
    }
    pieceRef.current = next;
  };

  const stepDown = () => {
    const p = pieceRef.current;
    if (!collide(boardRef.current, p, 0, 1)) {
      p.y += 1;
    } else {
      lockPiece();
    }
    draw();
  };

  const hardDrop = () => {
    const p = pieceRef.current;
    while (!collide(boardRef.current, p, 0, 1)) p.y += 1;
    lockPiece();
    draw();
  };

  const moveX = (dx: number) => {
    const p = pieceRef.current;
    if (!collide(boardRef.current, p, dx, 0)) {
      p.x += dx;
      draw();
    }
  };

  const rotate = () => {
    const p = pieceRef.current;
    const rotated = rotateMatrix(p.matrix);
    if (!collide(boardRef.current, p, 0, 0, rotated)) {
      p.matrix = rotated;
      audioEngine.playSfx('click');
      draw();
    }
  };

  const reset = () => {
    boardRef.current = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    pieceRef.current = randomPiece();
    scoreRef.current = 0;
    linesRef.current = 0;
    setScore(0);
    setLines(0);
    setGameOver(false);
    setRunning(true);
    draw();
  };

  useEffect(() => {
    draw();
  }, []);

  useEffect(() => {
    if (!running || gameOver) return;
    const interval = Math.max(120, 520 - Math.floor(lines / 5) * 45);
    const t = window.setInterval(stepDown, interval);
    return () => clearInterval(t);
  }, [running, gameOver, lines]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!running || gameOver) return;
      if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' '].includes(e.key)) e.preventDefault();
      if (e.key === 'ArrowLeft') moveX(-1);
      if (e.key === 'ArrowRight') moveX(1);
      if (e.key === 'ArrowDown') stepDown();
      if (e.key === 'ArrowUp') rotate();
      if (e.key === ' ') hardDrop();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [running, gameOver]);

  return (
    <div className="max-w-xl mx-auto flex flex-col sm:flex-row items-center sm:items-start justify-center gap-6">
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={COLS * BLOCK}
          height={ROWS * BLOCK}
          className="rounded-2xl border-2 border-slate-800 shadow-2xl"
        />
        {(!running || gameOver) && (
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-[2px] rounded-2xl flex flex-col items-center justify-center gap-3 text-white">
            <div className="text-3xl">{gameOver ? '🧱' : '🎮'}</div>
            <div className="font-bold text-lg">{gameOver ? `结束 · ${score} 分` : '俄罗斯方块'}</div>
            <button
              onClick={() => (gameOver ? reset() : setRunning(true))}
              className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-600 font-semibold text-sm cursor-pointer"
            >
              {gameOver ? '再来一局' : '开始游戏'}
            </button>
          </div>
        )}
      </div>

      <div className="w-full sm:w-52 space-y-3">
        <div className="grid grid-cols-3 sm:grid-cols-1 gap-2.5">
          <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="text-xs text-slate-400">得分</div>
            <div className="text-2xl font-extrabold text-cyan-400">{score}</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="text-xs text-slate-400">消行数</div>
            <div className="text-2xl font-extrabold text-emerald-400">{lines}</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="text-xs text-slate-400 flex items-center gap-1"><Trophy className="w-3 h-3 text-amber-400" /> 最高分</div>
            <div className="text-2xl font-extrabold text-amber-400">{best}</div>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => (gameOver ? reset() : setRunning((r) => !r))}
            className="flex-1 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? '暂停' : '开始'}
          </button>
          <button onClick={reset} className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white cursor-pointer">
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2">
          <button onClick={() => moveX(-1)} className="py-2.5 rounded-xl bg-slate-800 text-white font-bold cursor-pointer">←</button>
          <button onClick={rotate} className="py-2.5 rounded-xl bg-slate-800 text-white font-bold cursor-pointer">↻</button>
          <button onClick={() => moveX(1)} className="py-2.5 rounded-xl bg-slate-800 text-white font-bold cursor-pointer">→</button>
          <button onClick={stepDown} className="py-2.5 rounded-xl bg-slate-800 text-white font-bold cursor-pointer">↓</button>
          <button onClick={hardDrop} className="col-span-2 py-2.5 rounded-xl bg-cyan-600 text-white text-xs font-bold cursor-pointer">空格直落</button>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          键盘：← → 移动，↑ 旋转，↓ 加速，空格一键直落
        </p>
      </div>
    </div>
  );
};
