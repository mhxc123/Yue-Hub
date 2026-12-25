import React from 'react';
import { Pause, Play, SkipBack, SkipForward, Volume2, CloudRain } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const MiniPlayerBar: React.FC = () => {
  const {
    darkMode,
    activeModule,
    tracks,
    currentTrackId,
    isPlaying,
    togglePlay,
    nextTrack,
    prevTrack,
    musicVolume,
    setMusicVolume,
    isAnyAmbientActive,
    stopAllAmbient,
    setActiveModule,
  } = useApp();

  const track = tracks.find((t) => t.id === currentTrackId) || tracks[0];

  // On Home, DynamicIslandDock already handles audio/ambient controls cleanly
  if (activeModule === 'home' || (!isPlaying && !isAnyAmbientActive)) return null;

  return (
    <div
      className={`fixed bottom-5 right-20 sm:bottom-6 sm:right-24 z-40 flex items-center gap-3 px-3.5 py-2 rounded-2xl border shadow-lg backdrop-blur-xl transition-all max-w-[calc(100vw-6.5rem)] ${
        darkMode
          ? 'bg-zinc-900/95 border-zinc-800 text-zinc-100'
          : 'bg-white/95 border-zinc-200 text-zinc-900'
      }`}
    >
      {isPlaying && track && (
        <>
          <button
            onClick={() => setActiveModule('tool-music')}
            className="flex items-center gap-2.5 min-w-0 max-w-[160px] text-left cursor-pointer group"
          >
            <div className="w-8 h-8 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center text-sm shrink-0">
              🎵
            </div>
            <div className="truncate">
              <div className="text-xs font-semibold truncate group-hover:underline">{track.title}</div>
              <div className="text-[10px] text-zinc-500 truncate">{track.artist}</div>
            </div>
          </button>

          <div className="flex items-center gap-1">
            <button onClick={prevTrack} className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer" title="上一曲">
              <SkipBack className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={togglePlay}
              className="p-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:opacity-90 cursor-pointer"
              title={isPlaying ? '暂停' : '播放'}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button onClick={nextTrack} className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer" title="下一曲">
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-zinc-400" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={musicVolume}
              onChange={(e) => setMusicVolume(parseFloat(e.target.value))}
              className="w-16 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
            />
          </div>
        </>
      )}

      {isAnyAmbientActive && (
        <div className="flex items-center gap-2 pl-2 border-l border-zinc-200 dark:border-zinc-800">
          <button
            onClick={() => setActiveModule('tool-whitenoise')}
            className="flex items-center gap-1.5 text-xs text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
          >
            <CloudRain className="w-4 h-4" />
            <span>白噪音中</span>
          </button>
          <button
            onClick={stopAllAmbient}
            className="text-[11px] px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 hover:bg-rose-100 cursor-pointer"
          >
            关闭
          </button>
        </div>
      )}
    </div>
  );
};
