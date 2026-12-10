import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import { loadStorage, saveStorage } from '../../utils/storage';

interface PlayingCard {
  suit: '♠' | '♥' | '♦' | '♣';
  rank: string;
  val: number;
}

function buildDeck(): PlayingCard[] {
  const suits: PlayingCard['suit'][] = ['♠', '♥', '♦', '♣'];
  const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const deck: PlayingCard[] = [];
  for (const suit of suits) {
    for (const rank of ranks) {
      const val = rank === 'A' ? 11 : ['J', 'Q', 'K'].includes(rank) ? 10 : Number(rank);
      deck.push({ suit, rank, val });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function handTotal(cards: PlayingCard[]): number {
  let sum = cards.reduce((s, c) => s + c.val, 0);
  let aces = cards.filter((c) => c.rank === 'A').length;
  while (sum > 21 && aces > 0) {
    sum -= 10;
    aces -= 1;
  }
  return sum;
}

export const GameBlackjack: React.FC = () => {
  const [chips, setChips] = useState<number>(() => loadStorage('bj_chips', 1000));
  const [bet, setBet] = useState(50);
  const [deck, setDeck] = useState<PlayingCard[]>([]);
  const [player, setPlayer] = useState<PlayingCard[]>([]);
  const [dealer, setDealer] = useState<PlayingCard[]>([]);
  const [phase, setPhase] = useState<'bet' | 'play' | 'done'>('bet');
  const [resultMsg, setResultMsg] = useState('');

  const updateChips = (next: number) => {
    setChips(next);
    saveStorage('bj_chips', next);
  };

  const deal = () => {
    if (bet > chips) return;
    const d = buildDeck();
    const p = [d.pop()!, d.pop()!];
    const dl = [d.pop()!, d.pop()!];
    setDeck(d);
    setPlayer(p);
    setDealer(dl);
    setResultMsg('');
    updateChips(chips - bet);
    audioEngine.playSfx('pop');

    if (handTotal(p) === 21) {
      finishRound(p, dl, d, chips - bet, bet, true);
    } else {
      setPhase('play');
    }
  };

  const finishRound = (
    p: PlayingCard[],
    dl: PlayingCard[],
    d: PlayingCard[],
    curChips: number,
    curBet: number,
    naturalBJ = false
  ) => {
    const dealerHand = [...dl];
    const workDeck = [...d];
    const pScore = handTotal(p);

    if (pScore <= 21) {
      while (handTotal(dealerHand) < 17 && workDeck.length > 0) {
        dealerHand.push(workDeck.pop()!);
      }
    }
    const dScore = handTotal(dealerHand);
    setDealer(dealerHand);
    setDeck(workDeck);
    setPhase('done');

    if (pScore > 21) {
      setResultMsg(`💥 爆牌了（${pScore} 点），庄家胜`);
      audioEngine.playSfx('gameover');
    } else if (naturalBJ && dScore !== 21) {
      const winAmt = Math.round(curBet * 2.5);
      updateChips(curChips + winAmt);
      setResultMsg(`🎉 Blackjack！天胡 21 点，赢得 ${winAmt} 筹码！`);
      audioEngine.playSfx('win');
    } else if (dScore > 21 || pScore > dScore) {
      updateChips(curChips + curBet * 2);
      setResultMsg(`🎉 你赢了！（${pScore} vs ${dScore}），赢得 ${curBet * 2} 筹码`);
      audioEngine.playSfx('win');
    } else if (pScore === dScore) {
      updateChips(curChips + curBet);
      setResultMsg(`🤝 平局（${pScore} 点），退还筹码`);
      audioEngine.playSfx('click');
    } else {
      setResultMsg(`😢 庄家胜（${pScore} vs ${dScore}）`);
      audioEngine.playSfx('gameover');
    }
  };

  const hit = () => {
    if (phase !== 'play') return;
    const d = [...deck];
    const nextP = [...player, d.pop()!];
    setPlayer(nextP);
    setDeck(d);
    audioEngine.playSfx('move');
    if (handTotal(nextP) >= 21) {
      finishRound(nextP, dealer, d, chips, bet);
    }
  };

  const stand = () => {
    if (phase !== 'play') return;
    finishRound(player, dealer, deck, chips, bet);
  };

  const doubleDown = () => {
    if (phase !== 'play' || chips < bet) return;
    const d = [...deck];
    const nextP = [...player, d.pop()!];
    const nextChips = chips - bet;
    setPlayer(nextP);
    setDeck(d);
    updateChips(nextChips);
    finishRound(nextP, dealer, d, nextChips, bet * 2);
  };

  const renderCard = (c: PlayingCard, hidden = false, idx = 0) => {
    const red = c.suit === '♥' || c.suit === '♦';
    if (hidden) {
      return (
        <div key={idx} className="w-16 h-24 rounded-xl bg-zinc-800 border-2 border-zinc-600 flex items-center justify-center text-white text-xl shadow-md">
          🂠
        </div>
      );
    }
    return (
      <div
        key={idx}
        className={`w-16 h-24 rounded-xl bg-white border border-zinc-300 shadow-md p-2 flex flex-col justify-between select-none ${
          red ? 'text-rose-600' : 'text-zinc-900'
        }`}
      >
        <div className="text-xs font-extrabold leading-none">{c.rank}</div>
        <div className="text-2xl text-center leading-none">{c.suit}</div>
        <div className="text-xs font-extrabold leading-none self-end rotate-180">{c.rank}</div>
      </div>
    );
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="px-4 py-2 rounded-2xl bg-slate-900 border border-slate-800 text-sm font-bold">
            🪙 筹码：<span className="text-amber-500">{chips}</span>
          </div>
          {chips < 20 && phase !== 'play' && (
            <button
              onClick={() => updateChips(1000)}
              className="px-3 py-2 rounded-xl bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> 免费补充 1000 筹码
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-slate-400">下注：</span>
          {[20, 50, 100, 200].map((v) => (
            <button
              key={v}
              disabled={phase === 'play'}
              onClick={() => setBet(v)}
              className={`px-2.5 py-1.5 rounded-lg font-bold cursor-pointer ${
                bet === v ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="p-6 rounded-3xl bg-emerald-900 text-white space-y-6 shadow-lg border border-emerald-800">
        <div className="space-y-2">
          <div className="text-xs text-emerald-200 font-semibold">
            庄家手牌 {phase === 'done' ? `（${handTotal(dealer)} 点）` : ''}
          </div>
          <div className="flex flex-wrap gap-2.5 min-h-[96px]">
            {dealer.map((c, i) => renderCard(c, phase === 'play' && i === 1, i))}
          </div>
        </div>

        <div className="border-t border-emerald-700/60" />

        <div className="space-y-2">
          <div className="text-xs text-emerald-200 font-semibold">
            你的手牌 {player.length > 0 ? `（${handTotal(player)} 点）` : ''}
          </div>
          <div className="flex flex-wrap gap-2.5 min-h-[96px]">
            {player.map((c, i) => renderCard(c, false, i))}
          </div>
        </div>
      </div>

      {resultMsg && (
        <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-center font-bold text-sm">
          {resultMsg}
        </div>
      )}

      <div className="flex justify-center gap-3">
        {phase !== 'play' ? (
          <button
            onClick={deal}
            disabled={bet > chips}
            className="px-8 py-3 rounded-2xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold text-sm cursor-pointer disabled:opacity-40"
          >
            发牌（下注 {bet}）
          </button>
        ) : (
          <>
            <button onClick={hit} className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer">
              要牌 (Hit)
            </button>
            <button onClick={stand} className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm cursor-pointer">
              停牌 (Stand)
            </button>
            <button
              onClick={doubleDown}
              disabled={chips < bet}
              className="px-5 py-3 rounded-2xl bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 text-white font-bold text-sm cursor-pointer"
            >
              加倍 (Double)
            </button>
          </>
        )}
      </div>
    </div>
  );
};
