import React, { useState } from 'react';

export const CampusCetScore: React.FC = () => {
  // Raw correct counts / scores
  const [listenShort, setListenShort] = useState(11); // 15 questions * 7.1 = 106.5
  const [listenLong, setListenLong] = useState(6);    // 10 questions * 14.2 = 142
  const [readFill, setReadFill] = useState(5);        // 10 * 3.55 = 35.5
  const [readMatch, setReadMatch] = useState(7);      // 10 * 7.1 = 71
  const [readCareful, setReadCareful] = useState(7);  // 10 * 14.2 = 142
  const [writing, setWriting] = useState(72);         // out of 106.5
  const [translation, setTranslation] = useState(70); // out of 106.5

  const sListen = Math.round(listenShort * 7.1 + listenLong * 14.2);
  const sRead = Math.round(readFill * 3.55 + readMatch * 7.1 + readCareful * 14.2);
  const sWriteTrans = Math.round(writing + translation);
  const total = Math.min(710, sListen + sRead + sWriteTrans);
  const passed = total >= 425;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="sm:col-span-2 p-5 rounded-3xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-sm">
          <div className="text-xs opacity-75">四六级 710 分制估算总分</div>
          <div className="flex items-baseline gap-3 mt-1">
            <span className="text-4xl font-black font-mono">{total}</span>
            <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${passed ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
              {total >= 550 ? '高分学霸 🎉' : passed ? '稳过 425 及格线 ✅' : '距离 425 还差 ' + (425 - total) + ' 分'}
            </span>
          </div>
        </div>
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800">
          <div className="text-xs text-slate-400">听力 (满分 248.5)</div>
          <div className="text-2xl font-extrabold font-mono text-blue-500 mt-1">{sListen}</div>
        </div>
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800">
          <div className="text-xs text-slate-400">阅读 (满分 248.5)</div>
          <div className="text-2xl font-extrabold font-mono text-emerald-500 mt-1">{sRead}</div>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
        <div className="space-y-4">
          <h3 className="font-bold text-sm">🎧 听力部分（35%）</h3>
          <label className="block space-y-1">
            <div className="flex justify-between"><span>前 15 题做对数量（每题 7.1 分）</span><strong>{listenShort} / 15</strong></div>
            <input type="range" min={0} max={15} value={listenShort} onChange={(e) => setListenShort(Number(e.target.value))} className="w-full accent-blue-500" />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between"><span>后 10 题做对数量（每题 14.2 分）</span><strong>{listenLong} / 10</strong></div>
            <input type="range" min={0} max={10} value={listenLong} onChange={(e) => setListenLong(Number(e.target.value))} className="w-full accent-blue-500" />
          </label>

          <h3 className="font-bold text-sm pt-2">✍️ 写作与翻译（30%，共 213 分）</h3>
          <label className="block space-y-1">
            <div className="flex justify-between"><span>作文自估分（满分 106.5）</span><strong>{writing}</strong></div>
            <input type="range" min={0} max={106} value={writing} onChange={(e) => setWriting(Number(e.target.value))} className="w-full accent-amber-500" />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between"><span>段落翻译自估分（满分 106.5）</span><strong>{translation}</strong></div>
            <input type="range" min={0} max={106} value={translation} onChange={(e) => setTranslation(Number(e.target.value))} className="w-full accent-amber-500" />
          </label>
        </div>

        <div className="space-y-4">
          <h3 className="font-bold text-sm">📖 阅读理解部分（35%）</h3>
          <label className="block space-y-1">
            <div className="flex justify-between"><span>选词填空做对（每题 3.55 分）</span><strong>{readFill} / 10</strong></div>
            <input type="range" min={0} max={10} value={readFill} onChange={(e) => setReadFill(Number(e.target.value))} className="w-full accent-emerald-500" />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between"><span>长篇匹配做对（每题 7.1 分）</span><strong>{readMatch} / 10</strong></div>
            <input type="range" min={0} max={10} value={readMatch} onChange={(e) => setReadMatch(Number(e.target.value))} className="w-full accent-emerald-500" />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between"><span>仔细阅读做对（每题 14.2 分，分值最重！）</span><strong>{readCareful} / 10</strong></div>
            <input type="range" min={0} max={10} value={readCareful} onChange={(e) => setReadCareful(Number(e.target.value))} className="w-full accent-emerald-500" />
          </label>
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 leading-relaxed">
            💡 提分秘诀：仔细阅读（10题）与听力后半部分（10题）每题高达 <strong>14.2 分</strong>，考前冲刺优先保证这两块正确率！
          </div>
        </div>
      </div>
    </div>
  );
};
