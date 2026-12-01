import type { Album, Artist, Song, UserPlaylist } from '../types/music';
import type { AudioQuality, RepeatMode } from '../types/player';

const KEYS = {
  FAVORITES: 'melodify_favorites',
  RECENTLY_PLAYED: 'melodify_recently_played',
  PLAY_COUNTS: 'melodify_play_counts',
  FOLLOWED_ARTISTS: 'melodify_followed_artists',
  SAVED_ALBUMS: 'melodify_saved_albums',
  USER_PLAYLISTS: 'melodify_user_playlists',
  RECENT_SEARCHES: 'melodify_recent_searches',
  SETTINGS: 'melodify_settings',
  PLAYER_STATE: 'melodify_player_state',
};

export interface AppSettings {
  displayName: string;
  audioQuality: AudioQuality;
  dynamicBackground: boolean;
  animations: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  displayName: 'Music Lover',
  audioQuality: '320kbps',
  dynamicBackground: true,
  animations: true,
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export const storageService = {
  getFavorites: (): Song[] => readJson<Song[]>(KEYS.FAVORITES, []),
  saveFavorites: (songs: Song[]) => writeJson(KEYS.FAVORITES, songs),

  getRecentlyPlayed: (): Song[] => readJson<Song[]>(KEYS.RECENTLY_PLAYED, []),
  saveRecentlyPlayed: (songs: Song[]) => writeJson(KEYS.RECENTLY_PLAYED, songs),

  getPlayCounts: (): Record<string, { song: Song; count: number }> =>
    readJson(KEYS.PLAY_COUNTS, {}),
  savePlayCounts: (counts: Record<string, { song: Song; count: number }>) =>
    writeJson(KEYS.PLAY_COUNTS, counts),

  getFollowedArtists: (): Artist[] => readJson<Artist[]>(KEYS.FOLLOWED_ARTISTS, []),
  saveFollowedArtists: (artists: Artist[]) =>
    writeJson(KEYS.FOLLOWED_ARTISTS, artists),

  getSavedAlbums: (): Album[] => readJson<Album[]>(KEYS.SAVED_ALBUMS, []),
  saveSavedAlbums: (albums: Album[]) => writeJson(KEYS.SAVED_ALBUMS, albums),

  getUserPlaylists: (): UserPlaylist[] =>
    readJson<UserPlaylist[]>(KEYS.USER_PLAYLISTS, []),
  saveUserPlaylists: (playlists: UserPlaylist[]) =>
    writeJson(KEYS.USER_PLAYLISTS, playlists),

  getRecentSearches: (): string[] => readJson<string[]>(KEYS.RECENT_SEARCHES, []),
  saveRecentSearches: (searches: string[]) =>
    writeJson(KEYS.RECENT_SEARCHES, searches),

  getSettings: (): AppSettings => ({
    ...DEFAULT_SETTINGS,
    ...readJson<Partial<AppSettings>>(KEYS.SETTINGS, {}),
  }),
  saveSettings: (settings: AppSettings) => writeJson(KEYS.SETTINGS, settings),

  getPlayerSnapshot: (): {
    currentSong: Song | null;
    queue: Song[];
    currentIndex: number;
    volume: number;
    shuffle: boolean;
    repeat: RepeatMode;
  } | null => readJson(KEYS.PLAYER_STATE, null),

  savePlayerSnapshot: (snapshot: {
    currentSong: Song | null;
    queue: Song[];
    currentIndex: number;
    volume: number;
    shuffle: boolean;
    repeat: RepeatMode;
  }) => writeJson(KEYS.PLAYER_STATE, snapshot),

  clearHistory: () => {
    localStorage.removeItem(KEYS.RECENTLY_PLAYED);
    localStorage.removeItem(KEYS.PLAY_COUNTS);
    localStorage.removeItem(KEYS.RECENT_SEARCHES);
  },
};
