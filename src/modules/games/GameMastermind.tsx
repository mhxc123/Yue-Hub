import React, { useState, useCallback } from 'react';
import { RotateCcw, Delete, CheckCircle2 } from 'lucide-react';

const COLORS = [
  { id: 0, name: '红', bg: 'bg-rose-500' },
  { id: 1, name: '蓝', bg: 'bg-sky-500' },
  { id: 2, name: '绿', bg: 'bg-emerald-500' },
  { id: 3, name: '黄', bg: 'bg-amber-400' },
  { id: 4, name: '紫', bg: 'bg-violet-500' },
  { id: 5, name: '橙', bg: 'bg-orange-500' },
];

const CODE_LEN = 4;
const MAX_TRIES = 10;

function makeSecret(allowDup: boolean): number[] {
  if (allowDup) {
    return Array.from({ length: CODE_LEN }, () => Math.floor(Math.random() * COLORS.length));
  }
  const pool = COLORS.map((c) => c.id);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, CODE_LEN);
}

function evaluate(secret: number[], guess: number[]): { exact: number; colorOnly: number } {
  let exact = 0;
  const sRest: number[] = [];
  const gRest: number[] = [];
  for (let i = 0; i < CODE_LEN; i++) {
    if (secret[i] === guess[i]) exact++;
    else {
      sRest.push(secret[i]);
      gRest.push(guess[i]);
    }
  }
  let colorOnly = 0;
  for (const g of gRest) {
    const idx = sRest.indexOf(g);
    if (idx !== -1) {
      colorOnly++;
      sRest.splice(idx, 1);
    }
  }
  return { exact, colorOnly };
}

interface Row {
  guess: number[];
  exact: number;
  colorOnly: number;
}

export const GameMastermind: React.FC = () => {
  const [allowDup, setAllowDup] = useState(false);
  const [secret, setSecret] = useState<number[]>(() => makeSecret(false));
  const [rows, setRows] = useState<Row[]>([]);
  const [current, setCurrent] = useState<number[]>([]);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const reset = useCallback((dup = allowDup) => {
    setAllowDup(dup);
    setSecret(makeSecret(dup));
    setRows([]);
    setCurrent([]);
    setStatus('playing');
  }, [allowDup]);

  const pick = (cid: number) => {
    if (status !== 'playing' || current.length >= CODE_LEN) return;
    setCurrent([...current, cid]);
  };

  const submit = () => {
    if (status !== 'playing' || current.length !== CODE_LEN) return;
    const { exact, colorOnly } = evaluate(secret, current);
    const nextRows = [...rows, { guess: current, exact, colorOnly }];
    setRows(nextRows);
    setCurrent([]);
    if (exact === CODE_LEN) setStatus('won');
    else if (nextRows.length >= MAX_TRIES) setStatus('lost');
  };

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🔮 珠玑妙算 · Mastermind</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            10 次机会破译 4 位彩色密码：⚫ 表示颜色与位置全对，⚪ 表示颜色对但位置错
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => reset(!allowDup)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300"
          >
            {allowDup ? '允许重复色' : '不重复色'}
          </button>
          <button
            onClick={() => reset(allowDup)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 新局
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
        {/* Secret bar */}
        <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
          <span className="text-xs font-semibold text-zinc-500">目标密码</span>
          <div className="flex gap-2">
            {secret.map((cid, i) => (
              <div
                key={i}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                  status === 'playing'
                    ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'
                    : `${COLORS[cid].bg} text-white`
                }`}
              >
                {status === 'playing' ? '?' : ''}
              </div>
            ))}
          </div>
          <span className="text-xs text-zinc-500 tabular-nums">
            {rows.length} / {MAX_TRIES}
          </span>
        </div>

        {/* History rows */}
        <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
          {rows.map((r, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between px-3 py-2 rounded-xl bg-zinc-50/70 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-800"
            >
              <span className="text-xs font-mono text-zinc-400 w-6">#{idx + 1}</span>
              <div className="flex gap-2">
                {r.guess.map((cid, i) => (
                  <div key={i} className={`w-7 h-7 rounded-full ${COLORS[cid].bg} shadow-xs`} />
                ))}
              </div>
              <div className="flex items-center gap-1 min-w-[72px] justify-end text-xs">
                {Array.from({ length: r.exact }).map((_, i) => (
                  <span key={`e-${i}`} title="位置与颜色全对">⚫</span>
                ))}
                {Array.from({ length: r.colorOnly }).map((_, i) => (
                  <span key={`c-${i}`} title="颜色对位置错">⚪</span>
                ))}
                {r.exact === 0 && r.colorOnly === 0 && <span className="text-zinc-400">全错</span>}
              </div>
            </div>
          ))}
        </div>

        {/* Current input */}
        {status === 'playing' && (
          <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex gap-2.5">
                {Array.from({ length: CODE_LEN }).map((_, i) => {
                  const cid = current[i];
                  return (
                    <div
                      key={i}
                      className={`w-9 h-9 rounded-full border-2 flex items-center justify-center ${
                        cid !== undefined
                          ? `${COLORS[cid].bg} border-transparent shadow-xs`
                          : 'border-dashed border-zinc-300 dark:border-zinc-700'
                      }`}
                    />
                  );
                })}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setCurrent((c) => c.slice(0, -1))}
                  disabled={current.length === 0}
                  className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 disabled:opacity-40"
                >
                  <Delete className="w-4 h-4" />
                </button>
                <button
                  onClick={submit}
                  disabled={current.length !== CODE_LEN}
                  className="px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-semibold disabled:opacity-40"
                >
                  提交猜测
                </button>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 pt-1">
              {COLORS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => pick(c.id)}
                  className={`w-10 h-10 rounded-full ${c.bg} hover:scale-110 active:scale-95 transition shadow-xs`}
                  title={c.name}
                />
              ))}
            </div>
          </div>
        )}

        {status !== 'playing' && (
          <div
            className={`rounded-xl p-4 text-center space-y-2 border ${
              status === 'won'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-200'
                : 'bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-500/10 dark:border-rose-500/30 dark:text-rose-200'
            }`}
          >
            <div className="font-bold text-sm inline-flex items-center gap-1.5">
              {status === 'won' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
              {status === 'won'
                ? `破译成功！共用了 ${rows.length} 次机会！`
                : '次数用完啦，上方已揭晓正确答案！'}
            </div>
            <div>
              <button
                onClick={() => reset(allowDup)}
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
