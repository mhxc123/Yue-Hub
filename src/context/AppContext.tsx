import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { AmbientChannel, AudioTrack } from '../types';
import { loadStorage, saveStorage } from '../utils/storage';
import { audioEngine } from '../utils/audioEngine';

const DEFAULT_TRACKS: AudioTrack[] = [
  { id: 'synth-lofi', title: '深夜自习室 · Lo-Fi 和弦', artist: '内置合成器', type: 'synth', synthPreset: 'lofi', durationLabel: '∞ 循环' },
  { id: 'synth-starlight', title: '星空漫步 · 氛围电音', artist: '内置合成器', type: 'synth', synthPreset: 'starlight', durationLabel: '∞ 循环' },
  { id: 'synth-piano', title: '晴空微风 · 轻柔钢琴', artist: '内置合成器', type: 'synth', synthPreset: 'piano', durationLabel: '∞ 循环' },
  { id: 'synth-chiptune', title: '像素冒险 · 8-Bit 怀旧', artist: '内置合成器', type: 'synth', synthPreset: 'chiptune', durationLabel: '∞ 循环' },
];

const DEFAULT_AMBIENT: AmbientChannel[] = [
  { id: 'rain', name: '窗外细雨', emoji: '🌧️', volume: 0 },
  { id: 'ocean', name: '海浪拍岸', emoji: '🌊', volume: 0 },
  { id: 'wind', name: '林间微风', emoji: '🍃', volume: 0 },
  { id: 'fire', name: '温暖篝火', emoji: '🔥', volume: 0 },
  { id: 'cafe', name: '自习室/咖啡馆', emoji: '☕', volume: 0 },
];

