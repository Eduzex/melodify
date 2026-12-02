import React, { useState } from 'react';
import {
  Heart,
  ListPlus,
  Play,
  Plus,
  User,
  Disc,
  Radio,
  Share2,
  Info,
  Download,
  X,
} from 'lucide-react';
import { downloadSongFile } from '../pages/Downloads';
import type { Song } from '../types/music';
import { useLibrary } from '../hooks/useLibrary';
import { audioService } from '../services/audioService';
import { getSongSuggestions } from '../api/jiosaavn';
import { formatDuration } from '../utils/format';

interface SongOptionsMenuProps {
  song: Song | null;
  onClose: () => void;
  onOpenArtist: (artistId: string) => void;
  onOpenAlbum: (albumId: string) => void;
}

export const SongOptionsMenu: React.FC<SongOptionsMenuProps> = ({
  song,
  onClose,
  onOpenArtist,
  onOpenAlbum,
}) => {
  const { isFavorite, toggleFavorite, playlists, addSongToPlaylist, createPlaylist } =
    useLibrary();
  const [showPlaylists, setShowPlaylists] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!song) return null;

  const liked = isFavorite(song.id);

  const handleStartRadio = async () => {
    try {
      const suggestions = await getSongSuggestions(song.id, 15);
      await audioService.playSong(song, [song, ...suggestions]);
      onClose();
    } catch {
      setFeedback('Could not load radio suggestions.');
    }
  };

  const handleShare = async () => {
    const shareText = `${song.name} — ${song.primaryArtistsText}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: song.name, text: shareText, url: song.url });
      } catch {
        // cancelled
      }
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(song.url || shareText);
      setFeedback('Copied to clipboard');
      setTimeout(() => setFeedback(null), 1500);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-[#1B2429] rounded-t-3xl sm:rounded-3xl border border-white/10 p-5 max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-white/10">
          <img
            src={song.image}
            alt={song.name}
            className="w-12 h-12 rounded-xl object-cover bg-[#11191D]"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#F5F7F8] truncate">
              {song.name}
            </p>
            <p className="text-xs text-[#A5B0B7] truncate">
              {song.primaryArtistsText}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-[#A5B0B7] hover:text-[#F5F7F8] hover:bg-[#242E34]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {feedback && (
          <div className="mt-3 px-3 py-2 rounded-xl bg-[#83D5F2]/15 text-[#83D5F2] text-xs font-medium text-center">
            {feedback}
          </div>
        )}

        {showInfo ? (
          <div className="py-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#A5B0B7]">Title</span>
              <span className="text-[#F5F7F8] font-medium text-right">{song.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#A5B0B7]">Artists</span>
              <span className="text-[#F5F7F8] text-right">{song.primaryArtistsText}</span>
            </div>
            {song.album?.name && (
              <div className="flex justify-between">
                <span className="text-[#A5B0B7]">Album</span>
                <span className="text-[#F5F7F8] text-right">{song.album.name}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#A5B0B7]">Duration</span>
              <span className="text-[#F5F7F8]">{formatDuration(song.duration)}</span>
            </div>
            {song.year && (
              <div className="flex justify-between">
                <span className="text-[#A5B0B7]">Year</span>
                <span className="text-[#F5F7F8]">{song.year}</span>
              </div>
            )}
            {song.language && (
              <div className="flex justify-between">
                <span className="text-[#A5B0B7]">Language</span>
                <span className="text-[#F5F7F8] capitalize">{song.language}</span>
              </div>
            )}
            {song.label && (
              <div className="flex justify-between">
                <span className="text-[#A5B0B7]">Label</span>
                <span className="text-[#F5F7F8] text-right">{song.label}</span>
              </div>
            )}
            <button
              onClick={() => setShowInfo(false)}
              className="w-full mt-4 py-2.5 rounded-xl bg-[#242E34] text-[#F5F7F8] text-sm font-medium"
            >
              Back
            </button>
          </div>
        ) : showPlaylists ? (
          <div className="py-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A5B0B7]">
              Add to Playlist
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                placeholder="New playlist name..."
                className="flex-1 bg-[#11191D] border border-white/10 rounded-xl px-3 py-2 text-sm text-[#F5F7F8] focus:outline-none focus:border-[#83D5F2]"
              />
              <button
                onClick={() => {
                  if (!newPlaylistName.trim()) return;
                  const pl = createPlaylist(newPlaylistName);
                  addSongToPlaylist(pl.id, song);
                  setNewPlaylistName('');
                  setFeedback(`Added to "${pl.name}"`);
                  setShowPlaylists(false);
                }}
                className="px-4 py-2 rounded-xl bg-[#83D5F2] text-[#0B1013] text-sm font-semibold"
              >
                Create
              </button>
            </div>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {playlists.map((pl) => (
                <button
                  key={pl.id}
                  onClick={() => {
                    addSongToPlaylist(pl.id, song);
                    setFeedback(`Added to "${pl.name}"`);
                    setShowPlaylists(false);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#242E34]/60 hover:bg-[#242E34] text-left"
                >
                  <span className="text-sm font-medium text-[#F5F7F8]">
                    {pl.name}
                  </span>
                  <span className="text-xs text-[#A5B0B7]">
                    {pl.songs.length} songs
                  </span>
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowPlaylists(false)}
              className="w-full py-2.5 rounded-xl bg-[#242E34] text-[#F5F7F8] text-sm font-medium"
            >
              Back
            </button>
          </div>
        ) : (
          <div className="py-2 space-y-1">
            <MenuBtn
              icon={<Heart className={`w-5 h-5 ${liked ? 'fill-current text-[#83D5F2]' : ''}`} />}
              label={liked ? 'Remove from Favorites' : 'Add to Favorites'}
              onClick={() => {
                toggleFavorite(song);
                onClose();
              }}
            />
            <MenuBtn
              icon={<ListPlus className="w-5 h-5" />}
              label="Add to Playlist"
              onClick={() => setShowPlaylists(true)}
            />
            <MenuBtn
              icon={<Play className="w-5 h-5" />}
              label="Play Next"
              onClick={() => {
                audioService.playNext(song);
                onClose();
              }}
            />
            <MenuBtn
              icon={<Plus className="w-5 h-5" />}
              label="Add to Queue"
              onClick={() => {
                audioService.addToQueue(song);
                onClose();
              }}
            />
            {song.artists[0]?.id && (
              <MenuBtn
                icon={<User className="w-5 h-5" />}
                label={`Open Artist (${song.artists[0].name})`}
                onClick={() => {
                  onOpenArtist(song.artists[0].id);
                  onClose();
                }}
              />
            )}
            {song.album?.id && (
              <MenuBtn
                icon={<Disc className="w-5 h-5" />}
                label={`Open Album (${song.album.name})`}
                onClick={() => {
                  onOpenAlbum(song.album.id);
                  onClose();
                }}
              />
            )}
            <MenuBtn
              icon={<Radio className="w-5 h-5" />}
              label="Start Song Radio"
              onClick={handleStartRadio}
            />
            <MenuBtn
              icon={<Download className="w-5 h-5" />}
              label="Download Song"
              onClick={() => {
                downloadSongFile(song);
                setFeedback('Download started');
                setTimeout(() => onClose(), 800);
              }}
            />
            <MenuBtn
              icon={<Share2 className="w-5 h-5" />}
              label="Share"
              onClick={handleShare}
            />
            <MenuBtn
              icon={<Info className="w-5 h-5" />}
              label="Song Information"
              onClick={() => setShowInfo(true)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

const MenuBtn: React.FC<{
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}> = ({ icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="w-full flex items-center gap-3.5 px-3 py-3 rounded-xl text-sm font-medium text-[#F5F7F8] hover:bg-[#242E34] transition-colors text-left"
  >
    <span className="text-[#A5B0B7]">{icon}</span>
    <span className="truncate">{label}</span>
  </button>
);
