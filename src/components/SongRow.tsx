import React from 'react';
import { Play, Pause, Heart, MoreVertical } from 'lucide-react';
import type { Song } from '../types/music';
import { usePlayer } from '../hooks/usePlayer';
import { useLibrary } from '../hooks/useLibrary';
import { audioService } from '../services/audioService';
import { formatDuration } from '../utils/format';

interface SongRowProps {
  song: Song;
  index?: number;
  queue?: Song[];
  onOpenMenu?: (song: Song) => void;
}

export const SongRow: React.FC<SongRowProps> = ({
  song,
  index,
  queue,
  onOpenMenu,
}) => {
  const { currentSong, isPlaying } = usePlayer();
  const { isFavorite, toggleFavorite } = useLibrary();
  const isCurrent = currentSong?.id === song.id;
  const liked = isFavorite(song.id);

  const handlePlay = () => {
    if (isCurrent) {
      audioService.togglePlay();
    } else {
      audioService.playSong(song, queue);
    }
  };

  return (
    <div
      onClick={handlePlay}
      className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${
        isCurrent
          ? 'bg-[#83D5F2]/10 border border-[#83D5F2]/20'
          : 'hover:bg-[#1B2429] border border-transparent'
      }`}
    >
      {index !== undefined && (
        <span className="w-6 text-center text-xs font-medium text-[#A5B0B7]">
          {isCurrent && isPlaying ? (
            <span className="text-[#83D5F2] font-bold">▶</span>
          ) : (
            index + 1
          )}
        </span>
      )}

      <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-[#11191D] shrink-0">
        <img
          src={song.image}
          alt={song.name}
          loading="lazy"
          className="w-full h-full object-cover"
        />
        <div
          className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
            isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          {isCurrent && isPlaying ? (
            <Pause className="w-4 h-4 text-[#83D5F2] fill-current" />
          ) : (
            <Play className="w-4 h-4 text-[#F5F7F8] fill-current ml-0.5" />
          )}
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <p
          className={`text-sm font-semibold truncate ${
            isCurrent ? 'text-[#83D5F2]' : 'text-[#F5F7F8]'
          }`}
        >
          {song.name}
        </p>
        <p className="text-xs text-[#A5B0B7] truncate mt-0.5">
          {song.primaryArtistsText}
          {song.album?.name ? ` • ${song.album.name}` : ''}
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(song);
          }}
          className={`p-2 rounded-full transition-colors ${
            liked
              ? 'text-[#83D5F2]'
              : 'text-[#A5B0B7] opacity-70 hover:opacity-100'
          }`}
          aria-label="Like song"
        >
          <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
        </button>

        <span className="hidden sm:inline text-xs text-[#A5B0B7] w-10 text-right">
          {formatDuration(song.duration)}
        </span>

        {onOpenMenu && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenMenu(song);
            }}
            className="p-2 text-[#A5B0B7] hover:text-[#F5F7F8] rounded-full"
            aria-label="More options"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
