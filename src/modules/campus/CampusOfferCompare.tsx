import React, { useState } from 'react';
import { Trophy } from 'lucide-react';

interface Offer {
  id: string;
  name: string;
  salary: number; // 1..10
  growth: number; // 1..10
  wlb: number; // 1..10
  city: number; // 1..10
  brand: number; // 1..10
}

const DIMS: { key: keyof Omit<Offer, 'id' | 'name'>; label: string; weight: number }[] = [
  { key: 'salary', label: '薪资与福利', weight: 0.3 },
  { key: 'growth', label: '成长与转正率', weight: 0.25 },
  { key: 'brand', label: '平台背书', weight: 0.2 },
  { key: 'wlb', label: '作息与强度', weight: 0.15 },
  { key: 'city', label: '城市与通勤', weight: 0.1 },
];

export const CampusOfferCompare: React.FC = () => {
  const [offers, setOffers] = useState<Offer[]>([
    { id: 'o1', name: 'Offer A · 一线大厂', salary: 9, growth: 8, brand: 9, wlb: 5, city: 7 },
    { id: 'o2', name: 'Offer B · 省会国企/银行', salary: 7, growth: 6, brand: 8, wlb: 9, city: 8 },
  ]);

  const update = (id: string, field: keyof Offer, val: string | number) => {
    setOffers((prev) => prev.map((o) => (o.id === id ? { ...o, [field]: val } : o)));
  };

  const scoreOf = (o: Offer) =>
    DIMS.reduce((acc, d) => acc + o[d.key] * d.weight * 10, 0);

  const scored = offers.map((o) => ({ ...o, total: scoreOf(o) })).sort((a, b) => b.total - a.total);
  const bestId = scored[0]?.id;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">⚖️ 校招 / 实习 Offer 多维对比</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          纠结去大厂还是回省会国企？按薪资(30%)、成长(25%)、背书(20%)、作息(15%)、城市(10%)量化打分科学决策
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {offers.map((o) => {
          const total = scoreOf(o);
          const isBest = o.id === bestId;
          return (
            <div
              key={o.id}
              className={`bg-white dark:bg-zinc-900 border rounded-2xl p-5 space-y-4 ${
                isBest ? 'border-emerald-400 ring-2 ring-emerald-500/15' : 'border-zinc-200 dark:border-zinc-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  value={o.name}
                  onChange={(e) => update(o.id, 'name', e.target.value)}
                  className="font-bold text-sm bg-transparent border-b border-zinc-200 dark:border-zinc-700 pb-1 text-zinc-900 dark:text-zinc-100 focus:outline-none flex-1"
                />
                <div className="text-right shrink-0">
                  <div className="text-xl font-black text-zinc-900 dark:text-zinc-100 tabular-nums">
                    {total.toFixed(1)}
                  </div>
                  {isBest && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <Trophy className="w-3 h-3" /> 综合推荐
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2.5">
                {DIMS.map((d) => (
                  <div key={d.key} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-600 dark:text-zinc-400">
                        {d.label} ({Math.round(d.weight * 100)}%)
                      </span>
                      <span className="font-bold text-zinc-900 dark:text-zinc-100">{o[d.key]} / 10</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={o[d.key]}
                      onChange={(e) => update(o.id, d.key, Number(e.target.value))}
                      className="w-full accent-zinc-900 dark:accent-zinc-100"
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
