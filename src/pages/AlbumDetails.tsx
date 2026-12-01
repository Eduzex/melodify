import React, { useEffect, useState } from 'react';
import { ArrowLeft, Play, Shuffle, Bookmark, Loader2 } from 'lucide-react';
import { getAlbumById } from '../api/jiosaavn';
import type { Album, Song } from '../types/music';
import { SongRow } from '../components/SongRow';
import { audioService } from '../services/audioService';
import { useLibrary } from '../hooks/useLibrary';

interface AlbumDetailsProps {
  albumId: string;
  onBack: () => void;
  onOpenMenu: (song: Song) => void;
}

export const AlbumDetails: React.FC<AlbumDetailsProps> = ({
  albumId,
  onBack,
  onOpenMenu,
}) => {
  const [album, setAlbum] = useState<Album | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isAlbumSaved, toggleSaveAlbum } = useLibrary();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getAlbumById(albumId)
      .then((data) => {
        if (!cancelled) setAlbum(data);
      })
      .catch((err) => {
        if (!cancelled)
          setError(err instanceof Error ? err.message : 'Failed to load album');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [albumId]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 text-[#83D5F2] animate-spin" />
      </div>
    );
  }

  if (error || !album) {
    return (
      <div className="space-y-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-[#A5B0B7] hover:text-[#F5F7F8]"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <p className="text-red-400 text-sm">{error || 'Album not found'}</p>
      </div>
    );
  }

  const saved = isAlbumSaved(album.id);

  const handlePlayAll = () => {
    if (album.songs.length > 0) {
      audioService.playSong(album.songs[0], album.songs);
    }
  };

  const handleShuffle = () => {
    if (album.songs.length > 0) {
      const shuffled = [...album.songs].sort(() => Math.random() - 0.5);
      audioService.playSong(shuffled[0], shuffled);
    }
  };

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-[#A5B0B7] hover:text-[#F5F7F8]"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6">
        <img
          src={album.image}
          alt={album.name}
          className="w-48 h-48 rounded-3xl object-cover shadow-2xl border border-white/10"
        />
        <div className="text-center sm:text-left space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#83D5F2]">
            Album
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F7F8]">
            {album.name}
          </h1>
          <p className="text-sm text-[#A5B0B7]">
            {album.primaryArtistsText}
            {album.year ? ` • ${album.year}` : ''}
            {album.songs.length > 0 ? ` • ${album.songs.length} songs` : ''}
          </p>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-2">
            <button
              onClick={handlePlayAll}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#83D5F2] text-[#0B1013] text-sm font-semibold hover:brightness-110"
            >
              <Play className="w-4 h-4 fill-current" /> Play All
            </button>
            <button
              onClick={handleShuffle}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1B2429] text-[#F5F7F8] text-sm font-semibold border border-white/10 hover:bg-[#242E34]"
            >
              <Shuffle className="w-4 h-4" /> Shuffle
            </button>
            <button
              onClick={() => toggleSaveAlbum(album)}
              className={`p-2.5 rounded-full border transition-colors ${
                saved
                  ? 'bg-[#83D5F2]/15 border-[#83D5F2]/40 text-[#83D5F2]'
                  : 'bg-[#1B2429] border-white/10 text-[#A5B0B7] hover:text-[#F5F7F8]'
              }`}
              aria-label="Save album"
            >
              <Bookmark className={`w-5 h-5 ${saved ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-1">
        {album.songs.map((song, idx) => (
          <SongRow
            key={song.id}
            song={song}
            index={idx}
            queue={album.songs}
            onOpenMenu={onOpenMenu}
          />
        ))}
      </div>
    </div>
  );
};
