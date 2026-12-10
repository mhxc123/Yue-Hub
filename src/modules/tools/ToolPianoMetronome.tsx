import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

const NOTES = [
  { name: 'C4', label: 'Do', key: 'a', freq: 261.63, black: false },
  { name: 'C#4', label: '', key: 'w', freq: 277.18, black: true },
  { name: 'D4', label: 'Re', key: 's', freq: 293.66, black: false },
  { name: 'D#4', label: '', key: 'e', freq: 311.13, black: true },
  { name: 'E4', label: 'Mi', key: 'd', freq: 329.63, black: false },
  { name: 'F4', label: 'Fa', key: 'f', freq: 349.23, black: false },
  { name: 'F#4', label: '', key: 't', freq: 369.99, black: true },
  { name: 'G4', label: 'Sol', key: 'g', freq: 392.0, black: false },
  { name: 'G#4', label: '', key: 'y', freq: 415.3, black: true },
  { name: 'A4', label: 'La', key: 'h', freq: 440.0, black: false },
  { name: 'A#4', label: '', key: 'u', freq: 466.16, black: true },
  { name: 'B4', label: 'Si', key: 'j', freq: 493.88, black: false },
  { name: 'C5', label: 'Do+', key: 'k', freq: 523.25, black: false },
];

function playPianoNote(freq: number) {
  try {
    const ctx = audioEngine.getContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.95);
  } catch {
    // ignore
  }
}

export const ToolPianoMetronome: React.FC = () => {
  const [activeNote, setActiveNote] = useState<string | null>(null);
  const [bpm, setBpm] = useState(100);
  const [beatsPerBar, setBeatsPerBar] = useState(4);
  const [metRunning, setMetRunning] = useState(false);
  const [beatIdx, setBeatIdx] = useState(0);
  const beatRef = useRef(0);

  const triggerNote = (name: string, freq: number) => {
    playPianoNote(freq);
    setActiveNote(name);
    setTimeout(() => setActiveNote((cur) => (cur === name ? null : cur)), 200);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const found = NOTES.find((n) => n.key === e.key.toLowerCase());
      if (found) triggerNote(found.name, found.freq);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!metRunning) return;
    beatRef.current = 0;
    const tick = () => {
      const cur = beatRef.current % beatsPerBar;
      setBeatIdx(cur);
      try {
        const ctx = audioEngine.getContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = cur === 0 ? 1100 : 750;
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.06);
      } catch {
        // ignore
      }
      beatRef.current += 1;
    };
    tick();
    const t = window.setInterval(tick, (60 / bpm) * 1000);
    return () => clearInterval(t);
  }, [metRunning, bpm, beatsPerBar]);

  const whiteKeys = NOTES.filter((n) => !n.black);
  const blackKeys = NOTES.filter((n) => n.black);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Web Piano */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base">🎹 网页简易电子钢琴</h3>
          <span className="text-xs text-slate-400">支持鼠标点击或电脑键盘 A-K / W E T Y U 弹奏</span>
        </div>

        <div className="relative flex justify-center overflow-x-auto pb-2">
          <div className="relative flex gap-1 select-none">
            {whiteKeys.map((k) => {
              const active = activeNote === k.name;
              return (
                <button
                  key={k.name}
                  onMouseDown={() => triggerNote(k.name, k.freq)}
                  className={`w-12 sm:w-14 h-44 rounded-b-xl border border-zinc-300 flex flex-col justify-end items-center pb-3 transition-all cursor-pointer ${
                    active ? 'bg-amber-200 translate-y-0.5' : 'bg-white hover:bg-zinc-50 text-zinc-800'
                  }`}
                >
                  <span className="text-xs font-bold text-zinc-800">{k.label}</span>
                  <span className="text-[10px] text-zinc-400 uppercase mt-0.5">{k.key}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-2 pt-1">
          {blackKeys.map((k) => (
            <button
              key={k.name}
              onMouseDown={() => triggerNote(k.name, k.freq)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                activeNote === k.name
                  ? 'bg-amber-500 text-white'
                  : 'bg-zinc-900 text-white border border-zinc-700'
              }`}
            >
              {k.name} ({k.key.toUpperCase()})
            </button>
          ))}
        </div>
      </div>

      {/* Metronome */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-base">⏱️ 精准节拍器</h3>
            <p className="text-xs text-slate-400 mt-0.5">练琴、吉他弹唱、节奏训练必备</p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={beatsPerBar}
              onChange={(e) => setBeatsPerBar(Number(e.target.value))}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold"
            >
              <option value={2}>2/4 拍</option>
              <option value={3}>3/4 拍</option>
              <option value={4}>4/4 拍</option>
              <option value={6}>6/8 拍</option>
            </select>
            <button
              onClick={() => setMetRunning((r) => !r)}
              className="px-5 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              {metRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {metRunning ? '停止' : '开始打拍'}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-3xl font-extrabold font-mono w-28">{bpm} BPM</span>
          <input
            type="range"
            min={40}
            max={200}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            className="flex-1 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
          />
        </div>

        <div className="flex justify-center gap-3 pt-1">
          {Array.from({ length: beatsPerBar }, (_, i) => (
            <div
              key={i}
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                metRunning && beatIdx === i
                  ? i === 0
                    ? 'bg-rose-500 text-white scale-115'
                    : 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 scale-110'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {i + 1}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
