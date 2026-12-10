import React, { useState } from 'react';
import { Bot, RotateCcw, Users } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

const ROWS = 6;
const COLS = 7;
type Cell = 0 | 1 | 2;

function checkWin4(b: Cell[][], p: Cell): [number, number][] | null {
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (b[r][c] !== p) continue;
      for (const [dr, dc] of dirs) {
        const line: [number, number][] = [[r, c]];
        for (let k = 1; k < 4; k++) {
          const nr = r + dr * k, nc = c + dc * k;
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && b[nr][nc] === p) line.push([nr, nc]);
          else break;
        }
        if (line.length === 4) return line;
      }
    }
  }
  return null;
}

function dropRow(b: Cell[][], col: number): number {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (b[r][col] === 0) return r;
  }
  return -1;
}

function pickAiCol(b: Cell[][]): number {
  const valid = Array.from({ length: COLS }, (_, c) => c).filter((c) => dropRow(b, c) !== -1);
  // 1. Win immediately
  for (const c of valid) {
    const r = dropRow(b, c);
    const copy = b.map((row) => [...row]);
    copy[r][c] = 2;
    if (checkWin4(copy, 2)) return c;
  }
  // 2. Block player win
  for (const c of valid) {
    const r = dropRow(b, c);
    const copy = b.map((row) => [...row]);
    copy[r][c] = 1;
    if (checkWin4(copy, 1)) return c;
  }
  // 3. Prefer center columns
  const pref = [3, 2, 4, 1, 5, 0, 6];
  for (const c of pref) {
    if (valid.includes(c)) return c;
  }
  return valid[0];
}

export const GameConnect4: React.FC = () => {
  const [board, setBoard] = useState<Cell[][]>(() => Array.from({ length: ROWS }, () => Array(COLS).fill(0)));
  const [turn, setTurn] = useState<Cell>(1);
  const [vsAi, setVsAi] = useState(true);
  const [winner, setWinner] = useState<Cell | 3>(0); // 3 = draw
  const [winLine, setWinLine] = useState<[number, number][]>([]);

  const reset = () => {
    setBoard(Array.from({ length: ROWS }, () => Array(COLS).fill(0)));
    setTurn(1);
    setWinner(0);
    setWinLine([]);
    audioEngine.playSfx('click');
  };

  const playCol = (col: number) => {
    if (winner !== 0 || (vsAi && turn === 2)) return;
    const r = dropRow(board, col);
    if (r === -1) return;

    const next = board.map((row) => [...row]);
    next[r][col] = turn;
    audioEngine.playSfx('pop');

    const line = checkWin4(next, turn);
    if (line) {
      setBoard(next);
      setWinner(turn);
      setWinLine(line);
      audioEngine.playSfx('win');
      return;
    }
    if (next[0].every((x) => x !== 0)) {
      setBoard(next);
      setWinner(3);
      return;
    }

    if (vsAi && turn === 1) {
      setBoard(next);
      setTurn(2);
      setTimeout(() => {
        const aiCol = pickAiCol(next);
        const ar = dropRow(next, aiCol);
        if (ar === -1) return;
        const afterAi = next.map((row) => [...row]);
        afterAi[ar][aiCol] = 2;
        audioEngine.playSfx('move');
        const aiLine = checkWin4(afterAi, 2);
        if (aiLine) {
          setBoard(afterAi);
          setWinner(2);
          setWinLine(aiLine);
          audioEngine.playSfx('gameover');
        } else if (afterAi[0].every((x) => x !== 0)) {
          setBoard(afterAi);
          setWinner(3);
        } else {
          setBoard(afterAi);
          setTurn(1);
        }
      }, 320);
    } else {
      setBoard(next);
      setTurn(turn === 1 ? 2 : 1);
    }
  };

  const isWinCell = (r: number, c: number) => winLine.some(([wr, wc]) => wr === r && wc === c);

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

        <div className="text-sm font-bold">
          {winner === 1 ? '🎉 红方四连胜！' : winner === 2 ? '🤖 黄方四连胜！' : winner === 3 ? '🤝 平局' : `当前：${turn === 1 ? '🔴 红方' : '🟡 黄方'}`}
        </div>

        <button onClick={reset} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer">
          <RotateCcw className="w-3.5 h-3.5" /> 重开
        </button>
      </div>

      <div className="p-3 rounded-3xl bg-blue-700 border-4 border-blue-900 shadow-xl">
        <div className="grid grid-cols-7 gap-2">
          {board.map((row, r) =>
            row.map((cell, c) => (
              <button
                key={`${r}-${c}`}
                onClick={() => playCol(c)}
                className={`aspect-square rounded-full transition-all cursor-pointer shadow-inner ${
                  cell === 1
                    ? 'bg-rose-500'
                    : cell === 2
                    ? 'bg-amber-400'
                    : 'bg-blue-950/60 hover:bg-blue-950/40'
                } ${isWinCell(r, c) ? 'ring-4 ring-white scale-105' : ''}`}
              />
            ))
          )}
        </div>
      </div>
      <p className="text-center text-xs text-slate-400">点击任意一列投放棋子，率先横/竖/斜连成 4 子即获胜</p>
    </div>
  );
};
