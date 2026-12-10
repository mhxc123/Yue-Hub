import React, { useCallback, useEffect, useState } from 'react';
import { RotateCcw, Undo2, Trophy } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';
import { audioEngine } from '../../utils/audioEngine';
import { useApp } from '../../context/AppContext';

type Board = number[][];

const createEmpty = (): Board => Array.from({ length: 4 }, () => Array(4).fill(0));

function addRandomTile(board: Board): Board {
  const next = board.map((r) => [...r]);
  const empty: [number, number][] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (next[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return next;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function slideRowLeft(row: number[]): { row: number[]; gained: number; moved: boolean } {
  const nonZero = row.filter((v) => v !== 0);
  const res: number[] = [];
  let gained = 0;
  for (let i = 0; i < nonZero.length; i++) {
    if (nonZero[i] === nonZero[i + 1]) {
      const merged = nonZero[i] * 2;
      res.push(merged);
      gained += merged;
      i++;
    } else {
      res.push(nonZero[i]);
    }
  }
  while (res.length < 4) res.push(0);
  const moved = res.some((v, idx) => v !== row[idx]);
  return { row: res, gained, moved };
}

function rotateCW(board: Board): Board {
  const n = 4;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => board[n - 1 - c][r]));
}

function moveBoard(board: Board, dir: 'left' | 'right' | 'up' | 'down') {
  let work = board.map((r) => [...r]);
  const rotations = dir === 'left' ? 0 : dir === 'down' ? 1 : dir === 'right' ? 2 : 3;
  for (let i = 0; i < rotations; i++) work = rotateCW(work);

  let totalGained = 0;
  let anyMoved = false;
  work = work.map((row) => {
    const { row: newRow, gained, moved } = slideRowLeft(row);
    totalGained += gained;
    if (moved) anyMoved = true;
    return newRow;
  });

  for (let i = 0; i < (4 - rotations) % 4; i++) work = rotateCW(work);
  return { board: work, gained: totalGained, moved: anyMoved };
}

function canMove(board: Board): boolean {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (board[r][c] === 0) return true;
      if (c < 3 && board[r][c] === board[r][c + 1]) return true;
      if (r < 3 && board[r][c] === board[r + 1][c]) return true;
    }
  }
  return false;
}

const TILE_COLORS: Record<number, string> = {
  0: 'bg-zinc-300/60 dark:bg-slate-800/50 text-transparent',
  2: 'bg-amber-100 text-slate-800',
  4: 'bg-amber-200 text-slate-800',
  8: 'bg-orange-400 text-white',
  16: 'bg-orange-500 text-white',
  32: 'bg-rose-500 text-white',
  64: 'bg-red-600 text-white',
  128: 'bg-yellow-400 text-slate-900 shadow-lg shadow-yellow-500/30',
  256: 'bg-yellow-500 text-white shadow-lg shadow-yellow-500/40',
  512: 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/40',
  1024: 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/40',
  2048: 'bg-gradient-to-br from-indigo-500 to-fuchsia-600 text-white shadow-xl shadow-fuchsia-500/50',
};

