import React, { useState } from 'react';
import { Bot, RotateCcw, Undo2, Users } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

const SIZE = 15;
type Stone = 0 | 1 | 2; // 1 = Black, 2 = White

function checkWin(board: Stone[][], r: number, c: number, player: Stone): [number, number][] | null {
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (const [dr, dc] of dirs) {
    const line: [number, number][] = [[r, c]];
    for (let s = 1; s < 5; s++) {
      const nr = r + dr * s;
      const nc = c + dc * s;
      if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === player) line.push([nr, nc]);
      else break;
    }
    for (let s = 1; s < 5; s++) {
      const nr = r - dr * s;
      const nc = c - dc * s;
      if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === player) line.push([nr, nc]);
      else break;
    }
    if (line.length >= 5) return line;
  }
  return null;
}

function evaluatePoint(board: Stone[][], r: number, c: number, player: Stone): number {
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  let score = 0;
  for (const [dr, dc] of dirs) {
    let count = 1;
    let openEnds = 0;
    for (const sign of [1, -1]) {
      let step = 1;
      while (true) {
        const nr = r + dr * step * sign;
        const nc = c + dc * step * sign;
        if (nr < 0 || nr >= SIZE || nc < 0 || nc >= SIZE) break;
        if (board[nr][nc] === player) {
          count++;
          step++;
        } else {
          if (board[nr][nc] === 0) openEnds++;
          break;
        }
      }
    }
    if (count >= 5) score += 100000;
    else if (count === 4 && openEnds === 2) score += 15000;
    else if (count === 4 && openEnds === 1) score += 2500;
    else if (count === 3 && openEnds === 2) score += 2000;
    else if (count === 3 && openEnds === 1) score += 300;
    else if (count === 2 && openEnds === 2) score += 200;
    else if (count === 2 && openEnds === 1) score += 40;
  }
  return score;
}

function pickAiMove(board: Stone[][]): [number, number] | null {
  let bestScore = -1;
  let bestMove: [number, number] | null = null;
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] !== 0) continue;
      // Only consider near existing stones
      let near = false;
      for (let dr = -2; dr <= 2 && !near; dr++) {
        for (let dc = -2; dc <= 2 && !near; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] !== 0) near = true;
        }
      }
      if (!near) continue;
      const attack = evaluatePoint(board, r, c, 2);
      const defend = evaluatePoint(board, r, c, 1) * 1.1;
      const centerBonus = 14 - (Math.abs(r - 7) + Math.abs(c - 7));
      const total = attack + defend + centerBonus + Math.random() * 5;
      if (total > bestScore) {
        bestScore = total;
        bestMove = [r, c];
      }
    }
  }
  return bestMove || [7, 7];
}

