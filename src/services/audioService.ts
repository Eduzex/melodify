import { getSongById } from '../api/jiosaavn';
import { pickStreamUrl } from '../api/normalizers';
import type { Song } from '../types/music';
import type { AudioQuality, PlayerState, RepeatMode } from '../types/player';
import { storageService } from './storageService';

type Listener = (state: PlayerState) => void;

class AudioService {
  private audio: HTMLAudioElement;
  private state: PlayerState;
  private listeners = new Set<Listener>();
  private sleepTimeout: ReturnType<typeof setTimeout> | null = null;
  private stopAfterCurrent = false;
  private sleepEndTime: number | null = null;
  private preferredQuality: AudioQuality = '320kbps';

  constructor() {
    this.audio = new Audio();
    this.audio.preload = 'metadata';

    const saved = storageService.getPlayerSnapshot();
    const settings = storageService.getSettings();
    this.preferredQuality = settings.audioQuality;

    this.state = {
      currentSong: saved?.currentSong || null,
      queue: saved?.queue || [],
      currentIndex: saved?.currentIndex ?? -1,
      isPlaying: false,
      isLoading: false,
      currentTime: 0,
      duration: saved?.currentSong?.duration || 0,
      volume: saved?.volume ?? 0.85,
      isMuted: false,
      shuffle: saved?.shuffle ?? false,
      repeat: saved?.repeat ?? 'off',
      error: null,
    };

    this.audio.volume = this.state.volume;
    this.bindAudioEvents();
  }

  private bindAudioEvents(): void {
    this.audio.addEventListener('timeupdate', () => {
      this.updateState({ currentTime: this.audio.currentTime || 0 });
    });

    this.audio.addEventListener('loadedmetadata', () => {
      if (this.audio.duration && !isNaN(this.audio.duration)) {
        this.updateState({ duration: this.audio.duration });
      }
    });

    this.audio.addEventListener('playing', () => {
      this.updateState({ isPlaying: true, isLoading: false, error: null });
    });

    this.audio.addEventListener('pause', () => {
      this.updateState({ isPlaying: false });
    });

    this.audio.addEventListener('waiting', () => {
      this.updateState({ isLoading: true });
    });

    this.audio.addEventListener('canplay', () => {
      this.updateState({ isLoading: false });
    });

    this.audio.addEventListener('ended', () => {
      if (this.stopAfterCurrent) {
        this.stopAfterCurrent = false;
        this.sleepEndTime = null;
        this.updateState({ isPlaying: false, currentTime: 0 });
        return;
      }
      if (this.state.repeat === 'one') {
        this.audio.currentTime = 0;
        this.audio.play().catch(() => {});
      } else {
        this.next(true);
      }
    });

    this.audio.addEventListener('error', () => {
      this.updateState({
        isPlaying: false,
        isLoading: false,
        error: 'Unable to play this track. Stream may be unavailable.',
      });
    });
  }

  private updateState(partial: Partial<PlayerState>): void {
    this.state = { ...this.state, ...partial };
    this.listeners.forEach((l) => l(this.state));
  }

  private persistSnapshot(): void {
    storageService.savePlayerSnapshot({
      currentSong: this.state.currentSong,
      queue: this.state.queue,
      currentIndex: this.state.currentIndex,
      volume: this.state.volume,
      shuffle: this.state.shuffle,
      repeat: this.state.repeat,
    });
  }

  private recordPlay(song: Song): void {
    const recent = storageService.getRecentlyPlayed().filter((s) => s.id !== song.id);
    storageService.saveRecentlyPlayed([song, ...recent].slice(0, 40));

    const counts = storageService.getPlayCounts();
    const prev = counts[song.id]?.count || 0;
    counts[song.id] = { song, count: prev + 1 };
    storageService.savePlayCounts(counts);
  }

