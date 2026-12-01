import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { BottomNavigation } from './components/BottomNavigation';
import { MiniPlayer } from './components/MiniPlayer';
import { MusicPlayer } from './components/MusicPlayer';
import { SongOptionsMenu } from './components/SongOptionsMenu';
import { Home } from './pages/Home';
import { Search } from './pages/Search';
import { Library } from './pages/Library';
import { Moods } from './pages/Moods';
import { Downloads } from './pages/Downloads';
import { ListenTogether } from './pages/ListenTogether';
import { Settings } from './pages/Settings';
import { AlbumDetails } from './pages/AlbumDetails';
import { ArtistDetails } from './pages/ArtistDetails';
import { PlaylistDetails } from './pages/PlaylistDetails';
import type { Song } from './types/music';

type ViewState =
  | { type: 'tab'; tab: string }
  | { type: 'album'; id: string }
  | { type: 'artist'; id: string }
  | { type: 'playlist'; id: string };

export function App() {
  const [history, setHistory] = useState<ViewState[]>([
    { type: 'tab', tab: 'home' },
  ]);
  const [fullPlayerOpen, setFullPlayerOpen] = useState(false);
  const [menuSong, setMenuSong] = useState<Song | null>(null);

  const current = history[history.length - 1];
  const activeTab = current.type === 'tab' ? current.tab : '';

  const navigateTab = (tab: string) => {
    setHistory([{ type: 'tab', tab }]);
  };

  const openAlbum = (id: string) => {
    setHistory((prev) => [...prev, { type: 'album', id }]);
  };

  const openArtist = (id: string) => {
    setHistory((prev) => [...prev, { type: 'artist', id }]);
  };

  const openPlaylist = (id: string) => {
    setHistory((prev) => [...prev, { type: 'playlist', id }]);
  };

  const goBack = () => {
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  };

  return (
    <div className="min-h-screen bg-[#0B1013] text-[#F5F7F8] flex">
      <Sidebar activeRoute={activeTab} onNavigate={navigateTab} />

      <main className="flex-1 min-w-0 px-4 sm:px-8 py-6 pb-36 md:pb-28 max-w-7xl mx-auto">
        {current.type === 'tab' && current.tab === 'home' && (
          <Home
            onOpenAlbum={openAlbum}
            onOpenArtist={openArtist}
            onOpenPlaylist={openPlaylist}
            onNavigateMoods={() => navigateTab('moods')}
            onOpenMenu={setMenuSong}
          />
        )}
        {current.type === 'tab' && current.tab === 'search' && (
          <Search
            onOpenAlbum={openAlbum}
            onOpenArtist={openArtist}
            onOpenPlaylist={openPlaylist}
            onOpenMenu={setMenuSong}
          />
        )}
        {current.type === 'tab' && current.tab === 'library' && (
          <Library
            onOpenAlbum={openAlbum}
            onOpenArtist={openArtist}
            onOpenPlaylist={openPlaylist}
            onOpenMenu={setMenuSong}
          />
        )}
        {current.type === 'tab' && current.tab === 'moods' && (
          <Moods onOpenMenu={setMenuSong} />
        )}
        {current.type === 'tab' && current.tab === 'downloads' && <Downloads />}
        {current.type === 'tab' && current.tab === 'listen-together' && (
          <ListenTogether />
        )}
        {current.type === 'tab' && current.tab === 'settings' && <Settings />}

        {current.type === 'album' && (
          <AlbumDetails
            albumId={current.id}
            onBack={goBack}
            onOpenMenu={setMenuSong}
          />
        )}
        {current.type === 'artist' && (
          <ArtistDetails
            artistId={current.id}
            onBack={goBack}
            onOpenAlbum={openAlbum}
            onOpenMenu={setMenuSong}
          />
        )}
        {current.type === 'playlist' && (
          <PlaylistDetails
            playlistId={current.id}
            onBack={goBack}
            onOpenMenu={setMenuSong}
          />
        )}
      </main>

      <MiniPlayer onOpenFullPlayer={() => setFullPlayerOpen(true)} />
      <BottomNavigation activeRoute={activeTab} onNavigate={navigateTab} />

      <MusicPlayer
        isOpen={fullPlayerOpen}
        onClose={() => setFullPlayerOpen(false)}
        onOpenMenu={setMenuSong}
      />

      <SongOptionsMenu
        song={menuSong}
        onClose={() => setMenuSong(null)}
        onOpenArtist={openArtist}
        onOpenAlbum={openAlbum}
      />
    </div>
  );
}

export default App;