interface AppContextValue {
  darkMode: boolean;
  toggleDarkMode: () => void;
  activeModule: string; // 'home' or module id
  setActiveModule: (id: string) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  recentModules: string[];
  reducedMotion: boolean;
  toggleReducedMotion: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  sfxEnabled: boolean;
  toggleSfx: () => void;
  // Music player global state
  tracks: AudioTrack[];
  currentTrackId: string;
  isPlaying: boolean;
  musicVolume: number;
  selectTrack: (id: string, autoPlay?: boolean) => void;
  togglePlay: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  setMusicVolume: (v: number) => void;
  addLocalTracks: (files: FileList) => void;
  // Ambient white noise global state
  ambientChannels: AmbientChannel[];
  setAmbientVolume: (id: AmbientChannel['id'], volume: number) => void;
  applyAmbientPreset: (volumes: Partial<Record<AmbientChannel['id'], number>>) => void;
  stopAllAmbient: () => void;
  isAnyAmbientActive: boolean;
  // Mobile sidebar
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [darkMode, setDarkMode] = useState<boolean>(() => loadStorage('darkMode_v2', false));
  const [activeModule, setActiveModule] = useState<string>('home');
  const [favorites, setFavorites] = useState<string[]>(() =>
    loadStorage('favorites', ['game-2048', 'tool-pdf', 'campus-gpa', 'campus-decision'])
  );
  const [recentModules, setRecentModules] = useState<string[]>(() =>
    loadStorage<string[]>('recent_modules', [])
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    const saved = loadStorage<boolean | null>('reducedMotion', null);
    if (saved !== null) return saved;
    return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(() => loadStorage('sfxEnabled', true));
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [tracks, setTracks] = useState<AudioTrack[]>(DEFAULT_TRACKS);
  const [currentTrackId, setCurrentTrackId] = useState<string>(DEFAULT_TRACKS[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [musicVolume, setMusicVolumeState] = useState(0.6);
  const [ambientChannels, setAmbientChannels] = useState<AmbientChannel[]>(DEFAULT_AMBIENT);

  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const mediaSourceConnectedRef = useRef(false);

  useEffect(() => {
    saveStorage('darkMode_v2', darkMode);
    if (darkMode) {
      document.documentElement.classList.add('dark');
      document.body.className = 'bg-zinc-950 text-zinc-100 antialiased selection:bg-zinc-200 selection:text-zinc-900';
    } else {
      document.documentElement.classList.remove('dark');
      document.body.className = 'bg-[#F8F9FA] text-zinc-900 antialiased selection:bg-zinc-900 selection:text-white';
    }
  }, [darkMode]);

  useEffect(() => {
    saveStorage('favorites', favorites);
  }, [favorites]);

  useEffect(() => {
    saveStorage('recent_modules', recentModules);
  }, [recentModules]);

  useEffect(() => {
    saveStorage('reducedMotion', reducedMotion);
    if (reducedMotion) {
      document.documentElement.setAttribute('data-reduced-motion', 'true');
    } else {
      document.documentElement.removeAttribute('data-reduced-motion');
    }
  }, [reducedMotion]);

  useEffect(() => {
    saveStorage('sfxEnabled', sfxEnabled);
    audioEngine.setSfxEnabled(sfxEnabled);
  }, [sfxEnabled]);

  const ensureHtmlAudio = () => {
    if (!htmlAudioRef.current) {
      const audio = new Audio();
      audio.crossOrigin = 'anonymous';
      audio.volume = musicVolume;
      audio.addEventListener('ended', () => {
        setIsPlaying(false);
      });
      htmlAudioRef.current = audio;
    }
    if (!mediaSourceConnectedRef.current && htmlAudioRef.current) {
      try {
        const ctx = audioEngine.getContext();
        const analyser = audioEngine.getAnalyser();
        const src = ctx.createMediaElementSource(htmlAudioRef.current);
        if (analyser) {
          src.connect(analyser);
        } else {
          src.connect(ctx.destination);
        }
        mediaSourceConnectedRef.current = true;
      } catch {
        // Already connected or unsupported
      }
    }
    return htmlAudioRef.current;
  };

  const stopAllMusic = () => {
    audioEngine.stopSynthTrack();
    if (htmlAudioRef.current) {
      htmlAudioRef.current.pause();
    }
  };

  const playTrackObj = (track: AudioTrack) => {
    stopAllMusic();
    if (track.type === 'synth' && track.synthPreset) {
      audioEngine.startSynthTrack(track.synthPreset, musicVolume);
      setIsPlaying(true);
    } else if (track.type === 'local' && track.url) {
      const audio = ensureHtmlAudio();
      audio.src = track.url;
      audio.volume = musicVolume;
      audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  };

  const selectTrack = (id: string, autoPlay = true) => {
    setCurrentTrackId(id);
    const found = tracks.find((t) => t.id === id);
    if (found && autoPlay) {
      playTrackObj(found);
    } else if (!autoPlay) {
      stopAllMusic();
      setIsPlaying(false);
    }
  };

  const togglePlay = () => {
    const found = tracks.find((t) => t.id === currentTrackId) || tracks[0];
    if (!found) return;
    if (isPlaying) {
      stopAllMusic();
      setIsPlaying(false);
    } else {
      playTrackObj(found);
    }
  };

  const nextTrack = () => {
    const idx = tracks.findIndex((t) => t.id === currentTrackId);
    const next = tracks[(idx + 1) % tracks.length];
    if (next) selectTrack(next.id, true);
  };

  const prevTrack = () => {
    const idx = tracks.findIndex((t) => t.id === currentTrackId);
    const prev = tracks[(idx - 1 + tracks.length) % tracks.length];
    if (prev) selectTrack(prev.id, true);
  };

  const setMusicVolume = (v: number) => {
    setMusicVolumeState(v);
    audioEngine.setSynthVolume(v);
    if (htmlAudioRef.current) {
      htmlAudioRef.current.volume = v;
    }
  };

  const addLocalTracks = (files: FileList) => {
    const added: AudioTrack[] = [];
    Array.from(files).forEach((file) => {
      const url = URL.createObjectURL(file);
      added.push({
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: file.name.replace(/\.[^/.]+$/, ''),
        artist: '本地音频',
        type: 'local',
        url,
        durationLabel: '本地',
      });
    });
    if (added.length > 0) {
      setTracks((prev) => [...added, ...prev]);
      setCurrentTrackId(added[0].id);
      playTrackObj(added[0]);
    }
  };

  const setAmbientVolume = (id: AmbientChannel['id'], volume: number) => {
    setAmbientChannels((prev) => prev.map((c) => (c.id === id ? { ...c, volume } : c)));
    audioEngine.setAmbientChannel(id, volume);
  };

  const applyAmbientPreset = (volumes: Partial<Record<AmbientChannel['id'], number>>) => {
    setAmbientChannels((prev) =>
      prev.map((c) => {
        const nextVol = volumes[c.id] ?? 0;
        audioEngine.setAmbientChannel(c.id, nextVol);
        return { ...c, volume: nextVol };
      })
    );
  };

  const stopAllAmbient = () => {
    audioEngine.stopAllAmbient();
    setAmbientChannels((prev) => prev.map((c) => ({ ...c, volume: 0 })));
  };

  const isAnyAmbientActive = ambientChannels.some((c) => c.volume > 0.01);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <AppContext.Provider
      value={{
        darkMode,
        toggleDarkMode: () => setDarkMode((d) => !d),
        activeModule,
        setActiveModule: (id) => {
          setActiveModule(id);
          setSidebarOpen(false);
          if (id !== 'home') {
            setRecentModules((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 8));
          }
          window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        },
        favorites,
        toggleFavorite,
        recentModules,
        reducedMotion,
        toggleReducedMotion: () => setReducedMotion((r) => !r),
        searchQuery,
        setSearchQuery,
        sfxEnabled,
        toggleSfx: () => setSfxEnabled((s) => !s),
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
        ambientChannels,
        setAmbientVolume,
        applyAmbientPreset,
        stopAllAmbient,
        isAnyAmbientActive,
        sidebarOpen,
        setSidebarOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
