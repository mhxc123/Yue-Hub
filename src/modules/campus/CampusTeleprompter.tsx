import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';

export const CampusTeleprompter: React.FC = () => {
  const [script, setScript] = useState(
    '各位评委老师、同学们大家好！\n\n今天我汇报的题目是《基于纯前端架构的一站式校园工具平台设计与实现》。\n\n首先，让我们来看一下研究背景。在日常大学学习与生活中，我们经常需要在十几个不同的网站之间反复切换——比如算绩点、转 PDF、做数据图表、背四六级单词……\n\n为了解决这一痛点，本项目集成 80 个常用模块，100% 本地浏览器运行，既保护了个人文件隐私，又实现了打开即用的流畅体验。\n\n以上就是我的全部汇报，恳请各位老师批评指正，谢谢大家！'
  );
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(36); // px per second
  const [fontSize, setFontSize] = useState(30);
  const [editing, setEditing] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (boxRef.current) {
        boxRef.current.scrollTop += speed * dt;
        if (boxRef.current.scrollTop + boxRef.current.clientHeight >= boxRef.current.scrollHeight - 2) {
          setPlaying(false);
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed]);

  const charCount = script.replace(/\s+/g, '').length;
  const estSeconds = Math.round((charCount / 220) * 60); // ~220 Chinese chars / min
  const estLabel = `${Math.floor(estSeconds / 60)}分${estSeconds % 60}秒`;

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => { setEditing(false); setPlaying((p) => !p); }}
            className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold flex items-center gap-1.5 cursor-pointer"
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {playing ? '暂停滚动' : '开始提词'}
          </button>
          <button
            onClick={() => { setPlaying(false); if (boxRef.current) boxRef.current.scrollTop = 0; }}
            className="px-3 py-2 rounded-xl bg-slate-800 font-semibold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 回到开头
          </button>
          <button
            onClick={() => { setPlaying(false); setEditing((e) => !e); }}
            className="px-3 py-2 rounded-xl bg-slate-800 font-semibold cursor-pointer"
          >
            {editing ? '完成编辑' : '✏️ 编辑讲稿'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-1.5">
            <span>速度</span>
            <input type="range" min={12} max={100} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-20 accent-zinc-900 dark:accent-zinc-100" />
          </label>
          <label className="flex items-center gap-1.5">
            <span>字号 {fontSize}</span>
            <input type="range" min={20} max={48} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="w-20 accent-zinc-900 dark:accent-zinc-100" />
          </label>
          <span className="text-slate-400">
            约 {charCount} 字 · 预计演讲 <strong className="text-blue-600 dark:text-blue-400">{estLabel}</strong>
          </span>
        </div>
      </div>

      {editing ? (
        <textarea
          rows={14}
          value={script}
          onChange={(e) => setScript(e.target.value)}
          className="w-full p-5 rounded-3xl bg-slate-900 border border-slate-800 text-sm leading-relaxed outline-none"
        />
      ) : (
        <div
          ref={boxRef}
          className="h-[420px] overflow-y-auto p-8 sm:p-12 rounded-3xl bg-zinc-950 text-zinc-100 leading-relaxed whitespace-pre-wrap shadow-inner border border-zinc-800"
          style={{ fontSize: `${fontSize}px`, lineHeight: 1.65 }}
        >
          <div className="h-16" />
          {script}
          <div className="h-64" />
        </div>
      )}
    </div>
  );
};
