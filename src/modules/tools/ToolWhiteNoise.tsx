import React from 'react';
import { VolumeX } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ToolWhiteNoise: React.FC = () => {
  const { darkMode, ambientChannels, setAmbientVolume, applyAmbientPreset, stopAllAmbient, isAnyAmbientActive } = useApp();

  const presets = [
    { name: '🌧️ 雨夜自习室', vols: { rain: 0.65, fire: 0.25, cafe: 0.2 } },
    { name: '🌊 海边吹风', vols: { ocean: 0.7, wind: 0.35 } },
    { name: '☕ 午后咖啡馆', vols: { cafe: 0.6, rain: 0.25 } },
    { name: '🔥 露营篝火', vols: { fire: 0.75, wind: 0.3 } },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p.name}
              onClick={() => applyAmbientPreset(p.vols)}
              className="px-4 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-400 text-sm font-semibold cursor-pointer transition-colors"
            >
              {p.name}
            </button>
          ))}
        </div>

        {isAnyAmbientActive && (
          <button
            onClick={stopAllAmbient}
            className="px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <VolumeX className="w-4 h-4" /> 全部静音
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {ambientChannels.map((ch) => {
          const active = ch.volume > 0.01;
          return (
            <div
              key={ch.id}
              className={`p-5 rounded-3xl border transition-all space-y-4 ${
                active
                  ? 'border-cyan-500/50 bg-cyan-500/10 shadow-lg shadow-cyan-500/10'
                  : darkMode
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setAmbientVolume(ch.id, active ? 0 : 0.6)}
                  className="flex items-center gap-3 cursor-pointer"
                >
                  <span className="text-3xl">{ch.emoji}</span>
                  <div className="text-left">
                    <div className="font-bold text-base">{ch.name}</div>
                    <div className="text-xs text-slate-400">{active ? `音量 ${Math.round(ch.volume * 100)}%` : '点击开启'}</div>
                  </div>
                </button>
                <div
                  className={`w-3 h-3 rounded-full ${active ? 'bg-cyan-400 animate-pulse' : 'bg-slate-600'}`}
                />
              </div>

              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={ch.volume}
                onChange={(e) => setAmbientVolume(ch.id, parseFloat(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>
          );
        })}
      </div>

      <p className="text-center text-xs text-slate-400">
        所有环境音均由浏览器 Web Audio API 实时合成，纯离线运行；切换到番茄钟或小游戏页面时也会持续在后台播放。
      </p>
    </div>
  );
};
