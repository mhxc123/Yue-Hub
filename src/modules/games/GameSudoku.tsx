import React, { useState } from 'react';
import { Lightbulb, RotateCcw, CheckCircle2 } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

function generateSolvedBoard(): number[][] {
  const board = Array.from({ length: 9 }, () => Array(9).fill(0));
  const isValid = (r: number, c: number, n: number) => {
    for (let i = 0; i < 9; i++) {
      if (board[r][i] === n || board[i][c] === n) return false;
    }
    const br = Math.floor(r / 3) * 3;
    const bc = Math.floor(c / 3) * 3;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (board[br + i][bc + j] === n) return false;
      }
    }
    return true;
  };
  const fill = (pos = 0): boolean => {
    if (pos === 81) return true;
    const r = Math.floor(pos / 9);
    const c = pos % 9;
    const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
    for (const n of nums) {
      if (isValid(r, c, n)) {
        board[r][c] = n;
        if (fill(pos + 1)) return true;
        board[r][c] = 0;
      }
    }
    return false;
  };
  fill();
  return board;
}

function makePuzzle(holes: number) {
  const solution = generateSolvedBoard();
  const puzzle = solution.map((r) => [...r]);
  let removed = 0;
  while (removed < holes) {
    const r = Math.floor(Math.random() * 9);
    const c = Math.floor(Math.random() * 9);
    if (puzzle[r][c] !== 0) {
      puzzle[r][c] = 0;
      removed++;
    }
  }
  const fixed = puzzle.map((row) => row.map((v) => v !== 0));
  return { solution, puzzle, fixed };
}

export const GameSudoku: React.FC = () => {
  const [holes, setHoles] = useState(36);
  const [state, setState] = useState(() => makePuzzle(36));
  const [board, setBoard] = useState<number[][]>(() => state.puzzle.map((r) => [...r]));
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [solved, setSolved] = useState(false);

  const newGame = (h = holes) => {
    const next = makePuzzle(h);
    setHoles(h);
    setState(next);
    setBoard(next.puzzle.map((r) => [...r]));
    setSelected(null);
    setSolved(false);
    audioEngine.playSfx('click');
  };

  const hasConflict = (r: number, c: number, val: number) => {
    if (val === 0) return false;
    for (let i = 0; i < 9; i++) {
      if (i !== c && board[r][i] === val) return true;
      if (i !== r && board[i][c] === val) return true;
    }
    const br = Math.floor(r / 3) * 3;
    const bc = Math.floor(c / 3) * 3;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if ((br + i !== r || bc + j !== c) && board[br + i][bc + j] === val) return true;
      }
    }
    return false;
  };

  const setNum = (n: number) => {
    if (!selected || solved) return;
    const [r, c] = selected;
    if (state.fixed[r][c]) return;
    const next = board.map((row) => [...row]);
    next[r][c] = n;
    setBoard(next);
    audioEngine.playSfx('move');

    const complete = next.every((row, ri) => row.every((v, ci) => v === state.solution[ri][ci]));
    if (complete) {
      setSolved(true);
      audioEngine.playSfx('win');
    }
  };

  const giveHint = () => {
    if (solved) return;
    if (selected && !state.fixed[selected[0]][selected[1]]) {
      setNum(state.solution[selected[0]][selected[1]]);
      return;
    }
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] !== state.solution[r][c]) {
          const next = board.map((row) => [...row]);
          next[r][c] = state.solution[r][c];
          setBoard(next);
          setSelected([r, c]);
          audioEngine.playSfx('pop');
          return;
        }
      }
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {[
            { label: '简单', h: 32 },
            { label: '中等', h: 44 },
            { label: '困难', h: 52 },
          ].map((d) => (
            <button
              key={d.label}
              onClick={() => newGame(d.h)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                holes === d.h ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            onClick={giveHint}
            className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5" /> 智能提示
          </button>
          <button
            onClick={() => newGame(holes)}
            className="px-3 py-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 新题
          </button>
        </div>
      </div>

      {solved && (
        <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-center font-bold text-sm flex items-center justify-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> 恭喜！数独完美通关！
        </div>
      )}

      <div className="grid grid-cols-9 bg-slate-900 p-2 rounded-2xl border-2 border-slate-700 shadow-2xl">
        {board.map((row, r) =>
          row.map((val, c) => {
            const isSel = selected?.[0] === r && selected?.[1] === c;
            const isFixed = state.fixed[r][c];
            const conflict = hasConflict(r, c, val);
            return (
              <button
                key={`${r}-${c}`}
                onClick={() => setSelected([r, c])}
                className={`aspect-square flex items-center justify-center text-lg sm:text-xl font-bold transition-colors cursor-pointer border border-slate-800/80 ${
                  c % 3 === 2 && c !== 8 ? 'border-r-2 border-r-indigo-500/60' : ''
                } ${r % 3 === 2 && r !== 8 ? 'border-b-2 border-b-indigo-500/60' : ''} ${
                  isSel
                    ? 'bg-indigo-500/40 text-white'
                    : conflict
                    ? 'bg-rose-500/25 text-rose-400'
                    : isFixed
                    ? 'bg-slate-800/70 text-slate-200'
                    : 'bg-slate-950/60 text-cyan-400 hover:bg-slate-800/40'
                }`}
              >
                {val || ''}
              </button>
            );
          })
        )}
      </div>

      <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => (
          <button
            key={n}
            onClick={() => setNum(n)}
            className="py-2.5 rounded-xl bg-slate-800 hover:bg-indigo-500 text-white font-bold text-sm transition-colors cursor-pointer"
          >
            {n === 0 ? '清除' : n}
          </button>
        ))}
      </div>
    </div>
  );
};
