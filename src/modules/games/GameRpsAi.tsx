import React, { useState, useRef } from 'react';
import { RotateCcw, Brain } from 'lucide-react';

type Move = 'rock' | 'paper' | 'scissors';

const MOVES: { id: Move; label: string; emoji: string; beats: Move }[] = [
  { id: 'rock', label: '石头', emoji: '✊', beats: 'scissors' },
  { id: 'paper', label: '布', emoji: '✋', beats: 'rock' },
  { id: 'scissors', label: '剪刀', emoji: '✌️', beats: 'paper' },
];

const COUNTER: Record<Move, Move> = {
  rock: 'paper',
  paper: 'scissors',
  scissors: 'rock',
};

export const GameRpsAi: React.FC = () => {
  const [wins, setWins] = useState(0);
  const [losses, setLosses] = useState(0);
  const [draws, setDraws] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lastRound, setLastRound] = useState<{
    player: Move;
    ai: Move;
    outcome: 'win' | 'lose' | 'draw';
    reason: string;
  } | null>(null);

  // Markov transition table: prevMove -> counts of nextMove
  const transitions = useRef<Record<Move, Record<Move, number>>>({
    rock: { rock: 0, paper: 0, scissors: 0 },
    paper: { rock: 0, paper: 0, scissors: 0 },
    scissors: { rock: 0, paper: 0, scissors: 0 },
  });
  const lastPlayerMove = useRef<Move | null>(null);

  const play = (playerMove: Move) => {
    let aiMove: Move;
    let reason = '首轮随机出招';

    if (lastPlayerMove.current) {
      const counts = transitions.current[lastPlayerMove.current];
      const total = counts.rock + counts.paper + counts.scissors;
      if (total >= 2) {
        // Predict player's most likely next move based on previous move
        const predicted = (Object.keys(counts) as Move[]).reduce((a, b) =>
          counts[b] > counts[a] ? b : a
        );
        aiMove = COUNTER[predicted];
        const predLabel = MOVES.find((m) => m.id === predicted)?.label;
        reason = `AI 根据你的出招习惯预测你会出「${predLabel}」，提前反制`;
      } else {
        aiMove = MOVES[Math.floor(Math.random() * 3)].id;
        reason = 'AI 正在收集你的出招习惯...';
      }
      // Learn transition
      transitions.current[lastPlayerMove.current][playerMove]++;
    } else {
      aiMove = MOVES[Math.floor(Math.random() * 3)].id;
    }

    lastPlayerMove.current = playerMove;

    let outcome: 'win' | 'lose' | 'draw' = 'draw';
    if (playerMove === aiMove) {
      outcome = 'draw';
      setDraws((d) => d + 1);
    } else if (MOVES.find((m) => m.id === playerMove)?.beats === aiMove) {
      outcome = 'win';
      setWins((w) => w + 1);
      setStreak((s) => s + 1);
    } else {
      outcome = 'lose';
      setLosses((l) => l + 1);
      setStreak(0);
    }

    setLastRound({ player: playerMove, ai: aiMove, outcome, reason });
  };

  const reset = () => {
    setWins(0);
    setLosses(0);
    setDraws(0);
    setStreak(0);
    setLastRound(null);
    lastPlayerMove.current = null;
    transitions.current = {
      rock: { rock: 0, paper: 0, scissors: 0 },
      paper: { rock: 0, paper: 0, scissors: 0 },
      scissors: { rock: 0, paper: 0, scissors: 0 },
    };
  };

  const total = wins + losses + draws;
  const winRate = wins + losses > 0 ? Math.round((wins / (wins + losses)) * 100) : 0;

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">✊ 心理博弈猜拳 AI</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            内置马尔可夫链学习模型：AI 会实时分析你的出招惯性并提前反制，看你能否打乱节奏赢过它
          </p>
        </div>
        <button
          onClick={reset}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200"
        >
          <RotateCcw className="w-3.5 h-3.5" /> 清零重学
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2.5">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 text-center">
          <div className="text-[11px] text-zinc-500">你赢</div>
          <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{wins}</div>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 text-center">
          <div className="text-[11px] text-zinc-500">AI 赢</div>
          <div className="text-lg font-bold text-rose-600 dark:text-rose-400 tabular-nums">{losses}</div>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 text-center">
          <div className="text-[11px] text-zinc-500">平局</div>
          <div className="text-lg font-bold text-zinc-600 dark:text-zinc-300 tabular-nums">{draws}</div>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 text-center">
          <div className="text-[11px] text-zinc-500">胜率</div>
          <div className="text-lg font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">{winRate}%</div>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 space-y-6 text-center">
        {lastRound ? (
          <div className="space-y-3">
            <div className="flex items-center justify-center gap-8 text-5xl">
              <div className="space-y-1">
                <div>{MOVES.find((m) => m.id === lastRound.player)?.emoji}</div>
                <div className="text-xs text-zinc-500">你</div>
              </div>
              <div className="text-sm font-bold text-zinc-400">VS</div>
              <div className="space-y-1">
                <div>{MOVES.find((m) => m.id === lastRound.ai)?.emoji}</div>
                <div className="text-xs text-zinc-500">心理 AI</div>
              </div>
            </div>
            <div
              className={`text-base font-bold ${
                lastRound.outcome === 'win'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : lastRound.outcome === 'lose'
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-zinc-600 dark:text-zinc-300'
              }`}
            >
              {lastRound.outcome === 'win'
                ? `🎉 你赢了！（当前 ${streak} 连胜）`
                : lastRound.outcome === 'lose'
                ? '🤖 AI 预判成功，你输了！'
                : '🤝 平局！心有灵犀'}
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-xs text-zinc-600 dark:text-zinc-300">
              <Brain className="w-3.5 h-3.5 text-indigo-500" /> {lastRound.reason}
            </div>
          </div>
        ) : (
          <div className="py-6 text-sm text-zinc-500">请点击下方出招，已进行 {total} 局</div>
        )}

        <div className="grid grid-cols-3 gap-3">
          {MOVES.map((m) => (
            <button
              key={m.id}
              onClick={() => play(m.id)}
              className="py-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-900 dark:hover:border-zinc-200 hover:-translate-y-0.5 active:scale-95 transition flex flex-col items-center gap-1.5"
            >
              <span className="text-3xl">{m.emoji}</span>
              <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{m.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
