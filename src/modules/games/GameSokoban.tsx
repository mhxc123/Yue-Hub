import React, { useState, useEffect, useCallback } from 'react';
import { RotateCcw, Undo2, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';

// # wall, . target, $ box, @ player, * box on target, + player on target, ' ' floor
const LEVELS: { name: string; map: string[] }[] = [
  {
    name: '第 1 关 · 初试身手',
    map: [
      '#######',
      '#     #',
      '# .$@ #',
      '#  $  #',
      '#  .  #',
      '#######',
    ],
  },
  {
    name: '第 2 关 · 双箱归位',
    map: [
      '########',
      '#  .   #',
      '#  $   #',
      '#. $@  #',
      '#  #   #',
      '########',
    ],
  },
  {
    name: '第 3 关 · 走廊回旋',
    map: [
      '########',
      '#   #  #',
      '# .$$  #',
      '# . @  #',
      '#   #  #',
      '########',
    ],
  },
  {
    name: '第 4 关 · 三星连珠',
    map: [
      '#########',
      '#   #   #',
      '# . $ . #',
      '#  $@$  #',
      '#   .   #',
      '#########',
    ],
  },
  {
    name: '第 5 关 · 仓库迷局',
    map: [
      '#########',
      '#  . .  #',
      '# # $ # #',
      '#  $@$  #',
      '#   .   #',
      '#########',
    ],
  },
];

interface State {
  walls: Set<string>;
  targets: Set<string>;
  boxes: Set<string>;
  player: [number, number];
  rows: number;
  cols: number;
}

function parseLevel(map: string[]): State {
  const walls = new Set<string>();
  const targets = new Set<string>();
  const boxes = new Set<string>();
  let player: [number, number] = [1, 1];
  const rows = map.length;
  const cols = Math.max(...map.map((r) => r.length));

  map.forEach((line, r) => {
    for (let c = 0; c < line.length; c++) {
      const ch = line[c];
      const key = `${r},${c}`;
      if (ch === '#') walls.add(key);
      else if (ch === '.') targets.add(key);
      else if (ch === '$') boxes.add(key);
      else if (ch === '@') player = [r, c];
      else if (ch === '*') {
        boxes.add(key);
        targets.add(key);
      } else if (ch === '+') {
        player = [r, c];
        targets.add(key);
      }
    }
  });
  return { walls, targets, boxes, player, rows, cols };
}

export const GameSokoban: React.FC = () => {
  const [levelIdx, setLevelIdx] = useState(0);
  const [state, setState] = useState<State>(() => parseLevel(LEVELS[0].map));
  const [history, setHistory] = useState<{ boxes: Set<string>; player: [number, number] }[]>([]);
  const [steps, setSteps] = useState(0);

  const loadLevel = useCallback((idx: number) => {
    setLevelIdx(idx);
    setState(parseLevel(LEVELS[idx].map));
    setHistory([]);
    setSteps(0);
  }, []);

  const isWon = Array.from(state.targets).every((t) => state.boxes.has(t));

  const move = useCallback(
    (dr: number, dc: number) => {
      if (isWon) return;
      const [pr, pc] = state.player;
      const nr = pr + dr;
      const nc = pc + dc;
      const nextKey = `${nr},${nc}`;
      if (state.walls.has(nextKey)) return;

      const nextBoxes = new Set(state.boxes);
      if (nextBoxes.has(nextKey)) {
        const br = nr + dr;
        const bc = nc + dc;
        const boxNextKey = `${br},${bc}`;
        if (state.walls.has(boxNextKey) || nextBoxes.has(boxNextKey)) return;
        nextBoxes.delete(nextKey);
        nextBoxes.add(boxNextKey);
      }

      setHistory((h) => [...h.slice(-50), { boxes: new Set(state.boxes), player: state.player }]);
      setState((prev) => ({ ...prev, boxes: nextBoxes, player: [nr, nc] }));
      setSteps((s) => s + 1);
    },
    [state, isWon]
  );

  const undo = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setState((prev) => ({ ...prev, boxes: last.boxes, player: last.player }));
    setSteps((s) => Math.max(0, s - 1));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        move(-1, 0);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        move(1, 0);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        move(0, -1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        move(0, 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move]);

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">📦 经典推箱子</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            方向键 / WASD 推动所有箱子到绿色目标点，支持随时撤销一步
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={undo}
            disabled={history.length === 0}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 disabled:opacity-40"
          >
            <Undo2 className="w-3.5 h-3.5" /> 撤销
          </button>
          <button
            onClick={() => loadLevel(levelIdx)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 重置本关
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3">
        <div className="flex flex-wrap gap-1.5">
          {LEVELS.map((lv, idx) => (
            <button
              key={lv.name}
              onClick={() => loadLevel(idx)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                levelIdx === idx
                  ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'bg-zinc-50 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
              }`}
            >
              {idx + 1} 关
            </button>
          ))}
        </div>
        <div className="text-xs text-zinc-500">
          {LEVELS[levelIdx].name} · 已走 <strong className="text-zinc-900 dark:text-zinc-100">{steps}</strong> 步
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 flex flex-col items-center gap-5">
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: `repeat(${state.cols}, minmax(36px, 46px))` }}
        >
          {Array.from({ length: state.rows }).map((_, r) =>
            Array.from({ length: state.cols }).map((_, c) => {
              const key = `${r},${c}`;
              const isWall = state.walls.has(key);
              const isTarget = state.targets.has(key);
              const isBox = state.boxes.has(key);
              const isPlayer = state.player[0] === r && state.player[1] === c;

              return (
                <div
                  key={key}
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center text-xl select-none transition ${
                    isWall
                      ? 'bg-zinc-700 dark:bg-zinc-700 shadow-inner'
                      : isBox && isTarget
                      ? 'bg-emerald-100 border-2 border-emerald-500 dark:bg-emerald-500/25'
                      : isBox
                      ? 'bg-amber-100 border-2 border-amber-400 dark:bg-amber-500/25'
                      : isTarget
                      ? 'bg-emerald-50 border border-dashed border-emerald-400 dark:bg-emerald-500/10'
                      : 'bg-zinc-100/80 dark:bg-zinc-800/60'
                  }`}
                >
                  {isWall ? '' : isPlayer ? '🧑‍🔧' : isBox ? (isTarget ? '✅' : '📦') : isTarget ? '🎯' : ''}
                </div>
              );
            })
          )}
        </div>

        {/* Touch/mouse D-pad */}
        <div className="grid grid-cols-3 gap-1.5 w-36">
          <div />
          <button
            onClick={() => move(-1, 0)}
            className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 flex justify-center"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <div />
          <button
            onClick={() => move(0, -1)}
            className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 flex justify-center"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => move(1, 0)}
            className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 flex justify-center"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
          <button
            onClick={() => move(0, 1)}
            className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 flex justify-center"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {isWon && (
          <div className="w-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              恭喜通关「{LEVELS[levelIdx].name}」！共用 {steps} 步
            </div>
            <button
              onClick={() => loadLevel((levelIdx + 1) % LEVELS.length)}
              className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700"
            >
              {levelIdx + 1 < LEVELS.length ? '下一关 →' : '从第 1 关重玩'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
