import React, { useEffect, useState } from 'react';
import { Search as SearchIcon, X, Clock, Loader2 } from 'lucide-react';
import { searchAll } from '../api/jiosaavn';
import type { SearchResults, Song } from '../types/music';
import { SongRow } from '../components/SongRow';
import { AlbumCard, ArtistCard, PlaylistCard } from '../components/MediaCards';
import { storageService } from '../services/storageService';

interface SearchProps {
  onOpenAlbum: (id: string) => void;
  onOpenArtist: (id: string) => void;
  onOpenPlaylist: (id: string) => void;
  onOpenMenu: (song: Song) => void;
}

export const Search: React.FC<SearchProps> = ({
  onOpenAlbum,
  onOpenArtist,
  onOpenPlaylist,
  onOpenMenu,
}) => {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<'all' | 'songs' | 'albums' | 'artists' | 'playlists'>('all');
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    storageService.getRecentSearches()
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (!debouncedQuery) {
      setResults(null);
      setError(null);
      return;
    }

    let cancelled = false;
    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await searchAll(debouncedQuery);
        if (!cancelled) {
          setResults(data);
          const updated = [
            debouncedQuery,
            ...storageService.getRecentSearches().filter((s) => s !== debouncedQuery),
          ].slice(0, 10);
          storageService.saveRecentSearches(updated);
          setRecentSearches(updated);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Search failed. Please try again.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  const hasResults =
    results &&
    (results.songs.length > 0 ||
      results.albums.length > 0 ||
      results.artists.length > 0 ||
      results.playlists.length > 0);

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="relative">
        <SearchIcon className="w-5 h-5 text-[#A5B0B7] absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search songs, artists, albums, playlists..."
          className="w-full bg-[#1B2429] border border-white/10 rounded-2xl pl-12 pr-12 py-3.5 text-sm text-[#F5F7F8] placeholder-[#A5B0B7] focus:outline-none focus:border-[#83D5F2] transition-colors"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A5B0B7] hover:text-[#F5F7F8]"
            aria-label="Clear search"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Category Tabs */}
      {results && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {(['all', 'songs', 'albums', 'artists', 'playlists'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize shrink-0 transition-colors ${
                tab === t
                  ? 'bg-[#83D5F2] text-[#0B1013]'
                  : 'bg-[#1B2429] text-[#A5B0B7] hover:text-[#F5F7F8]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 text-[#83D5F2] animate-spin" />
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm text-center">
          {error}
        </div>
      )}

      {/* Recent Searches */}
      {!query && !loading && recentSearches.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#A5B0B7] uppercase tracking-wider">
              Recent Searches
            </h2>
            <button
              onClick={() => {
                storageService.saveRecentSearches([]);
                setRecentSearches([]);
              }}
              className="text-xs text-[#A5B0B7] hover:text-[#F5F7F8]"
            >
              Clear
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((term) => (
              <button
                key={term}
                onClick={() => setQuery(term)}
                className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#1B2429] hover:bg-[#242E34] text-sm text-[#F5F7F8] border border-white/5"
              >
                <Clock className="w-3.5 h-3.5 text-[#A5B0B7]" />
                <span>{term}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && results && !hasResults && (
        <div className="text-center py-16 text-[#A5B0B7] text-sm">
          No results found for "{debouncedQuery}".
        </div>
      )}

      {/* Results */}
      {!loading && results && hasResults && (
        <div className="space-y-8">
          {(tab === 'all' || tab === 'songs') && results.songs.length > 0 && (
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#F5F7F8]">Songs</h2>
              <div className="space-y-1">
                {results.songs.map((song, idx) => (
                  <SongRow
                    key={song.id}
                    song={song}
                    index={idx}
                    queue={results.songs}
                    onOpenMenu={onOpenMenu}
                  />
                ))}
              </div>
            </section>
          )}

          {(tab === 'all' || tab === 'artists') && results.artists.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-[#F5F7F8]">Artists</h2>
              <div className="flex gap-3.5 overflow-x-auto pb-2 no-scrollbar">
                {results.artists.map((artist) => (
                  <ArtistCard
                    key={artist.id}
                    artist={artist}
                    onClick={(a) => onOpenArtist(a.id)}
                  />
                ))}
              </div>
            </section>
          )}

          {(tab === 'all' || tab === 'albums') && results.albums.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-[#F5F7F8]">Albums</h2>
              <div className="flex gap-3.5 overflow-x-auto pb-2 no-scrollbar">
                {results.albums.map((album) => (
                  <AlbumCard
                    key={album.id}
                    album={album}
                    onClick={(a) => onOpenAlbum(a.id)}
                  />
                ))}
              </div>
            </section>
          )}

          {(tab === 'all' || tab === 'playlists') &&
            results.playlists.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-lg font-bold text-[#F5F7F8]">Playlists</h2>
                <div className="flex gap-3.5 overflow-x-auto pb-2 no-scrollbar">
                  {results.playlists.map((pl) => (
                    <PlaylistCard
                      key={pl.id}
                      playlist={pl}
                      onClick={(p) => onOpenPlaylist(p.id)}
                    />
                  ))}
                </div>
              </section>
            )}
        </div>
      )}
    </div>
  );
};
