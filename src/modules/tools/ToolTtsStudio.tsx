import React, { useState } from 'react';
import { Play, Square, Volume2 } from 'lucide-react';

export const ToolTtsStudio: React.FC = () => {
  const [text, setText] = useState('欢迎使用小满百宝箱文字朗读器！你可以在这里粘贴英语作文、论文段落或背诵提纲，边听边检查语病或磨耳朵。');
  const [lang, setLang] = useState('zh-CN');
  const [rate, setRate] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);
  const [speaking, setSpeaking] = useState(false);

  const speak = () => {
    if (!text.trim()) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = rate;
    u.pitch = pitch;
    u.onstart = () => setSpeaking(true);
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(u);
  };

  const stop = () => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-bold text-base flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-blue-500" /> 多语言文字转语音朗读
          </h3>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold"
          >
            <option value="zh-CN">🇨🇳 普通话 (zh-CN)</option>
            <option value="en-US">🇺🇸 美式英语 (en-US)</option>
            <option value="en-GB">🇬🇧 英式英语 (en-GB)</option>
            <option value="ja-JP">🇯🇵 日语 (ja-JP)</option>
          </select>
        </div>

        <textarea
          rows={7}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="输入或粘贴要朗读的文本..."
          className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-sm outline-none leading-relaxed"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <label className="space-y-1">
            <div className="flex justify-between"><span>语速 (Rate)</span><span>{rate.toFixed(1)}x</span></div>
            <input type="range" min={0.5} max={2} step={0.1} value={rate} onChange={(e) => setRate(parseFloat(e.target.value))} className="w-full accent-zinc-900 dark:accent-zinc-100" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between"><span>音调 (Pitch)</span><span>{pitch.toFixed(1)}</span></div>
            <input type="range" min={0.5} max={1.8} step={0.1} value={pitch} onChange={(e) => setPitch(parseFloat(e.target.value))} className="w-full accent-zinc-900 dark:accent-zinc-100" />
          </label>
        </div>

        <div className="flex gap-2">
          <button
            onClick={speak}
            className="px-6 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold text-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Play className="w-4 h-4" /> {speaking ? '重新朗读' : '开始朗读'}
          </button>
          <button
            onClick={stop}
            disabled={!speaking}
            className="px-5 py-2.5 rounded-xl bg-rose-500/15 text-rose-500 disabled:opacity-40 font-bold text-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Square className="w-4 h-4" /> 停止
          </button>
        </div>
      </div>
    </div>
  );
};
