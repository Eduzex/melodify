import { apiGet } from './apiClient';
import {
  normalizeAlbum,
  normalizeArtist,
  normalizePlaylist,
  normalizeSong,
} from './normalizers';
import type { Album, Artist, Playlist, SearchResults, Song } from '../types/music';

export async function searchAll(query: string): Promise<SearchResults> {
  const data = await apiGet<any>('/api/search', { query });
  return {
    songs: Array.isArray(data?.songs?.results)
      ? data.songs.results.map(normalizeSong)
      : [],
    albums: Array.isArray(data?.albums?.results)
      ? data.albums.results.map(normalizeAlbum)
      : [],
    artists: Array.isArray(data?.artists?.results)
      ? data.artists.results.map(normalizeArtist)
      : [],
    playlists: Array.isArray(data?.playlists?.results)
      ? data.playlists.results.map(normalizePlaylist)
      : [],
  };
}

export async function searchSongs(
  query: string,
  page = 0,
  limit = 20
): Promise<{ results: Song[]; total: number }> {
  const data = await apiGet<any>('/api/search/songs', { query, page, limit });
  return {
    results: Array.isArray(data?.results) ? data.results.map(normalizeSong) : [],
    total: Number(data?.total) || 0,
  };
}

export async function searchAlbums(
  query: string,
  page = 0,
  limit = 20
): Promise<{ results: Album[]; total: number }> {
  const data = await apiGet<any>('/api/search/albums', { query, page, limit });
  return {
    results: Array.isArray(data?.results) ? data.results.map(normalizeAlbum) : [],
    total: Number(data?.total) || 0,
  };
}

export async function searchArtists(
  query: string,
  page = 0,
  limit = 20
): Promise<{ results: Artist[]; total: number }> {
  const data = await apiGet<any>('/api/search/artists', { query, page, limit });
  return {
    results: Array.isArray(data?.results) ? data.results.map(normalizeArtist) : [],
    total: Number(data?.total) || 0,
  };
}

export async function searchPlaylists(
  query: string,
  page = 0,
  limit = 20
): Promise<{ results: Playlist[]; total: number }> {
  const data = await apiGet<any>('/api/search/playlists', { query, page, limit });
  return {
    results: Array.isArray(data?.results)
      ? data.results.map(normalizePlaylist)
      : [],
    total: Number(data?.total) || 0,
  };
}

export async function getSongById(id: string): Promise<Song | null> {
  const data = await apiGet<any>(`/api/songs/${encodeURIComponent(id)}`);
  const raw = Array.isArray(data) ? data[0] : data;
  return raw ? normalizeSong(raw) : null;
}

export async function getSongSuggestions(id: string, limit = 15): Promise<Song[]> {
  const data = await apiGet<any>(
    `/api/songs/${encodeURIComponent(id)}/suggestions`,
    { limit }
  );
  return Array.isArray(data) ? data.map(normalizeSong) : [];
}

export async function getAlbumById(id: string): Promise<Album> {
  const data = await apiGet<any>('/api/albums', { id });
  return normalizeAlbum(data);
}

export async function getArtistById(id: string): Promise<Artist> {
  const data = await apiGet<any>(`/api/artists/${encodeURIComponent(id)}`);
  return normalizeArtist(data);
}

export async function getArtistSongs(
  id: string,
  page = 0
): Promise<{ songs: Song[]; total: number }> {
  const data = await apiGet<any>(`/api/artists/${encodeURIComponent(id)}/songs`, {
    page,
  });
  return {
    songs: Array.isArray(data?.songs) ? data.songs.map(normalizeSong) : [],
    total: Number(data?.total) || 0,
  };
}

export async function getArtistAlbums(
  id: string,
  page = 0
): Promise<{ albums: Album[]; total: number }> {
  const data = await apiGet<any>(
    `/api/artists/${encodeURIComponent(id)}/albums`,
    { page }
  );
  return {
    albums: Array.isArray(data?.albums) ? data.albums.map(normalizeAlbum) : [],
    total: Number(data?.total) || 0,
  };
}

export async function getPlaylistById(
  id: string,
  page = 0,
  limit = 50
): Promise<Playlist> {
  const data = await apiGet<any>('/api/playlists', { id, page, limit });
  return normalizePlaylist(data);
}
