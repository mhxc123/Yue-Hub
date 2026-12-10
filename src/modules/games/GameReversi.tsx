import React, { useState } from 'react';
import { Bot, RotateCcw, Users } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

type Cell = 0 | 1 | 2; // 1=Black, 2=White
const DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const WEIGHTS = [
  [100, -20, 10, 5, 5, 10, -20, 100],
  [-20, -40, -2, -2, -2, -2, -40, -20],
  [10, -2, 5, 1, 1, 5, -2, 10],
  [5, -2, 1, 1, 1, 1, -2, 5],
  [5, -2, 1, 1, 1, 1, -2, 5],
  [10, -2, 5, 1, 1, 5, -2, 10],
  [-20, -40, -2, -2, -2, -2, -40, -20],
  [100, -20, 10, 5, 5, 10, -20, 100],
];

function initialBoard(): Cell[][] {
  const b: Cell[][] = Array.from({ length: 8 }, () => Array(8).fill(0));
  b[3][3] = 2; b[4][4] = 2;
  b[3][4] = 1; b[4][3] = 1;
  return b;
}

function getFlips(b: Cell[][], r: number, c: number, player: Cell): [number, number][] {
  if (b[r][c] !== 0) return [];
  const opp: Cell = player === 1 ? 2 : 1;
  const flips: [number, number][] = [];
  for (const [dr, dc] of DIRS) {
    const line: [number, number][] = [];
    let nr = r + dr, nc = c + dc;
    while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr][nc] === opp) {
      line.push([nr, nc]);
      nr += dr;
      nc += dc;
    }
    if (line.length > 0 && nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr][nc] === player) {
      flips.push(...line);
    }
  }
  return flips;
}

function validMoves(b: Cell[][], player: Cell): [number, number][] {
  const res: [number, number][] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (getFlips(b, r, c, player).length > 0) res.push([r, c]);
    }
  }
  return res;
}

function applyMove(b: Cell[][], r: number, c: number, player: Cell): Cell[][] {
  const next = b.map((row) => [...row]);
  const flips = getFlips(next, r, c, player);
  next[r][c] = player;
  flips.forEach(([fr, fc]) => { next[fr][fc] = player; });
  return next;
}

export const GameReversi: React.FC = () => {
  const [board, setBoard] = useState<Cell[][]>(initialBoard);
  const [turn, setTurn] = useState<Cell>(1);
  const [vsAi, setVsAi] = useState(true);
  const [gameOver, setGameOver] = useState(false);

  const reset = () => {
    setBoard(initialBoard());
    setTurn(1);
    setGameOver(false);
    audioEngine.playSfx('click');
  };

  const runAi = (b: Cell[][]) => {
    setTimeout(() => {
      const moves = validMoves(b, 2);
      if (moves.length === 0) {
        if (validMoves(b, 1).length === 0) setGameOver(true);
        else setTurn(1);
        return;
      }
      let best = moves[0];
      let bestScore = -9999;
      for (const [r, c] of moves) {
        const s = WEIGHTS[r][c] + getFlips(b, r, c, 2).length * 2;
        if (s > bestScore) {
          bestScore = s;
          best = [r, c];
        }
      }
      const next = applyMove(b, best[0], best[1], 2);
      audioEngine.playSfx('move');
      setBoard(next);
      if (validMoves(next, 1).length > 0) {
        setTurn(1);
      } else if (validMoves(next, 2).length > 0) {
        runAi(next);
      } else {
        setGameOver(true);
      }
    }, 380);
  };

  const clickCell = (r: number, c: number) => {
    if (gameOver || (vsAi && turn === 2)) return;
    if (getFlips(board, r, c, turn).length === 0) return;
    const next = applyMove(board, r, c, turn);
    audioEngine.playSfx('pop');
    setBoard(next);

    const opp: Cell = turn === 1 ? 2 : 1;
    if (validMoves(next, opp).length > 0) {
      setTurn(opp);
      if (vsAi && opp === 2) runAi(next);
    } else if (validMoves(next, turn).length === 0) {
      setGameOver(true);
      audioEngine.playSfx('win');
    }
  };

  const blackCnt = board.flat().filter((x) => x === 1).length;
  const whiteCnt = board.flat().filter((x) => x === 2).length;
  const hints = validMoves(board, turn);
  const isHint = (r: number, c: number) => hints.some(([hr, hc]) => hr === r && hc === c);

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          <button
            onClick={() => { setVsAi(true); reset(); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer ${
              vsAi ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
            }`}
          >
            <Bot className="w-3.5 h-3.5" /> 人机对战
          </button>
          <button
            onClick={() => { setVsAi(false); reset(); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer ${
              !vsAi ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> 双人同屏
          </button>
        </div>

        <div className="flex items-center gap-3 text-sm font-bold">
          <span>⚫ {blackCnt}</span>
          <span>⚪ {whiteCnt}</span>
          <button onClick={reset} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs flex items-center gap-1 cursor-pointer">
            <RotateCcw className="w-3.5 h-3.5" /> 重开
          </button>
        </div>
      </div>

      {gameOver && (
        <div className="p-3 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-center font-bold text-sm">
          {blackCnt > whiteCnt ? '🎉 黑棋获胜！' : whiteCnt > blackCnt ? '🎉 白棋获胜！' : '🤝 平局！'}
        </div>
      )}

      <div className="grid grid-cols-8 gap-1 p-2.5 rounded-2xl bg-emerald-800 border-4 border-emerald-950 shadow-xl aspect-square">
        {board.map((row, r) =>
          row.map((cell, c) => (
            <button
              key={`${r}-${c}`}
              onClick={() => clickCell(r, c)}
              className="rounded-lg bg-emerald-700 hover:bg-emerald-600/90 flex items-center justify-center relative cursor-pointer"
            >
              {cell !== 0 ? (
                <span
                  className={`w-[80%] h-[80%] rounded-full shadow-md transition-all ${
                    cell === 1 ? 'bg-zinc-900' : 'bg-white'
                  }`}
                />
              ) : isHint(r, c) ? (
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-300/60" />
              ) : null}
            </button>
          ))
        )}
      </div>
      <p className="text-center text-xs text-slate-400">
        当前回合：{turn === 1 ? '⚫ 黑棋' : '⚪ 白棋'} · 绿点表示可落子并翻转对方棋子的位置
      </p>
    </div>
  );
};
