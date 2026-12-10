import React, { useEffect, useState } from 'react';
import { RotateCcw, Trophy } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import { loadStorage, saveStorage } from '../../utils/storage';

const EMOJIS = ['🚀', '🎮', '🎧', '🍕', '🐱', '🌈', '⚡', '💎', '🏀', '🎸', '🦊', '🍩'];

interface Card {
  id: number;
  emoji: string;
  flipped: boolean;
  matched: boolean;
}

function createDeck(pairs: number): Card[] {
  const chosen = EMOJIS.slice(0, pairs);
  const raw = [...chosen, ...chosen];
  for (let i = raw.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [raw[i], raw[j]] = [raw[j], raw[i]];
  }
  return raw.map((emoji, id) => ({ id, emoji, flipped: false, matched: false }));
}

export const GameMemory: React.FC = () => {
  const [pairs, setPairs] = useState(8);
  const [cards, setCards] = useState<Card[]>(() => createDeck(8));
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [bestMoves, setBestMoves] = useState<number>(() => loadStorage('best_memory_8', 0));
  const [locked, setLocked] = useState(false);

  const reset = (p = pairs) => {
    setPairs(p);
    setCards(createDeck(p));
    setSelected([]);
    setMoves(0);
    setLocked(false);
    setBestMoves(loadStorage(`best_memory_${p}`, 0));
    audioEngine.playSfx('click');
  };

  const flip = (idx: number) => {
    if (locked || cards[idx].flipped || cards[idx].matched) return;
    const nextCards = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    const nextSel = [...selected, idx];
    setCards(nextCards);
    setSelected(nextSel);
    audioEngine.playSfx('move');

    if (nextSel.length === 2) {
      setMoves((m) => m + 1);
      setLocked(true);
      const [a, b] = nextSel;
      if (nextCards[a].emoji === nextCards[b].emoji) {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c))
          );
          setSelected([]);
          setLocked(false);
          audioEngine.playSfx('score');
        }, 350);
      } else {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c, i) => (i === a || i === b ? { ...c, flipped: false } : c))
          );
          setSelected([]);
          setLocked(false);
        }, 700);
      }
    }
  };

  const allMatched = cards.every((c) => c.matched);

  useEffect(() => {
    if (allMatched && moves > 0) {
      audioEngine.playSfx('win');
      if (bestMoves === 0 || moves < bestMoves) {
        setBestMoves(moves);
        saveStorage(`best_memory_${pairs}`, moves);
      }
    }
  }, [allMatched, moves, bestMoves, pairs]);

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {[6, 8, 12].map((p) => (
            <button
              key={p}
              onClick={() => reset(p)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                pairs === p ? 'bg-pink-500 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {p * 2} 张卡片
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="text-sm font-bold text-pink-400">步数：{moves}</div>
          <div className="text-sm font-bold text-amber-400 flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" /> 最佳：{bestMoves || '--'}
          </div>
          <button
            onClick={() => reset(pairs)}
            className="px-3 py-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 重洗
          </button>
        </div>
      </div>

      {allMatched && (
        <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-center font-bold text-sm">
          🎉 全部配对成功！共用 {moves} 步
        </div>
      )}

      <div className={`grid gap-3 ${pairs === 12 ? 'grid-cols-4 sm:grid-cols-6' : 'grid-cols-4'}`}>
        {cards.map((card, idx) => (
          <div key={card.id} onClick={() => flip(idx)} className="aspect-square perspective-1000 cursor-pointer">
            <div
              className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${
                card.flipped || card.matched ? 'rotate-y-180' : ''
              }`}
            >
              <div className="absolute inset-0 backface-hidden rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-700 border border-indigo-400/30 flex items-center justify-center text-2xl font-bold text-white/60 shadow-lg hover:scale-[1.03] transition-transform">
                ?
              </div>
              <div
                className={`absolute inset-0 backface-hidden rotate-y-180 rounded-2xl flex items-center justify-center text-4xl border shadow-lg ${
                  card.matched
                    ? 'bg-emerald-500/20 border-emerald-500/50'
                    : 'bg-slate-900 border-slate-700'
                }`}
              >
                {card.emoji}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
