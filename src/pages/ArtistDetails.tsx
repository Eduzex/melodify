import React, { useEffect, useState } from 'react';
import { ArrowLeft, UserPlus, UserCheck, Loader2, Play } from 'lucide-react';
import { getArtistById } from '../api/jiosaavn';
import type { Artist, Song } from '../types/music';
import { SongRow } from '../components/SongRow';
import { AlbumCard } from '../components/MediaCards';
import { audioService } from '../services/audioService';
import { useLibrary } from '../hooks/useLibrary';
import { formatCount } from '../utils/format';

interface ArtistDetailsProps {
  artistId: string;
  onBack: () => void;
  onOpenAlbum: (id: string) => void;
  onOpenMenu: (song: Song) => void;
}

export const ArtistDetails: React.FC<ArtistDetailsProps> = ({
  artistId,
  onBack,
  onOpenAlbum,
  onOpenMenu,
}) => {
  const [artist, setArtist] = useState<Artist | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isArtistFollowed, toggleFollowArtist } = useLibrary();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getArtistById(artistId)
      .then((data) => {
        if (!cancelled) setArtist(data);
      })
      .catch((err) => {
        if (!cancelled)
          setError(err instanceof Error ? err.message : 'Failed to load artist');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [artistId]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 text-[#83D5F2] animate-spin" />
      </div>
    );
  }

  if (error || !artist) {
    return (
      <div className="space-y-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-[#A5B0B7] hover:text-[#F5F7F8]"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <p className="text-red-400 text-sm">{error || 'Artist not found'}</p>
      </div>
    );
  }

  const followed = isArtistFollowed(artist.id);

  return (
    <div className="space-y-8">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-[#A5B0B7] hover:text-[#F5F7F8]"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6">
        <img
          src={artist.image}
          alt={artist.name}
          className="w-44 h-44 rounded-full object-cover shadow-2xl border-2 border-[#83D5F2]/30"
        />
        <div className="text-center sm:text-left space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#83D5F2]">
            Artist
          </p>
          <h1 className="text-2xl sm:text-4xl font-bold text-[#F5F7F8]">
            {artist.name}
          </h1>
          {artist.followerCount && (
            <p className="text-sm text-[#A5B0B7]">
              {formatCount(artist.followerCount)} followers
            </p>
          )}
          <div className="flex items-center justify-center sm:justify-start gap-3 pt-2">
            {artist.topSongs.length > 0 && (
              <button
                onClick={() =>
                  audioService.playSong(artist.topSongs[0], artist.topSongs)
                }
                className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#83D5F2] text-[#0B1013] text-sm font-semibold"
              >
                <Play className="w-4 h-4 fill-current" /> Play Top Songs
              </button>
            )}
            <button
              onClick={() => toggleFollowArtist(artist)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold border transition-colors ${
                followed
                  ? 'bg-[#83D5F2]/15 border-[#83D5F2]/40 text-[#83D5F2]'
                  : 'bg-[#1B2429] border-white/10 text-[#F5F7F8] hover:bg-[#242E34]'
              }`}
            >
              {followed ? (
                <>
                  <UserCheck className="w-4 h-4" /> Following
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" /> Follow
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {artist.topSongs.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-[#F5F7F8]">Popular Songs</h2>
          <div className="space-y-1">
            {artist.topSongs.map((song, idx) => (
              <SongRow
                key={song.id}
                song={song}
                index={idx}
                queue={artist.topSongs}
                onOpenMenu={onOpenMenu}
              />
            ))}
          </div>
        </section>
      )}

      {artist.topAlbums.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-[#F5F7F8]">Albums</h2>
          <div className="flex gap-3.5 overflow-x-auto pb-2 no-scrollbar">
            {artist.topAlbums.map((album) => (
              <AlbumCard
                key={album.id}
                album={album}
                onClick={(a) => onOpenAlbum(a.id)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
