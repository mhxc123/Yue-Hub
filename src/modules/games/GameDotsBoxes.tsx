import React, { useState, useEffect, useCallback } from 'react';
import { RotateCcw, Cpu, Users } from 'lucide-react';

const N = 4; // 4x4 boxes (5x5 dots)

interface EdgeMove {
  type: 'h' | 'v';
  r: number;
  c: number;
}

export const GameDotsBoxes: React.FC = () => {
  const [vsAi, setVsAi] = useState(true);
  // hEdges: (N+1) x N, vEdges: N x (N+1), boxes: N x N (0=none, 1=P1, 2=P2/AI)
  const [hEdges, setHEdges] = useState<number[][]>(() =>
    Array.from({ length: N + 1 }, () => Array(N).fill(0))
  );
  const [vEdges, setVEdges] = useState<number[][]>(() =>
    Array.from({ length: N }, () => Array(N + 1).fill(0))
  );
  const [boxes, setBoxes] = useState<number[][]>(() =>
    Array.from({ length: N }, () => Array(N).fill(0))
  );
  const [turn, setTurn] = useState<1 | 2>(1);

  const reset = useCallback((aiMode = vsAi) => {
    setVsAi(aiMode);
    setHEdges(Array.from({ length: N + 1 }, () => Array(N).fill(0)));
    setVEdges(Array.from({ length: N }, () => Array(N + 1).fill(0)));
    setBoxes(Array.from({ length: N }, () => Array(N).fill(0)));
    setTurn(1);
  }, [vsAi]);

  const scores = boxes.reduce(
    (acc, row) => {
      row.forEach((v) => {
        if (v === 1) acc.p1++;
        else if (v === 2) acc.p2++;
      });
      return acc;
    },
    { p1: 0, p2: 0 }
  );

  const isOver = scores.p1 + scores.p2 === N * N;

  const countSides = (h: number[][], v: number[][], r: number, c: number) =>
    (h[r][c] ? 1 : 0) + (h[r + 1][c] ? 1 : 0) + (v[r][c] ? 1 : 0) + (v[r][c + 1] ? 1 : 0);

  const makeMove = useCallback(
    (move: EdgeMove, player: 1 | 2) => {
      const nextH = hEdges.map((row) => [...row]);
      const nextV = vEdges.map((row) => [...row]);
      if (move.type === 'h') {
        if (nextH[move.r][move.c]) return;
        nextH[move.r][move.c] = player;
      } else {
        if (nextV[move.r][move.c]) return;
        nextV[move.r][move.c] = player;
      }

      const nextB = boxes.map((row) => [...row]);
      let claimed = 0;
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          if (nextB[r][c] === 0 && countSides(nextH, nextV, r, c) === 4) {
            nextB[r][c] = player;
            claimed++;
          }
        }
      }

      setHEdges(nextH);
      setVEdges(nextV);
      setBoxes(nextB);
      if (claimed === 0) {
        setTurn(player === 1 ? 2 : 1);
      }
    },
    [hEdges, vEdges, boxes]
  );

  // Smart greedy AI
  useEffect(() => {
    if (!vsAi || turn !== 2 || isOver) return;
    const timer = window.setTimeout(() => {
      const allMoves: EdgeMove[] = [];
      for (let r = 0; r <= N; r++) {
        for (let c = 0; c < N; c++) {
          if (!hEdges[r][c]) allMoves.push({ type: 'h', r, c });
        }
      }
      for (let r = 0; r < N; r++) {
        for (let c = 0; c <= N; c++) {
          if (!vEdges[r][c]) allMoves.push({ type: 'v', r, c });
        }
      }
      if (allMoves.length === 0) return;

      const evalMove = (m: EdgeMove) => {
        const nh = hEdges.map((row) => [...row]);
        const nv = vEdges.map((row) => [...row]);
        if (m.type === 'h') nh[m.r][m.c] = 2;
        else nv[m.r][m.c] = 2;
        let completes = 0;
        let createsThird = 0;
        for (let r = 0; r < N; r++) {
          for (let c = 0; c < N; c++) {
            if (boxes[r][c] === 0) {
              const before = countSides(hEdges, vEdges, r, c);
              const after = countSides(nh, nv, r, c);
              if (after === 4) completes++;
              else if (before < 3 && after === 3) createsThird++;
            }
          }
        }
        return { completes, createsThird };
      };

      const scoring = allMoves.filter((m) => evalMove(m).completes > 0);
      if (scoring.length > 0) {
        makeMove(scoring[0], 2);
        return;
      }
      const safe = allMoves.filter((m) => evalMove(m).createsThird === 0);
      const pool = safe.length > 0 ? safe : allMoves;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      makeMove(pick, 2);
    }, 360);
    return () => window.clearTimeout(timer);
  }, [vsAi, turn, isOver, hEdges, vEdges, boxes, makeMove]);

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">⬜ 点格棋 · Dots & Boxes</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            轮流点击两点之间连线，围成方格即可得分并奖励额外一回合
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => reset(true)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border ${
              vsAi
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-white text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" /> 人机对战
          </button>
          <button
            onClick={() => reset(false)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border ${
              !vsAi
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-white text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> 双人同屏
          </button>
          <button
            onClick={() => reset(vsAi)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div
          className={`rounded-xl p-3 border flex items-center justify-between ${
            turn === 1 && !isOver
              ? 'bg-sky-50 border-sky-400 dark:bg-sky-500/15 dark:border-sky-500/50'
              : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800'
          }`}
        >
          <span className="text-xs font-semibold text-sky-700 dark:text-sky-300">🔵 玩家 1 (你)</span>
          <span className="text-xl font-bold text-sky-700 dark:text-sky-300 tabular-nums">{scores.p1}</span>
        </div>
        <div
          className={`rounded-xl p-3 border flex items-center justify-between ${
            turn === 2 && !isOver
              ? 'bg-rose-50 border-rose-400 dark:bg-rose-500/15 dark:border-rose-500/50'
              : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800'
          }`}
        >
          <span className="text-xs font-semibold text-rose-700 dark:text-rose-300">
            🔴 {vsAi ? 'AI 机器人' : '玩家 2'}
          </span>
          <span className="text-xl font-bold text-rose-700 dark:text-rose-300 tabular-nums">{scores.p2}</span>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 flex flex-col items-center">
        <div className="select-none">
          {Array.from({ length: N + 1 }).map((_, r) => (
            <React.Fragment key={`row-${r}`}>
              {/* Dots + Horizontal edges */}
              <div className="flex items-center">
                {Array.from({ length: N + 1 }).map((_, c) => (
                  <React.Fragment key={`h-${r}-${c}`}>
                    <div className="w-3.5 h-3.5 rounded-full bg-zinc-800 dark:bg-zinc-200 shrink-0" />
                    {c < N && (
                      <button
                        disabled={!!hEdges[r][c] || isOver || (vsAi && turn === 2)}
                        onClick={() => makeMove({ type: 'h', r, c }, turn)}
                        className={`w-14 sm:w-16 h-3 mx-0.5 rounded-full transition ${
                          hEdges[r][c] === 1
                            ? 'bg-sky-500'
                            : hEdges[r][c] === 2
                            ? 'bg-rose-500'
                            : 'bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-600'
                        }`}
                      />
                    )}
                  </React.Fragment>
                ))}
              </div>

              {/* Vertical edges + Boxes */}
              {r < N && (
                <div className="flex items-center my-0.5">
                  {Array.from({ length: N + 1 }).map((_, c) => (
                    <React.Fragment key={`v-${r}-${c}`}>
                      <button
                        disabled={!!vEdges[r][c] || isOver || (vsAi && turn === 2)}
                        onClick={() => makeMove({ type: 'v', r, c }, turn)}
                        className={`w-3 h-14 sm:h-16 mx-[1px] rounded-full transition ${
                          vEdges[r][c] === 1
                            ? 'bg-sky-500'
                            : vEdges[r][c] === 2
                            ? 'bg-rose-500'
                            : 'bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-600'
                        }`}
                      />
                      {c < N && (
                        <div
                          className={`w-14 sm:w-16 h-14 sm:h-16 mx-0.5 rounded-lg flex items-center justify-center text-sm font-bold transition ${
                            boxes[r][c] === 1
                              ? 'bg-sky-100 text-sky-700 dark:bg-sky-500/25 dark:text-sky-300'
                              : boxes[r][c] === 2
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/25 dark:text-rose-300'
                              : 'bg-transparent'
                          }`}
                        >
                          {boxes[r][c] === 1 ? 'P1' : boxes[r][c] === 2 ? (vsAi ? 'AI' : 'P2') : ''}
                        </div>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        {isOver && (
          <div className="mt-5 w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700 rounded-xl p-4 text-center space-y-2">
            <div className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              {scores.p1 > scores.p2
                ? '🎉 玩家 1 获胜！'
                : scores.p2 > scores.p1
                ? vsAi
                  ? '🤖 AI 获胜，再来一局反杀！'
                  : '🎉 玩家 2 获胜！'
                : '🤝 平局！旗鼓相当！'}
            </div>
            <button
              onClick={() => reset(vsAi)}
              className="px-4 py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
            >
              再来一局
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
