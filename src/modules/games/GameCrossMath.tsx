import React, { useState, useCallback } from 'react';
import { RotateCcw, CheckCircle2 } from 'lucide-react';

interface Puzzle {
  // a op1 b = r1
  // op3   op4
  // c op2 d = r2
  // =     =
  // c1    c2
  nums: [number, number, number, number]; // a, b, c, d
  op1: '+' | '-';
  op2: '+' | '-';
  op3: '+' | '-';
  op4: '+' | '-';
  r1: number;
  r2: number;
  c1: number;
  c2: number;
  pool: number[];
}

function calc(x: number, op: '+' | '-', y: number) {
  return op === '+' ? x + y : x - y;
}

function makePuzzle(): Puzzle {
  const a = 2 + Math.floor(Math.random() * 14);
  const b = 1 + Math.floor(Math.random() * 12);
  const c = 2 + Math.floor(Math.random() * 14);
  const d = 1 + Math.floor(Math.random() * 12);
  const op1: '+' | '-' = Math.random() < 0.65 ? '+' : '-';
  const op2: '+' | '-' = Math.random() < 0.65 ? '+' : '-';
  const op3: '+' | '-' = Math.random() < 0.65 ? '+' : '-';
  const op4: '+' | '-' = Math.random() < 0.65 ? '+' : '-';

  const pool = [a, b, c, d].sort(() => Math.random() - 0.5);
  return {
    nums: [a, b, c, d],
    op1,
    op2,
    op3,
    op4,
    r1: calc(a, op1, b),
    r2: calc(c, op2, d),
    c1: calc(a, op3, c),
    c2: calc(b, op4, d),
    pool,
  };
}

export const GameCrossMath: React.FC = () => {
  const [puzzle, setPuzzle] = useState<Puzzle>(() => makePuzzle());
  const [slots, setSlots] = useState<(number | null)[]>([null, null, null, null]);
  const [usedPoolIdx, setUsedPoolIdx] = useState<(number | null)[]>([null, null, null, null]);
  const [activeSlot, setActiveSlot] = useState<number>(0);
  const [solvedCount, setSolvedCount] = useState(0);

  const nextPuzzle = useCallback(() => {
    setPuzzle(makePuzzle());
    setSlots([null, null, null, null]);
    setUsedPoolIdx([null, null, null, null]);
    setActiveSlot(0);
  }, []);

  const allFilled = slots.every((v) => v !== null);
  const isCorrect =
    allFilled &&
    calc(slots[0]!, puzzle.op1, slots[1]!) === puzzle.r1 &&
    calc(slots[2]!, puzzle.op2, slots[3]!) === puzzle.r2 &&
    calc(slots[0]!, puzzle.op3, slots[2]!) === puzzle.c1 &&
    calc(slots[1]!, puzzle.op4, slots[3]!) === puzzle.c2;

  const pickPool = (pIdx: number) => {
    if (usedPoolIdx.includes(pIdx) || isCorrect) return;
    const nextSlots = [...slots];
    const nextUsed = [...usedPoolIdx];
    nextSlots[activeSlot] = puzzle.pool[pIdx];
    nextUsed[activeSlot] = pIdx;
    setSlots(nextSlots);
    setUsedPoolIdx(nextUsed);

    const nextEmpty = nextSlots.findIndex((v) => v === null);
    if (nextEmpty !== -1) setActiveSlot(nextEmpty);

    if (
      nextSlots.every((v) => v !== null) &&
      calc(nextSlots[0]!, puzzle.op1, nextSlots[1]!) === puzzle.r1 &&
      calc(nextSlots[2]!, puzzle.op2, nextSlots[3]!) === puzzle.r2 &&
      calc(nextSlots[0]!, puzzle.op3, nextSlots[2]!) === puzzle.c1 &&
      calc(nextSlots[1]!, puzzle.op4, nextSlots[3]!) === puzzle.c2
    ) {
      setSolvedCount((c) => c + 1);
    }
  };

  const clearSlot = (sIdx: number) => {
    if (isCorrect) return;
    const nextSlots = [...slots];
    const nextUsed = [...usedPoolIdx];
    nextSlots[sIdx] = null;
    nextUsed[sIdx] = null;
    setSlots(nextSlots);
    setUsedPoolIdx(nextUsed);
    setActiveSlot(sIdx);
  };

  const SlotBtn = ({ idx }: { idx: number }) => (
    <button
      onClick={() => (slots[idx] !== null ? clearSlot(idx) : setActiveSlot(idx))}
      className={`w-14 h-14 rounded-xl border-2 text-lg font-bold transition ${
        isCorrect
          ? 'bg-emerald-50 border-emerald-400 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
          : activeSlot === idx
          ? 'bg-sky-50 border-sky-500 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
          : 'bg-white dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100'
      }`}
    >
      {slots[idx] ?? '?'}
    </button>
  );

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">✖️ 十字算术填数谜题</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            将下方 4 个候选数字填入空位，使横向与纵向共 4 条算式同时成立（已通关 {solvedCount} 题）
          </p>
        </div>
        <button
          onClick={nextPuzzle}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200"
        >
          <RotateCcw className="w-3.5 h-3.5" /> 换一题
        </button>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 flex flex-col items-center gap-6">
        {/* 5x5 Cross Grid */}
        <div className="grid grid-cols-5 gap-2 items-center justify-items-center text-lg font-bold text-zinc-600 dark:text-zinc-300">
          <SlotBtn idx={0} />
          <span>{puzzle.op1}</span>
          <SlotBtn idx={1} />
          <span>=</span>
          <div className="w-14 h-14 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-900 dark:text-zinc-100">
            {puzzle.r1}
          </div>

          <span>{puzzle.op3}</span>
          <span />
          <span>{puzzle.op4}</span>
          <span />
          <span />

          <SlotBtn idx={2} />
          <span>{puzzle.op2}</span>
          <SlotBtn idx={3} />
          <span>=</span>
          <div className="w-14 h-14 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-900 dark:text-zinc-100">
            {puzzle.r2}
          </div>

          <span>=</span>
          <span />
          <span>=</span>
          <span />
          <span />

          <div className="w-14 h-14 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-900 dark:text-zinc-100">
            {puzzle.c1}
          </div>
          <span />
          <div className="w-14 h-14 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-900 dark:text-zinc-100">
            {puzzle.c2}
          </div>
          <span />
          <span />
        </div>

        {/* Pool */}
        <div className="flex items-center gap-3">
          {puzzle.pool.map((n, pIdx) => {
            const used = usedPoolIdx.includes(pIdx);
            return (
              <button
                key={pIdx}
                onClick={() => pickPool(pIdx)}
                disabled={used || isCorrect}
                className={`w-12 h-12 rounded-xl font-bold text-base border transition ${
                  used
                    ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 border-transparent opacity-40'
                    : 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 border-transparent hover:scale-105'
                }`}
              >
                {n}
              </button>
            );
          })}
        </div>

        {isCorrect && (
          <div className="w-full rounded-xl p-4 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-between">
            <span className="text-sm font-semibold text-emerald-800 dark:text-emerald-200 inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 全部 4 条算式完全正确！
            </span>
            <button
              onClick={nextPuzzle}
              className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium"
            >
              下一题 →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
