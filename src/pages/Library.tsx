import React, { useState } from 'react';
import { Plus, Heart, Clock, TrendingUp, ListMusic, Disc, Users } from 'lucide-react';
import { useLibrary } from '../hooks/useLibrary';
import type { Song } from '../types/music';
import { SongRow } from '../components/SongRow';
import { AlbumCard, ArtistCard } from '../components/MediaCards';

interface LibraryProps {
  onOpenAlbum: (id: string) => void;
  onOpenArtist: (id: string) => void;
  onOpenPlaylist: (id: string) => void;
  onOpenMenu: (song: Song) => void;
}

export const Library: React.FC<LibraryProps> = ({
  onOpenAlbum,
  onOpenArtist,
  onOpenPlaylist,
  onOpenMenu,
}) => {
  const {
    favorites,
    recentlyPlayed,
    followedArtists,
    savedAlbums,
    playlists,
    getMostPlayed,
    createPlaylist,
  } = useLibrary();

  const [tab, setTab] = useState<
    'playlists' | 'favorites' | 'recent' | 'most' | 'artists' | 'albums'
  >('playlists');
  const [newPlName, setNewPlName] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const mostPlayed = getMostPlayed();

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlName.trim()) return;
    createPlaylist(newPlName);
    setNewPlName('');
    setShowCreate(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F7F8]">
          Your Library
        </h1>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#83D5F2] text-[#0B1013] text-xs font-semibold"
        >
          <Plus className="w-4 h-4" /> New Playlist
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="flex gap-2 p-4 rounded-2xl bg-[#1B2429] border border-white/10"
        >
          <input
            type="text"
            value={newPlName}
            onChange={(e) => setNewPlName(e.target.value)}
            placeholder="Playlist name..."
            className="flex-1 bg-[#11191D] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-[#F5F7F8] focus:outline-none focus:border-[#83D5F2]"
          />
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-[#83D5F2] text-[#0B1013] text-sm font-semibold"
          >
            Create
          </button>
        </form>
      )}

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        <TabBtn
          active={tab === 'playlists'}
          onClick={() => setTab('playlists')}
          icon={<ListMusic className="w-4 h-4" />}
          label={`Playlists (${playlists.length})`}
        />
        <TabBtn
          active={tab === 'favorites'}
          onClick={() => setTab('favorites')}
          icon={<Heart className="w-4 h-4" />}
          label={`Favorites (${favorites.length})`}
        />
        <TabBtn
          active={tab === 'recent'}
          onClick={() => setTab('recent')}
          icon={<Clock className="w-4 h-4" />}
          label="Recent"
        />
        <TabBtn
          active={tab === 'most'}
          onClick={() => setTab('most')}
          icon={<TrendingUp className="w-4 h-4" />}
          label="Most Played"
        />
        <TabBtn
          active={tab === 'artists'}
          onClick={() => setTab('artists')}
          icon={<Users className="w-4 h-4" />}
          label={`Artists (${followedArtists.length})`}
        />
        <TabBtn
          active={tab === 'albums'}
          onClick={() => setTab('albums')}
          icon={<Disc className="w-4 h-4" />}
          label={`Albums (${savedAlbums.length})`}
        />
      </div>

      {tab === 'playlists' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {playlists.length === 0 ? (
            <div className="col-span-full py-12 text-center text-sm text-[#A5B0B7] bg-[#1B2429]/50 rounded-2xl">
              No playlists yet. Click "New Playlist" to create one.
            </div>
          ) : (
            playlists.map((pl) => (
              <div
                key={pl.id}
                onClick={() => onOpenPlaylist(pl.id)}
                className="bg-[#1B2429] hover:bg-[#242E34] rounded-2xl p-3 cursor-pointer border border-white/5 transition-colors"
              >
                <div className="aspect-square rounded-xl overflow-hidden bg-[#11191D] mb-3 flex items-center justify-center">
                  {pl.coverImage || pl.songs[0]?.image ? (
                    <img
                      src={pl.coverImage || pl.songs[0]?.image}
                      alt={pl.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ListMusic className="w-10 h-10 text-[#83D5F2]/50" />
                  )}
                </div>
                <p className="text-sm font-semibold text-[#F5F7F8] truncate">
                  {pl.name}
                </p>
                <p className="text-xs text-[#A5B0B7] mt-0.5">
                  {pl.songs.length} songs
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'favorites' && (
        <SongList
          songs={favorites}
          empty="No favorite songs yet."
          onOpenMenu={onOpenMenu}
        />
      )}

      {tab === 'recent' && (
        <SongList
          songs={recentlyPlayed}
          empty="No recently played songs."
          onOpenMenu={onOpenMenu}
        />
      )}

      {tab === 'most' && (
        <SongList
          songs={mostPlayed}
          empty="Play some songs to see your most played tracks."
          onOpenMenu={onOpenMenu}
        />
      )}

      {tab === 'artists' && (
        <div className="flex flex-wrap gap-4">
          {followedArtists.length === 0 ? (
            <p className="text-sm text-[#A5B0B7]">No followed artists yet.</p>
          ) : (
            followedArtists.map((a) => (
              <ArtistCard
                key={a.id}
                artist={a}
                onClick={(art) => onOpenArtist(art.id)}
              />
            ))
          )}
        </div>
      )}

      {tab === 'albums' && (
        <div className="flex flex-wrap gap-4">
          {savedAlbums.length === 0 ? (
            <p className="text-sm text-[#A5B0B7]">No saved albums yet.</p>
          ) : (
            savedAlbums.map((a) => (
              <AlbumCard
                key={a.id}
                album={a}
                onClick={(alb) => onOpenAlbum(alb.id)}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
};

const TabBtn: React.FC<{
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}> = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold shrink-0 transition-colors ${
      active
        ? 'bg-[#83D5F2] text-[#0B1013]'
        : 'bg-[#1B2429] text-[#A5B0B7] hover:text-[#F5F7F8]'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

const SongList: React.FC<{
  songs: Song[];
  empty: string;
  onOpenMenu: (song: Song) => void;
}> = ({ songs, empty, onOpenMenu }) =>
  songs.length === 0 ? (
    <div className="py-12 text-center text-sm text-[#A5B0B7] bg-[#1B2429]/50 rounded-2xl">
      {empty}
    </div>
  ) : (
    <div className="space-y-1">
      {songs.map((s, idx) => (
        <SongRow
          key={s.id}
          song={s}
          index={idx}
          queue={songs}
          onOpenMenu={onOpenMenu}
        />
      ))}
    </div>
  );
