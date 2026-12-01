import React, { useEffect, useState } from 'react';
import { ArrowLeft, Play, Shuffle, Trash2, Loader2 } from 'lucide-react';
import { getPlaylistById } from '../api/jiosaavn';
import type { Playlist, Song } from '../types/music';
import { SongRow } from '../components/SongRow';
import { audioService } from '../services/audioService';
import { useLibrary } from '../hooks/useLibrary';

interface PlaylistDetailsProps {
  playlistId: string;
  onBack: () => void;
  onOpenMenu: (song: Song) => void;
}

export const PlaylistDetails: React.FC<PlaylistDetailsProps> = ({
  playlistId,
  onBack,
  onOpenMenu,
}) => {
  const isLocal = playlistId.startsWith('local_');
  const { playlists, deletePlaylist, removeSongFromPlaylist } = useLibrary();

  const [apiPlaylist, setApiPlaylist] = useState<Playlist | null>(null);
  const [loading, setLoading] = useState(!isLocal);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isLocal) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    getPlaylistById(playlistId)
      .then((data) => {
        if (!cancelled) setApiPlaylist(data);
      })
      .catch((err) => {
        if (!cancelled)
          setError(
            err instanceof Error ? err.message : 'Failed to load playlist'
          );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [playlistId, isLocal]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 text-[#83D5F2] animate-spin" />
      </div>
    );
  }

  const localPl = isLocal ? playlists.find((p) => p.id === playlistId) : null;
  const title = isLocal ? localPl?.name : apiPlaylist?.name;
  const description = isLocal ? localPl?.description : apiPlaylist?.description;
  const image = isLocal
    ? localPl?.coverImage || localPl?.songs[0]?.image
    : apiPlaylist?.image;
  const songs = isLocal ? localPl?.songs || [] : apiPlaylist?.songs || [];

  if (error || (!localPl && !apiPlaylist)) {
    return (
      <div className="space-y-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-[#A5B0B7] hover:text-[#F5F7F8]"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <p className="text-red-400 text-sm">{error || 'Playlist not found'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-[#A5B0B7] hover:text-[#F5F7F8]"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6">
        <div className="w-48 h-48 rounded-3xl overflow-hidden bg-[#1B2429] border border-white/10 shadow-2xl flex items-center justify-center">
          {image ? (
            <img
              src={image}
              alt={title}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-4xl font-bold text-[#83D5F2]">
              {title?.charAt(0).toUpperCase()}
            </span>
          )}
        </div>

        <div className="text-center sm:text-left space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#83D5F2]">
            {isLocal ? 'Local Playlist' : 'Playlist'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F7F8]">
            {title}
          </h1>
          {description && (
            <p className="text-sm text-[#A5B0B7] max-w-xl">{description}</p>
          )}
          <p className="text-xs text-[#A5B0B7]">{songs.length} songs</p>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-2">
            {songs.length > 0 && (
              <>
                <button
                  onClick={() => audioService.playSong(songs[0], songs)}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#83D5F2] text-[#0B1013] text-sm font-semibold"
                >
                  <Play className="w-4 h-4 fill-current" /> Play All
                </button>
                <button
                  onClick={() => {
                    const shuffled = [...songs].sort(() => Math.random() - 0.5);
                    audioService.playSong(shuffled[0], shuffled);
                  }}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1B2429] text-[#F5F7F8] text-sm font-semibold border border-white/10"
                >
                  <Shuffle className="w-4 h-4" /> Shuffle
                </button>
              </>
            )}
            {isLocal && (
              <button
                onClick={() => {
                  deletePlaylist(playlistId);
                  onBack();
                }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-red-500/15 text-red-300 text-sm font-semibold hover:bg-red-500/25"
              >
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            )}
          </div>
        </div>
      </div>

      {songs.length === 0 ? (
        <div className="py-12 text-center text-sm text-[#A5B0B7] bg-[#1B2429]/50 rounded-2xl border border-white/5">
          This playlist is empty. Use the three-dot menu on any song to add it here.
        </div>
      ) : (
        <div className="space-y-1">
          {songs.map((song, idx) => (
            <div key={song.id} className="flex items-center gap-2">
              <div className="flex-1 min-w-0">
                <SongRow
                  song={song}
                  index={idx}
                  queue={songs}
                  onOpenMenu={onOpenMenu}
                />
              </div>
              {isLocal && (
                <button
                  onClick={() => removeSongFromPlaylist(playlistId, song.id)}
                  className="p-2 text-[#A5B0B7] hover:text-red-400 shrink-0"
                  title="Remove from playlist"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
