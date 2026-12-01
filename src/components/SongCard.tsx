import React from 'react';
import { Play, Pause, MoreVertical } from 'lucide-react';
import type { Song } from '../types/music';
import { usePlayer } from '../hooks/usePlayer';
import { audioService } from '../services/audioService';

interface SongCardProps {
  song: Song;
  queue?: Song[];
  onOpenMenu?: (song: Song) => void;
}

export const SongCard: React.FC<SongCardProps> = ({ song, queue, onOpenMenu }) => {
  const { currentSong, isPlaying } = usePlayer();
  const isCurrent = currentSong?.id === song.id;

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
      className="group relative w-40 sm:w-44 shrink-0 bg-[#1B2429] hover:bg-[#242E34] rounded-2xl p-3 transition-all cursor-pointer border border-white/5"
    >
      <div className="relative aspect-square rounded-xl overflow-hidden bg-[#11191D] mb-3">
        <img
          src={song.image}
          alt={song.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div
          className={`absolute inset-0 bg-black/35 flex items-center justify-center transition-opacity ${
            isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          <div className="w-11 h-11 rounded-full bg-[#83D5F2] text-[#0B1013] flex items-center justify-center shadow-lg">
            {isCurrent && isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </div>
        </div>
      </div>

      <div className="flex items-start justify-between gap-1">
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
          </p>
        </div>
        {onOpenMenu && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenMenu(song);
            }}
            className="p-1 text-[#A5B0B7] hover:text-[#F5F7F8] rounded-lg"
            aria-label="Song options"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
