import React, { useState, useEffect } from 'react';
import { RotateCcw, Lightbulb, Cpu, Users } from 'lucide-react';

type Mode = 'ai-normal' | 'ai-master' | 'pvp';

const PRESETS = [
  { name: '经典 3-5-7', piles: [3, 5, 7] },
  { name: '进阶 2-4-6-8', piles: [2, 4, 6, 8] },
  { name: '随机开局', piles: [] },
];

function makeRandomPiles(): number[] {
  const count = 3 + Math.floor(Math.random() * 2); // 3 or 4 piles
  return Array.from({ length: count }, () => 2 + Math.floor(Math.random() * 6));
}

function xorSum(piles: number[]): number {
  return piles.reduce((acc, v) => acc ^ v, 0);
}

export const GameNim: React.FC = () => {
  const [mode, setMode] = useState<Mode>('ai-master');
  const [misere, setMisere] = useState(false); // false: 拿走最后一颗胜; true: 拿走最后一颗负
  const [piles, setPiles] = useState<number[]>([3, 5, 7]);
  const [turn, setTurn] = useState<1 | 2>(1); // 1 = Player 1 (You), 2 = AI or Player 2
  const [selectedPile, setSelectedPile] = useState<number | null>(null);
  const [takeCount, setTakeCount] = useState<number>(1);
  const [winner, setWinner] = useState<string | null>(null);
  const [log, setLog] = useState<string>('轮到你：点击任意石子堆并选择要取走的数量');
  const [showHint, setShowHint] = useState(false);

  const reset = (presetPiles?: number[]) => {
    const next = presetPiles && presetPiles.length > 0 ? [...presetPiles] : makeRandomPiles();
    setPiles(next);
    setTurn(1);
    setSelectedPile(null);
    setTakeCount(1);
    setWinner(null);
    setLog('新局开始！轮到玩家 1 先手');
  };

  const applyMove = (pileIdx: number, count: number, actor: 1 | 2) => {
    const next = [...piles];
    next[pileIdx] = Math.max(0, next[pileIdx] - count);
    setPiles(next);
    setSelectedPile(null);
    setTakeCount(1);

    const remaining = next.reduce((a, b) => a + b, 0);
    const actorName = actor === 1 ? '你 (玩家1)' : mode === 'pvp' ? '玩家2' : 'AI';
    const otherName = actor === 1 ? (mode === 'pvp' ? '玩家2' : 'AI') : '你 (玩家1)';

    if (remaining === 0) {
      const winName = misere ? otherName : actorName;
      setWinner(winName);
      setLog(`${actorName} 取走了第 ${pileIdx + 1} 堆最后 ${count} 颗石子 — ${winName} 获胜！`);
    } else {
      setLog(`${actorName} 从第 ${pileIdx + 1} 堆取走了 ${count} 颗石子`);
      setTurn(actor === 1 ? 2 : 1);
    }
  };

  // AI Turn
  useEffect(() => {
    if (winner || turn !== 2 || mode === 'pvp') return;
    const timer = window.setTimeout(() => {
      const nonEmpty = piles
        .map((v, i) => ({ v, i }))
        .filter((item) => item.v > 0);
      if (nonEmpty.length === 0) return;

      let chosenPile = nonEmpty[0].i;
      let chosenTake = 1;

      const useOptimal = mode === 'ai-master' || Math.random() < 0.45;
      if (useOptimal) {
        const nimSum = xorSum(piles);
        const bigPiles = nonEmpty.filter((p) => p.v > 1);

        if (misere && bigPiles.length <= 1) {
          // Misere endgame
          if (bigPiles.length === 1) {
            const p = bigPiles[0];
            const onesCount = nonEmpty.length - 1;
            // Leave odd number of 1s for opponent
            const target = onesCount % 2 === 0 ? 1 : 0;
            chosenPile = p.i;
            chosenTake = p.v - target;
          } else {
            chosenPile = nonEmpty[0].i;
            chosenTake = 1;
          }
        } else if (nimSum !== 0) {
          for (const p of nonEmpty) {
            const target = p.v ^ nimSum;
            if (target < p.v) {
              chosenPile = p.i;
              chosenTake = p.v - target;
              break;
            }
          }
        } else {
          // Losing position, take 1 from largest pile
          const maxP = nonEmpty.reduce((a, b) => (b.v > a.v ? b : a));
          chosenPile = maxP.i;
          chosenTake = 1;
        }
      } else {
        const randP = nonEmpty[Math.floor(Math.random() * nonEmpty.length)];
        chosenPile = randP.i;
        chosenTake = 1 + Math.floor(Math.random() * randP.v);
      }

      applyMove(chosenPile, Math.max(1, Math.min(piles[chosenPile], chosenTake)), 2);
    }, 520);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, winner, mode, piles, misere]);

  const currentXor = xorSum(piles);

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🪨 尼姆博弈 · 抢石子</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            经典离散数学与博弈论游戏：每次从任意一堆取走至少 1 颗，{misere ? '被迫拿最后一颗者负' : '拿走最后一颗者胜'}
          </p>
        </div>
        <button
          onClick={() => reset([3, 5, 7])}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-50 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-200"
        >
          <RotateCcw className="w-3.5 h-3.5" /> 重置 3-5-7
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {([
            ['ai-normal', '普通 AI', Cpu],
            ['ai-master', '大师 AI', Cpu],
            ['pvp', '双人对战', Users],
          ] as const).map(([m, label, Icon]) => (
            <button
              key={m}
              onClick={() => {
                setMode(m);
                reset([3, 5, 7]);
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border ${
                mode === m
                  ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'bg-zinc-50 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              setMisere((v) => !v);
              reset([3, 5, 7]);
            }}
            className="px-2.5 py-1 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
          >
            规则：{misere ? '反常(末颗负)' : '标准(末颗胜)'}
          </button>
          <button
            onClick={() => setShowHint((h) => !h)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border ${
              showHint
                ? 'bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-500/20 dark:border-amber-500/40 dark:text-amber-300'
                : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" /> 异或提示
          </button>
        </div>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-zinc-500">切换开局：</span>
        {PRESETS.map((p) => (
          <button
            key={p.name}
            onClick={() => reset(p.piles)}
            className="px-2.5 py-1 rounded-lg text-xs bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400"
          >
            {p.name}
          </button>
        ))}
      </div>

      {/* Status & Hint */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">{log}</span>
          {!winner && (
            <span className="text-xs px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
              {turn === 1 ? '轮到：玩家 1' : mode === 'pvp' ? '轮到：玩家 2' : 'AI 思考中...'}
            </span>
          )}
        </div>
        {showHint && !winner && (
          <div className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/20 rounded-lg px-3 py-2">
            当前异或和 (Nim-Sum)：<strong>{piles.join(' ⊕ ')} = {currentXor}</strong>。
            {currentXor === 0
              ? ' 当前为必败态 (P-position)，若对手无失误则处于劣势。'
              : ' 当前为必胜态 (N-position)，只要操作后让剩余石子的异或和变为 0 即可掌控全局！'}
          </div>
        )}
      </div>

      {/* Piles */}
      <div className="space-y-3">
        {piles.map((count, idx) => {
          const isSelected = selectedPile === idx;
          const canSelect = !winner && count > 0 && (turn === 1 || mode === 'pvp');
          return (
            <div
              key={idx}
              onClick={() => {
                if (!canSelect) return;
                setSelectedPile(idx);
                setTakeCount(1);
              }}
              className={`bg-white dark:bg-zinc-900 border rounded-2xl p-4 transition cursor-pointer ${
                isSelected
                  ? 'border-zinc-900 dark:border-zinc-100 ring-2 ring-zinc-900/10 dark:ring-white/10'
                  : count === 0
                  ? 'border-zinc-100 dark:border-zinc-800/60 opacity-50 cursor-default'
                  : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-400'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-zinc-500">第 {idx + 1} 堆</span>
                <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 tabular-nums">
                  剩余 {count} 颗
                </span>
              </div>
              <div className="flex flex-wrap gap-2 min-h-[36px] items-center">
                {count === 0 ? (
                  <span className="text-xs text-zinc-400">已取空</span>
                ) : (
                  Array.from({ length: count }).map((_, sIdx) => {
                    const willTake = isSelected && sIdx >= count - takeCount;
                    return (
                      <div
                        key={sIdx}
                        className={`w-8 h-8 rounded-full border flex items-center justify-center text-sm transition ${
                          willTake
                            ? 'bg-rose-100 border-rose-400 text-rose-700 scale-90 dark:bg-rose-500/20 dark:border-rose-400'
                            : 'bg-zinc-100 border-zinc-300 text-zinc-700 dark:bg-zinc-800 dark:border-zinc-700'
                        }`}
                      >
                        🪨
                      </div>
                    );
                  })
                )}
              </div>

              {isSelected && (
                <div
                  className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-500">取走数量：</span>
                    <input
                      type="range"
                      min={1}
                      max={count}
                      value={takeCount}
                      onChange={(e) => setTakeCount(Number(e.target.value))}
                      className="w-28 accent-zinc-900 dark:accent-zinc-100"
                    />
                    <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100 w-6 text-center tabular-nums">
                      {takeCount}
                    </span>
                  </div>
                  <button
                    onClick={() => applyMove(idx, takeCount, turn)}
                    className="px-4 py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium hover:opacity-90"
                  >
                    确认取走 {takeCount} 颗
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {winner && (
        <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 rounded-2xl p-5 text-center space-y-2">
          <div className="text-3xl">🏆</div>
          <div className="text-lg font-bold text-emerald-900 dark:text-emerald-200">{winner} 赢得了本局！</div>
          <button
            onClick={() => reset([3, 5, 7])}
            className="mt-1 px-5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
          >
            再来一局
          </button>
        </div>
      )}
    </div>
  );
};
