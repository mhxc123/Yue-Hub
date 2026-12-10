import React, { useState, useCallback, useMemo } from 'react';
import { RotateCcw, Undo2, Shuffle, CheckCircle2 } from 'lucide-react';

const ICONS = ['🍎', '🍋', '🍇', '🍉', '🍒', '🥝', '🍑', '🍓', '🍍'];
const SLOT_MAX = 7;

interface Tile {
  id: number;
  icon: string;
  layer: number;
  x: number; // grid units (half-step supported)
  y: number;
  removed: boolean;
}

function generateLevel(): Tile[] {
  // 27 tiles = 9 sets of 3 (guaranteed solvable balance)
  const types: string[] = [];
  for (let i = 0; i < 9; i++) {
    const icon = ICONS[i % ICONS.length];
    types.push(icon, icon, icon);
  }
  for (let i = types.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [types[i], types[j]] = [types[j], types[i]];
  }

  const coords: { layer: number; x: number; y: number }[] = [];
  // Layer 0: 4x4 (16 tiles)
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      coords.push({ layer: 0, x: c, y: r });
    }
  }
  // Layer 1: 3x3 offset by 0.5 (9 tiles)
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      coords.push({ layer: 1, x: c + 0.5, y: r + 0.5 });
    }
  }
  // Layer 2: 2 tiles on top center
  coords.push({ layer: 2, x: 1, y: 1.5 });
  coords.push({ layer: 2, x: 2, y: 1.5 });

  return coords.map((pos, idx) => ({
    id: idx,
    icon: types[idx],
    layer: pos.layer,
    x: pos.x,
    y: pos.y,
    removed: false,
  }));
}

function isBlocked(tile: Tile, all: Tile[]): boolean {
  return all.some(
    (o) =>
      !o.removed &&
      o.layer > tile.layer &&
      Math.abs(o.x - tile.x) < 0.9 &&
      Math.abs(o.y - tile.y) < 0.9
  );
}

export const GameTileMatch: React.FC = () => {
  const [tiles, setTiles] = useState<Tile[]>(() => generateLevel());
  const [slot, setSlot] = useState<Tile[]>([]);
  const [history, setHistory] = useState<{ tiles: Tile[]; slot: Tile[] }[]>([]);
  const [shufflesLeft, setShufflesLeft] = useState(2);

  const reset = useCallback(() => {
    setTiles(generateLevel());
    setSlot([]);
    setHistory([]);
    setShufflesLeft(2);
  }, []);

  const remaining = useMemo(() => tiles.filter((t) => !t.removed).length, [tiles]);
  const won = remaining === 0 && slot.length === 0;
  const lost = slot.length >= SLOT_MAX && !won;

  const pickTile = (tile: Tile) => {
    if (won || lost || tile.removed || isBlocked(tile, tiles)) return;

    setHistory((h) => [...h.slice(-20), { tiles: tiles.map((t) => ({ ...t })), slot: [...slot] }]);

    const nextTiles = tiles.map((t) => (t.id === tile.id ? { ...t, removed: true } : t));
    // Group same icons together in slot
    const nextSlot = [...slot, tile].sort((a, b) => a.icon.localeCompare(b.icon));

    // Check for 3-of-a-kind
    const counts = new Map<string, number>();
    nextSlot.forEach((s) => counts.set(s.icon, (counts.get(s.icon) || 0) + 1));
    let eliminatedIcon: string | null = null;
    counts.forEach((cnt, icon) => {
      if (cnt >= 3) eliminatedIcon = icon;
    });

    const finalSlot = eliminatedIcon
      ? (() => {
          let toRemove = 3;
          return nextSlot.filter((s) => {
            if (s.icon === eliminatedIcon && toRemove > 0) {
              toRemove--;
              return false;
            }
            return true;
          });
        })()
      : nextSlot;

    setTiles(nextTiles);
    setSlot(finalSlot);
  };

  const undo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setTiles(prev.tiles);
    setSlot(prev.slot);
    setHistory((h) => h.slice(0, -1));
  };

  const shuffleRemaining = () => {
    if (shufflesLeft <= 0 || won || lost) return;
    const active = tiles.filter((t) => !t.removed);
    const icons = active.map((t) => t.icon);
    for (let i = icons.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [icons[i], icons[j]] = [icons[j], icons[i]];
    }
    let idx = 0;
    setTiles(tiles.map((t) => (t.removed ? t : { ...t, icon: icons[idx++] })));
    setShufflesLeft((s) => s - 1);
  };

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🀄 叠牌三消 · 极简羊了个羊</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            点击未被遮挡的卡牌放入下方 7 格槽位，凑齐 3 张相同图案自动消除，清空全部卡牌通关
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={undo}
            disabled={history.length === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 disabled:opacity-40"
          >
            <Undo2 className="w-3.5 h-3.5" /> 撤回
          </button>
          <button
            onClick={shuffleRemaining}
            disabled={shufflesLeft <= 0 || won || lost}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 disabled:opacity-40"
          >
            <Shuffle className="w-3.5 h-3.5" /> 洗牌 ({shufflesLeft})
          </button>
          <button
            onClick={reset}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 重开
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 flex flex-col items-center gap-6">
        <div className="text-xs text-zinc-500">
          场上剩余卡牌：<strong className="text-zinc-900 dark:text-zinc-100">{remaining}</strong> 张
        </div>

        {/* Layered board */}
        <div className="relative w-[280px] h-[280px] select-none">
          {tiles.map((t) => {
            if (t.removed) return null;
            const blocked = isBlocked(t, tiles);
            return (
              <button
                key={t.id}
                onClick={() => pickTile(t)}
                disabled={blocked || won || lost}
                style={{
                  left: `${t.x * 68 + 8}px`,
                  top: `${t.y * 68 + 8}px`,
                  zIndex: t.layer * 10 + 1,
                }}
                className={`absolute w-14 h-14 rounded-xl border-2 text-2xl flex items-center justify-center transition-all ${
                  blocked
                    ? 'bg-zinc-200 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 opacity-50 cursor-not-allowed'
                    : 'bg-white dark:bg-zinc-900 border-zinc-300 dark:border-zinc-600 shadow-md hover:-translate-y-0.5 hover:border-zinc-900 dark:hover:border-zinc-200 cursor-pointer'
                }`}
              >
                {t.icon}
              </button>
            );
          })}
        </div>

        {/* 7-slot tray */}
        <div className="w-full max-w-[400px] p-2.5 rounded-xl bg-amber-50/80 dark:bg-zinc-950 border-2 border-amber-200/80 dark:border-zinc-800 grid grid-cols-7 gap-1.5">
          {Array.from({ length: SLOT_MAX }).map((_, i) => (
            <div
              key={i}
              className="aspect-square rounded-lg bg-white dark:bg-zinc-900 border border-amber-200/60 dark:border-zinc-800 flex items-center justify-center text-2xl"
            >
              {slot[i]?.icon || ''}
            </div>
          ))}
        </div>

        {(won || lost) && (
          <div
            className={`w-full rounded-xl p-4 text-center space-y-2 border ${
              won
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-200'
                : 'bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-500/10 dark:border-rose-500/30 dark:text-rose-200'
            }`}
          >
            <div className="font-bold text-sm inline-flex items-center gap-1.5">
              {won && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
              {won ? '🎉 恭喜清空全部叠牌！你是消除大师！' : '😅 卡槽已满，挑战失败！点撤回或重来一局'}
            </div>
            <div>
              <button
                onClick={reset}
                className="px-4 py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
              >
                再来一局
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
