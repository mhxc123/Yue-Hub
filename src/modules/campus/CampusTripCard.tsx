import React, { useState } from 'react';
import { Copy, Check, Train } from 'lucide-react';

export const CampusTripCard: React.FC = () => {
  const [from, setFrom] = useState('南昌西');
  const [to, setTo] = useState('上海虹桥');
  const [trainNo, setTrainNo] = useState('G1386');
  const [date, setDate] = useState('2027-01-18');
  const [depTime, setDepTime] = useState('10:25');
  const [gate, setGate] = useState('14B 检票口');
  const [seat, setSeat] = useState('05车 08F号');
  const [fullPrice, setFullPrice] = useState(336);
  const [copied, setCopied] = useState(false);

  const studentPrice = fullPrice * 0.75; // 高铁二等座学生票 75 折

  const copyCard = async () => {
    const txt = `🚄 返乡/出行行程卡\n车次：${trainNo}（${from} → ${to}）\n日期时间：${date} ${depTime}\n检票/座位：${gate} · ${seat}\n预估学生票价：¥${studentPrice.toFixed(1)}（全价 ¥${fullPrice}）`;
    await navigator.clipboard.writeText(txt);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🚄 寒暑假返乡车票 & 行程卡</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            自动按 7.5 折估算高铁二等座学生优惠票价，生成清爽报平安行程卡一键发给爸妈
          </p>
        </div>
        <button
          onClick={copyCard}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? '已复制行程' : '一键发家人报平安'}
        </button>
      </div>

      {/* Ticket visual */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-dashed border-zinc-200 dark:border-zinc-800 pb-4">
          <div>
            <div className="text-2xl font-black text-zinc-900 dark:text-zinc-100">{from}</div>
            <div className="text-xs text-zinc-500 mt-0.5">{date} {depTime} 开</div>
          </div>
          <div className="text-center px-4">
            <div className="text-xs font-mono font-bold text-sky-600 dark:text-sky-400 inline-flex items-center gap-1">
              <Train className="w-3.5 h-3.5" /> {trainNo}
            </div>
            <div className="w-24 h-0.5 bg-zinc-300 dark:bg-zinc-700 my-1.5" />
            <div className="text-[11px] text-zinc-400">学生优惠票</div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-black text-zinc-900 dark:text-zinc-100">{to}</div>
            <div className="text-xs text-zinc-500 mt-0.5">{gate}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-zinc-800 dark:text-zinc-200">座位：{seat}</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-bold">
            学生票估算 ¥{studentPrice.toFixed(1)}（省 ¥{(fullPrice - studentPrice).toFixed(1)}）
          </span>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: '出发站', val: from, set: setFrom },
          { label: '到达站', val: to, set: setTo },
          { label: '车次', val: trainNo, set: setTrainNo },
          { label: '出发时间', val: depTime, set: setDepTime },
          { label: '检票口', val: gate, set: setGate },
          { label: '车厢座位', val: seat, set: setSeat },
        ].map((f) => (
          <div key={f.label}>
            <label className="text-xs text-zinc-500 block mb-1">{f.label}</label>
            <input
              value={f.val}
              onChange={(e) => f.set(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
            />
          </div>
        ))}
        <div>
          <label className="text-xs text-zinc-500 block mb-1">出发日期</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
        </div>
        <div>
          <label className="text-xs text-zinc-500 block mb-1">二等座全价 (元)</label>
          <input
            type="number"
            min={0}
            value={fullPrice}
            onChange={(e) => setFullPrice(Math.max(0, Number(e.target.value)))}
            className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
        </div>
      </div>
    </div>
  );
};
