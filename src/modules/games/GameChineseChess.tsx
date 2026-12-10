import React, { useState } from 'react';
import { RotateCcw, Undo2 } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

type Side = 'r' | 'b';
type PieceType = 'K' | 'A' | 'E' | 'H' | 'R' | 'C' | 'P';
interface Piece {
  side: Side;
  type: PieceType;
  label: string;
}

const LABELS: Record<Side, Record<PieceType, string>> = {
  r: { K: '帅', A: '仕', E: '相', H: '傌', R: '俥', C: '炮', P: '兵' },
  b: { K: '将', A: '士', E: '象', H: '马', R: '车', C: '砲', P: '卒' },
};

function makePiece(side: Side, type: PieceType): Piece {
  return { side, type, label: LABELS[side][type] };
}

function initialBoard(): (Piece | null)[][] {
  const b: (Piece | null)[][] = Array.from({ length: 10 }, () => Array(9).fill(null));
  const back: PieceType[] = ['R', 'H', 'E', 'A', 'K', 'A', 'E', 'H', 'R'];
  back.forEach((t, c) => {
    b[0][c] = makePiece('b', t);
    b[9][c] = makePiece('r', t);
  });
  b[2][1] = makePiece('b', 'C'); b[2][7] = makePiece('b', 'C');
  b[7][1] = makePiece('r', 'C'); b[7][7] = makePiece('r', 'C');
  [0, 2, 4, 6, 8].forEach((c) => {
    b[3][c] = makePiece('b', 'P');
    b[6][c] = makePiece('r', 'P');
  });
  return b;
}

function canMovePiece(b: (Piece | null)[][], r1: number, c1: number, r2: number, c2: number): boolean {
  const p = b[r1][c1];
  if (!p) return false;
  const target = b[r2][c2];
  if (target && target.side === p.side) return false;
  const dr = r2 - r1;
  const dc = c2 - c1;
  const adr = Math.abs(dr);
  const adc = Math.abs(dc);

  const countBetween = () => {
    let cnt = 0;
    if (r1 === r2) {
      for (let c = Math.min(c1, c2) + 1; c < Math.max(c1, c2); c++) if (b[r1][c]) cnt++;
    } else if (c1 === c2) {
      for (let r = Math.min(r1, r2) + 1; r < Math.max(r1, r2); r++) if (b[r][c1]) cnt++;
    }
    return cnt;
  };

  if (p.type === 'R') {
    if (r1 !== r2 && c1 !== c2) return false;
    return countBetween() === 0;
  }
  if (p.type === 'C') {
    if (r1 !== r2 && c1 !== c2) return false;
    const between = countBetween();
    return target ? between === 1 : between === 0;
  }
  if (p.type === 'H') {
    if (!((adr === 2 && adc === 1) || (adr === 1 && adc === 2))) return false;
    const legR = adr === 2 ? r1 + dr / 2 : r1;
    const legC = adc === 2 ? c1 + dc / 2 : c1;
    return !b[legR][legC];
  }
  if (p.type === 'E') {
    if (adr !== 2 || adc !== 2) return false;
    if (p.side === 'r' && r2 < 5) return false;
    if (p.side === 'b' && r2 > 4) return false;
    return !b[r1 + dr / 2][c1 + dc / 2];
  }
  if (p.type === 'A') {
    if (adr !== 1 || adc !== 1 || c2 < 3 || c2 > 5) return false;
    return p.side === 'r' ? r2 >= 7 : r2 <= 2;
  }
  if (p.type === 'K') {
    if (adr + adc !== 1 || c2 < 3 || c2 > 5) return false;
    return p.side === 'r' ? r2 >= 7 : r2 <= 2;
  }
  if (p.type === 'P') {
    if (p.side === 'r') {
      if (r2 > r1) return false;
      if (r1 >= 5) return dr === -1 && dc === 0;
      return adr + adc === 1;
    } else {
      if (r2 < r1) return false;
      if (r1 <= 4) return dr === 1 && dc === 0;
      return adr + adc === 1;
    }
  }
  return false;
}

