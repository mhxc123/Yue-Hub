export type ModuleCategory = 'games' | 'tools' | 'campus';

export interface ModuleItem {
  id: string;
  name: string;
  shortDesc: string;
  category: ModuleCategory;
  icon: string;
  gradient: string;
  tags: string[];
  badge?: string;
}

export interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  type: 'synth' | 'local';
  url?: string;
  synthPreset?: 'lofi' | 'starlight' | 'chiptune' | 'piano';
  durationLabel: string;
}

export interface AmbientChannel {
  id: 'rain' | 'ocean' | 'wind' | 'fire' | 'cafe';
  name: string;
  emoji: string;
  volume: number; // 0 to 1
}
