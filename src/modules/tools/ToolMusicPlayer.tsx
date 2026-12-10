import React, { useEffect, useRef } from 'react';
import { Music, Pause, Play, SkipBack, SkipForward, Upload, Volume2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { audioEngine } from '../../utils/audioEngine';

export const ToolMusicPlayer: React.FC = () => {
  const {
    darkMode,
    tracks,
    currentTrackId,
    isPlaying,
    musicVolume,
    selectTrack,
    togglePlay,
    nextTrack,
    prevTrack,
    setMusicVolume,
    addLocalTracks,
  } = useApp();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const currentTrack = tracks.find((t) => t.id === currentTrackId) || tracks[0];

  useEffect(() => {
    let rafId = 0;
    const draw = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);

          const analyser = audioEngine.getAnalyser();
          const barCount = 36;
          const barW = w / barCount - 4;

          if (analyser && isPlaying) {
            const data = new Uint8Array(analyser.frequencyBinCount);
            analyser.getByteFrequencyData(data);
            for (let i = 0; i < barCount; i++) {
              const v = data[i % data.length] / 255;
              const barH = Math.max(8, v * (h - 16));
              const grad = ctx.createLinearGradient(0, h - barH, 0, h);
              grad.addColorStop(0, '#c084fc');
              grad.addColorStop(1, '#6366f1');
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.roundRect(i * (barW + 4) + 2, h - barH, barW, barH, 4);
              ctx.fill();
            }
          } else {
            // Idle gentle wave
            const t = Date.now() / 600;
            for (let i = 0; i < barCount; i++) {
              const barH = 10 + Math.sin(t + i * 0.4) * 6 + 6;
              ctx.fillStyle = 'rgba(99, 102, 241, 0.25)';
              ctx.beginPath();
              ctx.roundRect(i * (barW + 4) + 2, h - barH, barW, barH, 4);
              ctx.fill();
            }
          }
        }
      }
      rafId = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Player Card */}
      <div className={`lg:col-span-3 p-6 rounded-3xl border space-y-5 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center text-2xl shadow-lg ${isPlaying ? 'animate-pulse' : ''}`}>
              🎵
            </div>
            <div>
              <h3 className="font-bold text-lg">{currentTrack?.title}</h3>
              <p className="text-xs text-slate-400">{currentTrack?.artist} · 切到其他页面也会继续后台播放</p>
            </div>
          </div>
        </div>

        {/* Spectrum Visualizer */}
        <div className="rounded-2xl bg-slate-950 border border-slate-800 p-4">
          <canvas ref={canvasRef} width={480} height={150} className="w-full h-36" />
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button onClick={prevTrack} className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white cursor-pointer">
              <SkipBack className="w-5 h-5" />
            </button>
            <button
              onClick={togglePlay}
              className="p-4 rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-600 hover:opacity-90 text-white shadow-lg shadow-violet-500/30 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
            </button>
            <button onClick={nextTrack} className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white cursor-pointer">
              <SkipForward className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-2.5 flex-1 max-w-[200px]">
            <Volume2 className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={musicVolume}
              onChange={(e) => setMusicVolume(parseFloat(e.target.value))}
              className="w-full accent-violet-500 cursor-pointer"
            />
            <span className="text-xs text-slate-400 w-8">{Math.round(musicVolume * 100)}%</span>
          </div>
        </div>
      </div>

      {/* Playlist */}
      <div className={`lg:col-span-2 p-5 rounded-3xl border space-y-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-sm flex items-center gap-1.5">
            <Music className="w-4 h-4 text-violet-400" /> 播放列表 ({tracks.length})
          </h4>
          <label className="px-3 py-1.5 rounded-xl bg-violet-500 hover:bg-violet-600 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> 导入本地音乐
            <input
              type="file"
              accept="audio/*"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addLocalTracks(e.target.files)}
            />
          </label>
        </div>

        <div className="space-y-1.5 max-h-80 overflow-y-auto">
          {tracks.map((t) => {
            const active = t.id === currentTrackId;
            return (
              <button
                key={t.id}
                onClick={() => selectTrack(t.id, true)}
                className={`w-full text-left p-3 rounded-2xl flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-violet-500/20 border border-violet-500/40 text-violet-300'
                    : darkMode
                    ? 'bg-slate-950/60 hover:bg-slate-800 text-slate-300'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{t.title}</div>
                  <div className="text-[11px] opacity-70">{t.artist}</div>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800/60 shrink-0">
                  {active && isPlaying ? '播放中' : t.durationLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