export const Game2048: React.FC = () => {
  const { darkMode } = useApp();
  const [board, setBoard] = useState<Board>(() => addRandomTile(addRandomTile(createEmpty())));
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => loadStorage('best_2048', 0));
  const [prevState, setPrevState] = useState<{ board: Board; score: number } | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);

  const reset = () => {
    setBoard(addRandomTile(addRandomTile(createEmpty())));
    setScore(0);
    setPrevState(null);
    setGameOver(false);
    setWon(false);
    audioEngine.playSfx('click');
  };

  const handleMove = useCallback(
    (dir: 'left' | 'right' | 'up' | 'down') => {
      if (gameOver) return;
      const { board: next, gained, moved } = moveBoard(board, dir);
      if (!moved) return;

      setPrevState({ board, score });
      const withNew = addRandomTile(next);
      const nextScore = score + gained;
      setBoard(withNew);
      setScore(nextScore);

      if (nextScore > best) {
        setBest(nextScore);
        saveStorage('best_2048', nextScore);
      }

      if (gained > 0) audioEngine.playSfx('pop');
      else audioEngine.playSfx('move');

      if (!won && withNew.some((r) => r.includes(2048))) {
        setWon(true);
        audioEngine.playSfx('win');
      }
      if (!canMove(withNew)) {
        setGameOver(true);
        audioEngine.playSfx('gameover');
      }
    },
    [board, score, best, gameOver, won]
  );

  const undo = () => {
    if (!prevState) return;
    setBoard(prevState.board);
    setScore(prevState.score);
    setPrevState(null);
    setGameOver(false);
    audioEngine.playSfx('click');
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key)) {
        e.preventDefault();
        if (e.key === 'ArrowLeft' || e.key === 'a') handleMove('left');
        if (e.key === 'ArrowRight' || e.key === 'd') handleMove('right');
        if (e.key === 'ArrowUp' || e.key === 'w') handleMove('up');
        if (e.key === 'ArrowDown' || e.key === 's') handleMove('down');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleMove]);

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-2.5">
          <div className={`px-4 py-2 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="text-[11px] text-slate-400">当前得分</div>
            <div className="text-xl font-extrabold text-amber-400">{score}</div>
          </div>
          <div className={`px-4 py-2 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <Trophy className="w-3 h-3 text-amber-400" /> 最高分
            </div>
            <div className="text-xl font-extrabold text-indigo-400">{best}</div>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={undo}
            disabled={!prevState}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white text-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Undo2 className="w-4 h-4" /> 撤销
          </button>
          <button
            onClick={reset}
            className="px-3 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-sm flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> 重开
          </button>
        </div>
      </div>

      {/* Board */}
      <div className={`relative p-3.5 rounded-3xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-200 border-slate-300'}`}>
        <div className="grid grid-cols-4 gap-3 aspect-square">
          {board.flat().map((val, idx) => (
            <div
              key={idx}
              className={`rounded-2xl flex items-center justify-center font-extrabold transition-all duration-150 select-none ${
                val >= 1024 ? 'text-2xl sm:text-3xl' : val >= 128 ? 'text-3xl sm:text-4xl' : 'text-3xl sm:text-4xl'
              } ${TILE_COLORS[val] || 'bg-fuchsia-600 text-white'}`}
            >
              {val || ''}
            </div>
          ))}
        </div>

        {(gameOver || won) && (
          <div className="absolute inset-0 rounded-3xl bg-slate-950/75 backdrop-blur-xs flex flex-col items-center justify-center gap-3 text-white">
            <div className="text-4xl">{won ? '🎉' : '😢'}</div>
            <div className="text-2xl font-extrabold">{won ? '恭喜合成 2048！' : '游戏结束'}</div>
            <div className="text-sm text-slate-300">最终得分：{score}</div>
            <div className="flex gap-2 mt-1">
              {won && (
                <button
                  onClick={() => setWon(false)}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 font-semibold text-sm cursor-pointer"
                >
                  继续挑战
                </button>
              )}
              <button
                onClick={reset}
                className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 font-semibold text-sm cursor-pointer"
              >
                再来一局
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Touch / Mouse Controls */}
      <div className="flex flex-col items-center gap-2">
        <button
          onClick={() => handleMove('up')}
          className="w-14 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold cursor-pointer"
        >
          ↑
        </button>
        <div className="flex gap-2">
          <button
            onClick={() => handleMove('left')}
            className="w-14 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold cursor-pointer"
          >
            ←
          </button>
          <button
            onClick={() => handleMove('down')}
            className="w-14 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold cursor-pointer"
          >
            ↓
          </button>
          <button
            onClick={() => handleMove('right')}
            className="w-14 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold cursor-pointer"
          >
            →
          </button>
        </div>
        <p className="text-xs text-slate-400 mt-1">支持键盘方向键或 WASD 操作</p>
      </div>
    </div>
  );
};