  private updateMediaSession(song: Song): void {
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: song.name,
        artist: song.primaryArtistsText,
        album: song.album?.name || 'Melodify',
        artwork: song.image
          ? [{ src: song.image, sizes: '500x500', type: 'image/jpeg' }]
          : [],
      });
      navigator.mediaSession.setActionHandler('play', () => this.resume());
      navigator.mediaSession.setActionHandler('pause', () => this.pause());
      navigator.mediaSession.setActionHandler('previoustrack', () => this.previous());
      navigator.mediaSession.setActionHandler('nexttrack', () => this.next());
    }
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  getState(): PlayerState {
    return this.state;
  }

  setPreferredQuality(quality: AudioQuality): void {
    this.preferredQuality = quality;
  }

  async playSong(song: Song, queue?: Song[]): Promise<void> {
    const newQueue = queue && queue.length > 0 ? [...queue] : [song];
    let index = newQueue.findIndex((s) => s.id === song.id);
    if (index === -1) {
      newQueue.unshift(song);
      index = 0;
    }

    this.updateState({
      currentSong: song,
      queue: newQueue,
      currentIndex: index,
      isLoading: true,
      error: null,
      currentTime: 0,
      duration: song.duration || 0,
    });
    this.persistSnapshot();

    let streamUrl = pickStreamUrl(song.downloadUrl, this.preferredQuality) || song.streamUrl;

    if (!streamUrl) {
      try {
        const fresh = await getSongById(song.id);
        if (fresh) {
          streamUrl = pickStreamUrl(fresh.downloadUrl, this.preferredQuality) || fresh.streamUrl;
          if (streamUrl) {
            song = fresh;
            this.updateState({ currentSong: fresh });
          }
        }
      } catch {
        // handled below
      }
    }

    if (!streamUrl) {
      this.updateState({
        isLoading: false,
        isPlaying: false,
        error: 'No playable stream URL available for this song.',
      });
      return;
    }

    this.audio.src = streamUrl;
    this.audio.load();
    try {
      await this.audio.play();
      this.recordPlay(song);
      this.updateMediaSession(song);
    } catch {
      this.updateState({
        isLoading: false,
        isPlaying: false,
        error: 'Playback was blocked or stream failed to load.',
      });
    }
  }

  async playQueueIndex(index: number): Promise<void> {
    if (index < 0 || index >= this.state.queue.length) return;
    await this.playSong(this.state.queue[index], this.state.queue);
  }

  pause(): void {
    this.audio.pause();
  }

  async resume(): Promise<void> {
    if (!this.state.currentSong) return;
    if (!this.audio.src) {
      await this.playSong(this.state.currentSong, this.state.queue);
      return;
    }
    try {
      await this.audio.play();
    } catch {
      this.updateState({ error: 'Unable to resume playback.' });
    }
  }

  togglePlay(): void {
    if (this.state.isPlaying) {
      this.pause();
    } else {
      this.resume();
    }
  }

  seek(time: number): void {
    if (!this.audio.src) return;
    const clamped = Math.max(0, Math.min(time, this.state.duration || 0));
    this.audio.currentTime = clamped;
    this.updateState({ currentTime: clamped });
  }

  setVolume(volume: number): void {
    const v = Math.max(0, Math.min(1, volume));
    this.audio.volume = v;
    this.audio.muted = v === 0;
    this.updateState({ volume: v, isMuted: v === 0 });
    this.persistSnapshot();
  }

  toggleMute(): void {
    const nextMuted = !this.state.isMuted;
    this.audio.muted = nextMuted;
    this.updateState({ isMuted: nextMuted });
  }

  toggleShuffle(): void {
    this.updateState({ shuffle: !this.state.shuffle });
    this.persistSnapshot();
  }

  cycleRepeat(): void {
    const order: RepeatMode[] = ['off', 'all', 'one'];
    const next = order[(order.indexOf(this.state.repeat) + 1) % order.length];
    this.updateState({ repeat: next });
    this.persistSnapshot();
  }

  async next(fromAutoEnd = false): Promise<void> {
    const { queue, currentIndex, shuffle, repeat } = this.state;
    if (queue.length === 0) return;

    if (shuffle && queue.length > 1) {
      let randIdx = Math.floor(Math.random() * queue.length);
      if (randIdx === currentIndex) {
        randIdx = (randIdx + 1) % queue.length;
      }
      await this.playSong(queue[randIdx], queue);
      return;
    }

    const nextIdx = currentIndex + 1;
    if (nextIdx < queue.length) {
      await this.playSong(queue[nextIdx], queue);
    } else if (repeat === 'all' || !fromAutoEnd) {
      await this.playSong(queue[0], queue);
    } else {
      this.updateState({ isPlaying: false, currentTime: 0 });
    }
  }

  async previous(): Promise<void> {
    if (this.audio.currentTime > 3) {
      this.seek(0);
      return;
    }
    const { queue, currentIndex } = this.state;
    if (queue.length === 0) return;
    const prevIdx = currentIndex - 1 >= 0 ? currentIndex - 1 : queue.length - 1;
    await this.playSong(queue[prevIdx], queue);
  }

  addToQueue(song: Song): void {
    const exists = this.state.queue.some((s) => s.id === song.id);
    if (exists) return;
    const nextQueue = [...this.state.queue, song];
    this.updateState({ queue: nextQueue });
    this.persistSnapshot();
  }

  playNext(song: Song): void {
    const filtered = this.state.queue.filter((s) => s.id !== song.id);
    const insertAt = Math.max(0, this.state.currentIndex + 1);
    filtered.splice(insertAt, 0, song);
    const newIndex = this.state.currentSong
      ? filtered.findIndex((s) => s.id === this.state.currentSong!.id)
      : -1;
    this.updateState({ queue: filtered, currentIndex: newIndex });
    this.persistSnapshot();
  }

  removeFromQueue(index: number): void {
    if (index < 0 || index >= this.state.queue.length) return;
    const nextQueue = [...this.state.queue];
    nextQueue.splice(index, 1);
    let nextIndex = this.state.currentIndex;
    if (index < nextIndex) nextIndex -= 1;
    if (index === this.state.currentIndex) {
      nextIndex = Math.min(nextIndex, nextQueue.length - 1);
    }
    this.updateState({ queue: nextQueue, currentIndex: nextIndex });
    this.persistSnapshot();
  }

  reorderQueue(fromIndex: number, toIndex: number): void {
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= this.state.queue.length ||
      toIndex >= this.state.queue.length
    ) {
      return;
    }
    const nextQueue = [...this.state.queue];
    const [moved] = nextQueue.splice(fromIndex, 1);
    nextQueue.splice(toIndex, 0, moved);
    const newIndex = this.state.currentSong
      ? nextQueue.findIndex((s) => s.id === this.state.currentSong!.id)
      : -1;
    this.updateState({ queue: nextQueue, currentIndex: newIndex });
    this.persistSnapshot();
  }

  clearQueue(): void {
    if (this.state.currentSong) {
      this.updateState({ queue: [this.state.currentSong], currentIndex: 0 });
    } else {
      this.updateState({ queue: [], currentIndex: -1 });
    }
    this.persistSnapshot();
  }

  setSleepTimer(minutes: number | null, afterCurrent = false): void {
    if (this.sleepTimeout) {
      clearTimeout(this.sleepTimeout);
      this.sleepTimeout = null;
    }
    this.stopAfterCurrent = afterCurrent;
    this.sleepEndTime = null;

    if (minutes && minutes > 0 && !afterCurrent) {
      this.sleepEndTime = Date.now() + minutes * 60 * 1000;
      this.sleepTimeout = setTimeout(() => {
        this.pause();
        this.sleepEndTime = null;
      }, minutes * 60 * 1000);
    }
  }

  getSleepTimerState(): { endTime: number | null; afterCurrent: boolean } {
    return { endTime: this.sleepEndTime, afterCurrent: this.stopAfterCurrent };
  }
}

export const audioService = new AudioService();
