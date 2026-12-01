import { useCallback, useEffect, useState } from 'react';
import type { Album, Artist, Song, UserPlaylist } from '../types/music';
import { storageService } from '../services/storageService';

export function useLibrary() {
  const [favorites, setFavorites] = useState<Song[]>(() =>
    storageService.getFavorites()
  );
  const [followedArtists, setFollowedArtists] = useState<Artist[]>(() =>
    storageService.getFollowedArtists()
  );
  const [savedAlbums, setSavedAlbums] = useState<Album[]>(() =>
    storageService.getSavedAlbums()
  );
  const [playlists, setPlaylists] = useState<UserPlaylist[]>(() =>
    storageService.getUserPlaylists()
  );
  const [recentlyPlayed, setRecentlyPlayed] = useState<Song[]>(() =>
    storageService.getRecentlyPlayed()
  );

  const refresh = useCallback(() => {
    setFavorites(storageService.getFavorites());
    setFollowedArtists(storageService.getFollowedArtists());
    setSavedAlbums(storageService.getSavedAlbums());
    setPlaylists(storageService.getUserPlaylists());
    setRecentlyPlayed(storageService.getRecentlyPlayed());
  }, []);

  useEffect(() => {
    const onStorage = () => refresh();
    window.addEventListener('melodify_library_updated', onStorage);
    return () => window.removeEventListener('melodify_library_updated', onStorage);
  }, [refresh]);

  const notify = () => {
    window.dispatchEvent(new Event('melodify_library_updated'));
  };

  const isFavorite = useCallback(
    (songId: string) => favorites.some((s) => s.id === songId),
    [favorites]
  );

  const toggleFavorite = useCallback((song: Song) => {
    const current = storageService.getFavorites();
    const exists = current.some((s) => s.id === song.id);
    const next = exists
      ? current.filter((s) => s.id !== song.id)
      : [song, ...current];
    storageService.saveFavorites(next);
    setFavorites(next);
    notify();
  }, []);

  const isArtistFollowed = useCallback(
    (artistId: string) => followedArtists.some((a) => a.id === artistId),
    [followedArtists]
  );

  const toggleFollowArtist = useCallback((artist: Artist) => {
    const current = storageService.getFollowedArtists();
    const exists = current.some((a) => a.id === artist.id);
    const next = exists
      ? current.filter((a) => a.id !== artist.id)
      : [artist, ...current];
    storageService.saveFollowedArtists(next);
    setFollowedArtists(next);
    notify();
  }, []);

  const isAlbumSaved = useCallback(
    (albumId: string) => savedAlbums.some((a) => a.id === albumId),
    [savedAlbums]
  );

  const toggleSaveAlbum = useCallback((album: Album) => {
    const current = storageService.getSavedAlbums();
    const exists = current.some((a) => a.id === album.id);
    const next = exists
      ? current.filter((a) => a.id !== album.id)
      : [album, ...current];
    storageService.saveSavedAlbums(next);
    setSavedAlbums(next);
    notify();
  }, []);

  const createPlaylist = useCallback((name: string, description = '') => {
    const newPl: UserPlaylist = {
      id: `local_${Date.now()}`,
      name: name.trim() || 'Untitled Playlist',
      description: description.trim(),
      createdAt: Date.now(),
      songs: [],
    };
    const next = [newPl, ...storageService.getUserPlaylists()];
    storageService.saveUserPlaylists(next);
    setPlaylists(next);
    notify();
    return newPl;
  }, []);

  const renamePlaylist = useCallback((id: string, name: string, description?: string) => {
    const next = storageService.getUserPlaylists().map((p) =>
      p.id === id
        ? { ...p, name: name.trim() || p.name, description: description ?? p.description }
        : p
    );
    storageService.saveUserPlaylists(next);
    setPlaylists(next);
    notify();
  }, []);

  const deletePlaylist = useCallback((id: string) => {
    const next = storageService.getUserPlaylists().filter((p) => p.id !== id);
    storageService.saveUserPlaylists(next);
    setPlaylists(next);
    notify();
  }, []);

  const addSongToPlaylist = useCallback((playlistId: string, song: Song) => {
    const next = storageService.getUserPlaylists().map((p) => {
      if (p.id !== playlistId) return p;
      if (p.songs.some((s) => s.id === song.id)) return p;
      return {
        ...p,
        songs: [...p.songs, song],
        coverImage: p.coverImage || song.image,
      };
    });
    storageService.saveUserPlaylists(next);
    setPlaylists(next);
    notify();
  }, []);

  const removeSongFromPlaylist = useCallback((playlistId: string, songId: string) => {
    const next = storageService.getUserPlaylists().map((p) =>
      p.id === playlistId
        ? { ...p, songs: p.songs.filter((s) => s.id !== songId) }
        : p
    );
    storageService.saveUserPlaylists(next);
    setPlaylists(next);
    notify();
  }, []);

  const getMostPlayed = useCallback((): Song[] => {
    const counts = storageService.getPlayCounts();
    return Object.values(counts)
      .sort((a, b) => b.count - a.count)
      .slice(0, 20)
      .map((item) => item.song);
  }, []);

  return {
    favorites,
    followedArtists,
    savedAlbums,
    playlists,
    recentlyPlayed,
    getMostPlayed,
    isFavorite,
    toggleFavorite,
    isArtistFollowed,
    toggleFollowArtist,
    isAlbumSaved,
    toggleSaveAlbum,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    addSongToPlaylist,
    removeSongFromPlaylist,
    refresh,
  };
}
