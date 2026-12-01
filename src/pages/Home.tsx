import React, { useEffect, useState } from 'react';
import {
  searchSongs,
  searchAlbums,
  searchArtists,
  searchPlaylists,
} from '../api/jiosaavn';
import type { Album, Artist, Playlist, Song } from '../types/music';
import { SongCard } from '../components/SongCard';
import { AlbumCard, ArtistCard, PlaylistCard } from '../components/MediaCards';
import { useLibrary } from '../hooks/useLibrary';
import { Sparkles, AlertCircle, RefreshCw } from 'lucide-react';

interface HomeProps {
  onOpenAlbum: (id: string) => void;
  onOpenArtist: (id: string) => void;
  onOpenPlaylist: (id: string) => void;
  onNavigateMoods: () => void;
  onOpenMenu: (song: Song) => void;
}

export const Home: React.FC<HomeProps> = ({
  onOpenAlbum,
  onOpenArtist,
  onOpenPlaylist,
  onNavigateMoods,
  onOpenMenu,
}) => {
  const { recentlyPlayed } = useLibrary();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [biggestHits, setBiggestHits] = useState<Song[]>([]);
  const [trending, setTrending] = useState<Song[]>([]);
  const [newReleases, setNewReleases] = useState<Song[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);

  const loadHome = async () => {
    setLoading(true);
    setError(null);
    try {
      const [hitsRes, trendRes, newRes, artRes, albRes, plRes] =
        await Promise.allSettled([
          searchSongs('bollywood hits', 0, 12),
          searchSongs('trending hindi', 0, 12),
          searchSongs('new release 2025', 0, 12),
          searchArtists('arijit', 0, 10),
          searchAlbums('hindi', 0, 10),
          searchPlaylists('top hits', 0, 10),
        ]);

      if (hitsRes.status === 'fulfilled') setBiggestHits(hitsRes.value.results);
      if (trendRes.status === 'fulfilled') setTrending(trendRes.value.results);
      if (newRes.status === 'fulfilled') setNewReleases(newRes.value.results);
      if (artRes.status === 'fulfilled') setArtists(artRes.value.results);
      if (albRes.status === 'fulfilled') setAlbums(albRes.value.results);
      if (plRes.status === 'fulfilled') setPlaylists(plRes.value.results);

      const allFailed = [hitsRes, trendRes, newRes, artRes, albRes, plRes].every(
        (r) => r.status === 'rejected'
      );
      if (allFailed) {
        setError('Unable to reach the music API. Please check your connection.');
      }
    } catch {
      setError('Failed to load home feed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHome();
  }, []);

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-8 w-48 bg-[#1B2429] rounded-xl" />
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="w-44 h-56 shrink-0 bg-[#1B2429] rounded-2xl"
            />
          ))}
        </div>
        <div className="h-8 w-40 bg-[#1B2429] rounded-xl" />
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="w-44 h-56 shrink-0 bg-[#1B2429] rounded-2xl"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <AlertCircle className="w-12 h-12 text-red-400 mb-3" />
        <h2 className="text-lg font-bold text-[#F5F7F8]">Connection Issue</h2>
        <p className="text-sm text-[#A5B0B7] mt-1 max-w-md">{error}</p>
        <button
          onClick={loadHome}
          className="mt-5 flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#83D5F2] text-[#0B1013] text-sm font-semibold"
        >
          <RefreshCw className="w-4 h-4" />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F7F8]">
            Discover Music
          </h1>
          <p className="text-sm text-[#A5B0B7] mt-0.5">
            Stream your favorite tracks on Melodify
          </p>
        </div>
        <button
          onClick={onNavigateMoods}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#1B2429] hover:bg-[#242E34] border border-white/10 text-xs font-semibold text-[#83D5F2]"
        >
          <Sparkles className="w-4 h-4" />
          Moods & Moments
        </button>
      </div>

      {recentlyPlayed.length > 0 && (
        <Section title="Recently Played">
          {recentlyPlayed.slice(0, 12).map((song) => (
            <SongCard
              key={song.id}
              song={song}
              queue={recentlyPlayed}
              onOpenMenu={onOpenMenu}
            />
          ))}
        </Section>
      )}

      {biggestHits.length > 0 && (
        <Section title="India's Biggest Hits">
          {biggestHits.map((song) => (
            <SongCard
              key={song.id}
              song={song}
              queue={biggestHits}
              onOpenMenu={onOpenMenu}
            />
          ))}
        </Section>
      )}

      {trending.length > 0 && (
        <Section title="Trending Songs">
          {trending.map((song) => (
            <SongCard
              key={song.id}
              song={song}
              queue={trending}
              onOpenMenu={onOpenMenu}
            />
          ))}
        </Section>
      )}

      {artists.length > 0 && (
        <Section title="Popular Artists">
          {artists.map((artist) => (
            <ArtistCard
              key={artist.id}
              artist={artist}
              onClick={(a) => onOpenArtist(a.id)}
            />
          ))}
        </Section>
      )}

      {newReleases.length > 0 && (
        <Section title="New Releases">
          {newReleases.map((song) => (
            <SongCard
              key={song.id}
              song={song}
              queue={newReleases}
              onOpenMenu={onOpenMenu}
            />
          ))}
        </Section>
      )}

      {albums.length > 0 && (
        <Section title="Recommended Albums">
          {albums.map((album) => (
            <AlbumCard
              key={album.id}
              album={album}
              onClick={(a) => onOpenAlbum(a.id)}
            />
          ))}
        </Section>
      )}

      {playlists.length > 0 && (
        <Section title="Popular Playlists">
          {playlists.map((pl) => (
            <PlaylistCard
              key={pl.id}
              playlist={pl}
              onClick={(p) => onOpenPlaylist(p.id)}
            />
          ))}
        </Section>
      )}
    </div>
  );
};

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <section>
    <h2 className="text-lg sm:text-xl font-bold text-[#F5F7F8] mb-3.5">
      {title}
    </h2>
    <div className="flex gap-3.5 overflow-x-auto pb-2 no-scrollbar">
      {children}
    </div>
  </section>
);