export const GameGomoku: React.FC = () => {
  const [board, setBoard] = useState<Stone[][]>(() => Array.from({ length: SIZE }, () => Array(SIZE).fill(0)));
  const [turn, setTurn] = useState<Stone>(1);
  const [vsAi, setVsAi] = useState(true);
  const [history, setHistory] = useState<[number, number, Stone][]>([]);
  const [winner, setWinner] = useState<Stone>(0);
  const [winLine, setWinLine] = useState<[number, number][]>([]);

  const reset = () => {
    setBoard(Array.from({ length: SIZE }, () => Array(SIZE).fill(0)));
    setTurn(1);
    setHistory([]);
    setWinner(0);
    setWinLine([]);
    audioEngine.playSfx('click');
  };

  const place = (r: number, c: number) => {
    if (winner !== 0 || board[r][c] !== 0) return;
    const next = board.map((row) => [...row]);
    next[r][c] = turn;
    const nextHist: [number, number, Stone][] = [...history, [r, c, turn]];
    audioEngine.playSfx('pop');

    const line = checkWin(next, r, c, turn);
    if (line) {
      setBoard(next);
      setHistory(nextHist);
      setWinner(turn);
      setWinLine(line);
      audioEngine.playSfx('win');
      return;
    }

    if (vsAi && turn === 1) {
      const ai = pickAiMove(next);
      if (ai) {
        const [ar, ac] = ai;
        next[ar][ac] = 2;
        nextHist.push([ar, ac, 2]);
        const aiLine = checkWin(next, ar, ac, 2);
        if (aiLine) {
          setBoard(next);
          setHistory(nextHist);
          setWinner(2);
          setWinLine(aiLine);
          audioEngine.playSfx('gameover');
          return;
        }
      }
      setBoard(next);
      setHistory(nextHist);
      setTurn(1);
    } else {
      setBoard(next);
      setHistory(nextHist);
      setTurn(turn === 1 ? 2 : 1);
    }
  };

  const undo = () => {
    if (history.length === 0) return;
    const steps = vsAi && history.length >= 2 && winner === 0 ? 2 : 1;
    const nextHist = history.slice(0, -steps);
    const nextBoard: Stone[][] = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
    nextHist.forEach(([r, c, p]) => { nextBoard[r][c] = p; });
    setBoard(nextBoard);
    setHistory(nextHist);
    setWinner(0);
    setWinLine([]);
    setTurn(nextHist.length % 2 === 0 ? 1 : 2);
    audioEngine.playSfx('click');
  };

  const isWinCell = (r: number, c: number) => winLine.some(([wr, wc]) => wr === r && wc === c);
  const lastMove = history[history.length - 1];

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setVsAi(true); reset(); }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              vsAi ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <Bot className="w-4 h-4" /> 人机对战
          </button>
          <button
            onClick={() => { setVsAi(false); reset(); }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              !vsAi ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <Users className="w-4 h-4" /> 双人同屏
          </button>
        </div>

        <div className="text-sm font-bold">
          {winner === 1 ? '🎉 黑棋获胜！' : winner === 2 ? (vsAi ? '🤖 AI 白棋获胜！' : '🎉 白棋获胜！') : `当前执子：${turn === 1 ? '⚫ 黑棋' : '⚪ 白棋'}`}
        </div>

        <div className="flex gap-2">
          <button onClick={undo} disabled={!history.length} className="px-3 py-2 rounded-xl bg-slate-800 disabled:opacity-40 text-white text-xs flex items-center gap-1 cursor-pointer">
            <Undo2 className="w-3.5 h-3.5" /> 悔棋
          </button>
          <button onClick={reset} className="px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs flex items-center gap-1 cursor-pointer">
            <RotateCcw className="w-3.5 h-3.5" /> 重开
          </button>
        </div>
      </div>

      <div className="overflow-x-auto flex justify-center">
        <div
          className="inline-grid p-3 rounded-2xl bg-amber-200 border-4 border-amber-700/80 shadow-2xl"
          style={{ gridTemplateColumns: `repeat(${SIZE}, minmax(22px, 32px))` }}
        >
          {board.map((row, r) =>
            row.map((cell, c) => {
              const isLast = lastMove && lastMove[0] === r && lastMove[1] === c;
              const win = isWinCell(r, c);
              return (
                <button
                  key={`${r}-${c}`}
                  onClick={() => place(r, c)}
                  className="relative aspect-square flex items-center justify-center cursor-pointer"
                >
                  {/* Grid lines */}
                  <span className="absolute inset-x-0 top-1/2 h-[1px] bg-amber-900/45 pointer-events-none" />
                  <span className="absolute inset-y-0 left-1/2 w-[1px] bg-amber-900/45 pointer-events-none" />
                  {cell !== 0 && (
                    <span
                      className={`relative z-10 w-[82%] h-[82%] rounded-full shadow-md transition-transform ${
                        cell === 1
                          ? 'bg-gradient-to-br from-slate-700 to-black'
                          : 'bg-gradient-to-br from-white to-slate-300 border border-slate-400'
                      } ${win ? 'ring-2 ring-rose-500 scale-110' : isLast ? 'ring-2 ring-indigo-500' : ''}`}
                    />
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
