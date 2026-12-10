import React, { useState, useEffect, useCallback } from 'react';
import { RotateCcw, Compass, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';

// 0 = path, 1 = wall
function generateMaze(n: number): number[][] {
  const grid = Array.from({ length: n }, () => Array(n).fill(1));
  const stack: [number, number][] = [[1, 1]];
  grid[1][1] = 0;

  while (stack.length > 0) {
    const [r, c] = stack[stack.length - 1];
    const dirs: [number, number][] = [
      [-2, 0],
      [2, 0],
      [0, -2],
      [0, 2],
    ].sort(() => Math.random() - 0.5) as [number, number][];

    let carved = false;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr > 0 && nr < n - 1 && nc > 0 && nc < n - 1 && grid[nr][nc] === 1) {
        grid[r + dr / 2][c + dc / 2] = 0;
        grid[nr][nc] = 0;
        stack.push([nr, nc]);
        carved = true;
        break;
      }
    }
    if (!carved) stack.pop();
  }
  return grid;
}

function solveBfs(grid: number[][], start: [number, number], goal: [number, number]): Set<string> {
  const n = grid.length;
  const q: [number, number][] = [start];
  const parent = new Map<string, string | null>();
  const sKey = `${start[0]},${start[1]}`;
  const gKey = `${goal[0]},${goal[1]}`;
  parent.set(sKey, null);

  while (q.length > 0) {
    const [r, c] = q.shift()!;
    const key = `${r},${c}`;
    if (key === gKey) break;
    for (const [dr, dc] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ]) {
      const nr = r + dr;
      const nc = c + dc;
      const nk = `${nr},${nc}`;
      if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] === 0 && !parent.has(nk)) {
        parent.set(nk, key);
        q.push([nr, nc]);
      }
    }
  }

  const path = new Set<string>();
  let cur: string | null | undefined = gKey;
  while (cur) {
    path.add(cur);
    cur = parent.get(cur);
  }
  return path;
}

export const GameMaze: React.FC = () => {
  const [size, setSize] = useState(15);
  const [maze, setMaze] = useState<number[][]>(() => generateMaze(15));
  const [pos, setPos] = useState<[number, number]>([1, 1]);
  const [steps, setSteps] = useState(0);
  const [hintPath, setHintPath] = useState<Set<string>>(new Set());

  const goal: [number, number] = [size - 2, size - 2];
  const won = pos[0] === goal[0] && pos[1] === goal[1];

  const reset = useCallback((nextSize = size) => {
    setSize(nextSize);
    setMaze(generateMaze(nextSize));
    setPos([1, 1]);
    setSteps(0);
    setHintPath(new Set());
  }, [size]);

  const move = useCallback(
    (dr: number, dc: number) => {
      if (won) return;
      setPos(([r, c]) => {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size && maze[nr][nc] === 0) {
          setSteps((s) => s + 1);
          return [nr, nc];
        }
        return [r, c];
      });
    },
    [maze, size, won]
  );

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

  const showHint = () => {
    setHintPath(solveBfs(maze, pos, goal));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🧭 随机迷宫探险</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            每次随机生成 100% 必有解的迷宫，方向键/WASD 寻路至右下角绿色终点，支持 BFS 最短导航
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {[15, 21].map((s) => (
            <button
              key={s}
              onClick={() => reset(s)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border ${
                size === s
                  ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'bg-white text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
              }`}
            >
              {s}×{s}
            </button>
          ))}
          <button
            onClick={showHint}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-amber-50 border border-amber-200 text-amber-800 dark:bg-amber-500/15 dark:border-amber-500/30 dark:text-amber-300"
          >
            <Compass className="w-3.5 h-3.5" /> 导航
          </button>
          <button
            onClick={() => reset(size)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 新迷宫
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 flex flex-col items-center gap-4">
        <div className="text-xs text-zinc-500">
          已移动 <strong className="text-zinc-900 dark:text-zinc-100">{steps}</strong> 步
        </div>

        <div
          className="grid w-full max-w-[420px] aspect-square border border-zinc-200 dark:border-zinc-700 rounded-xl overflow-hidden"
          style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
        >
          {maze.map((row, r) =>
            row.map((cell, c) => {
              const isPlayer = pos[0] === r && pos[1] === c;
              const isGoal = goal[0] === r && goal[1] === c;
              const isHint = hintPath.has(`${r},${c}`);
              return (
                <div
                  key={`${r}-${c}`}
                  className={`flex items-center justify-center ${
                    cell === 1
                      ? 'bg-zinc-800 dark:bg-zinc-700'
                      : isPlayer
                      ? 'bg-sky-500'
                      : isGoal
                      ? 'bg-emerald-500'
                      : isHint
                      ? 'bg-amber-200 dark:bg-amber-500/35'
                      : 'bg-white dark:bg-zinc-950'
                  }`}
                />
              );
            })
          )}
        </div>

        <div className="grid grid-cols-3 gap-1.5 w-36">
          <div />
          <button onClick={() => move(-1, 0)} className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex justify-center">
            <ArrowUp className="w-4 h-4" />
          </button>
          <div />
          <button onClick={() => move(0, -1)} className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex justify-center">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button onClick={() => move(1, 0)} className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex justify-center">
            <ArrowDown className="w-4 h-4" />
          </button>
          <button onClick={() => move(0, 1)} className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex justify-center">
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {won && (
          <div className="w-full rounded-xl p-4 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-between">
            <span className="text-sm font-semibold text-emerald-800 dark:text-emerald-200 inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 走出迷宫！共用 {steps} 步
            </span>
            <button
              onClick={() => reset(size)}
              className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium"
            >
              下一张迷宫
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