export const GameChineseChess: React.FC = () => {
  const [board, setBoard] = useState<(Piece | null)[][]>(initialBoard);
  const [turn, setTurn] = useState<Side>('r');
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [history, setHistory] = useState<(Piece | null)[][][]>([]);
  const [winner, setWinner] = useState<Side | null>(null);

  const reset = () => {
    setBoard(initialBoard());
    setTurn('r');
    setSelected(null);
    setHistory([]);
    setWinner(null);
    audioEngine.playSfx('click');
  };

  const undo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setBoard(prev);
    setHistory((h) => h.slice(0, -1));
    setTurn((t) => (t === 'r' ? 'b' : 'r'));
    setSelected(null);
    setWinner(null);
  };

  const clickCell = (r: number, c: number) => {
    if (winner) return;
    const clicked = board[r][c];

    if (selected) {
      const [sr, sc] = selected;
      if (sr === r && sc === c) {
        setSelected(null);
        return;
      }
      if (clicked && clicked.side === turn) {
        setSelected([r, c]);
        return;
      }
      if (canMovePiece(board, sr, sc, r, c)) {
        const snap = board.map((row) => row.map((p) => (p ? { ...p } : null)));
        const next = board.map((row) => row.map((p) => (p ? { ...p } : null)));
        const captured = next[r][c];
        next[r][c] = next[sr][sc];
        next[sr][sc] = null;

        setHistory((h) => [...h, snap]);
        setBoard(next);
        setSelected(null);
        if (captured?.type === 'K') {
          setWinner(turn);
          audioEngine.playSfx('win');
        } else {
          audioEngine.playSfx(captured ? 'pop' : 'move');
          setTurn(turn === 'r' ? 'b' : 'r');
        }
        return;
      }
    }

    if (clicked && clicked.side === turn) {
      setSelected([r, c]);
      audioEngine.playSfx('click');
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm font-bold">
          {winner
            ? winner === 'r'
              ? '🎉 红方胜出！'
              : '🎉 黑方胜出！'
            : `当前回合：${turn === 'r' ? '🔴 红方先走' : '⚫ 黑方走子'}`}
        </div>
        <div className="flex gap-2">
          <button onClick={undo} disabled={!history.length} className="px-3 py-1.5 rounded-xl bg-slate-800 disabled:opacity-40 text-xs font-semibold flex items-center gap-1 cursor-pointer">
            <Undo2 className="w-3.5 h-3.5" /> 悔棋
          </button>
          <button onClick={reset} className="px-3 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1 cursor-pointer">
            <RotateCcw className="w-3.5 h-3.5" /> 新局
          </button>
        </div>
      </div>

      <div className="overflow-x-auto flex justify-center">
        <div className="p-3 rounded-2xl bg-[#f3d9b1] border-4 border-[#8c5a2b] shadow-lg select-none">
          {[0, 1].map((half) => (
            <React.Fragment key={half}>
              <div className="grid grid-cols-9 gap-0.5">
                {board.slice(half * 5, half * 5 + 5).map((row, localR) => {
                  const r = half * 5 + localR;
                  return row.map((piece, c) => {
                    const isSel = selected?.[0] === r && selected?.[1] === c;
                    const isLegal = selected ? canMovePiece(board, selected[0], selected[1], r, c) : false;
                    return (
                      <button
                        key={`${r}-${c}`}
                        onClick={() => clickCell(r, c)}
                        className="relative w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center cursor-pointer"
                      >
                        <span className="absolute inset-x-0 top-1/2 h-[1px] bg-[#8c5a2b]/45 pointer-events-none" />
                        <span className="absolute inset-y-0 left-1/2 w-[1px] bg-[#8c5a2b]/45 pointer-events-none" />

                        {piece ? (
                          <span
                            className={`relative z-10 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#fff8eb] border-2 font-bold text-base sm:text-lg flex items-center justify-center shadow-md transition-transform ${
                              piece.side === 'r' ? 'text-red-600 border-red-600' : 'text-zinc-900 border-zinc-800'
                            } ${isSel ? 'scale-110 ring-2 ring-amber-500' : ''} ${
                              isLegal ? 'ring-2 ring-emerald-500' : ''
                            }`}
                          >
                            {piece.label}
                          </span>
                        ) : isLegal ? (
                          <span className="relative z-10 w-3 h-3 rounded-full bg-emerald-600/70" />
                        ) : null}
                      </button>
                    );
                  });
                })}
              </div>
              {half === 0 && (
                <div className="my-1 py-1.5 border-y-2 border-[#8c5a2b]/60 bg-[#ecd0a3]/60 flex justify-around items-center text-sm font-extrabold text-[#7a4b21] tracking-[0.5em]">
                  <span>楚河</span>
                  <span>汉界</span>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
      <p className="text-center text-xs text-slate-400">支持完整象棋走子规则（马别腿、象塞眼、炮隔山打牛、兵过河），绿点为可走位置</p>
    </div>
  );
};
