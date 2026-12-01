import { Song } from './music';

export type RepeatMode = 'off' | 'one' | 'all';

export type AudioQuality = '320kbps' | '160kbps' | '96kbps';

export interface PlayerState {
  currentSong: Song | null;
  queue: Song[];
  currentIndex: number;
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  error: string | null;
}
