import React from 'react';
import { Play, Pause, Heart, Loader2 } from 'lucide-react';
import { usePlayer } from '../hooks/usePlayer';
import { useLibrary } from '../hooks/useLibrary';
import { audioService } from '../services/audioService';

interface MiniPlayerProps {
  onOpenFullPlayer: () => void;
}

export const MiniPlayer: React.FC<MiniPlayerProps> = ({ onOpenFullPlayer }) => {
  const { currentSong, isPlaying, isLoading, currentTime, duration } = usePlayer();
  const { isFavorite, toggleFavorite } = useLibrary();

  if (!currentSong) return null;

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const liked = isFavorite(currentSong.id);

  return (
    <div
      onClick={onOpenFullPlayer}
      className="fixed bottom-16 md:bottom-4 left-2 right-2 md:left-64 md:right-4 z-30 bg-[#1B2429]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden cursor-pointer transition-all hover:border-[#83D5F2]/30"
    >
      {/* Progress bar */}
      <div className="h-0.5 w-full bg-[#242E34]">
        <div
          className="h-full bg-[#83D5F2] transition-all duration-200"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex items-center justify-between gap-3 px-3 py-2.5">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <img
            src={currentSong.image}
            alt={currentSong.name}
            className="w-11 h-11 rounded-xl object-cover bg-[#11191D] shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#F5F7F8] truncate">
              {currentSong.name}
            </p>
            <p className="text-xs text-[#A5B0B7] truncate">
              {currentSong.primaryArtistsText}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(currentSong);
            }}
            className={`p-2 rounded-full transition-colors ${
              liked ? 'text-[#83D5F2]' : 'text-[#A5B0B7] hover:text-[#F5F7F8]'
            }`}
            aria-label="Favorite"
          >
            <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              audioService.togglePlay();
            }}
            className="w-10 h-10 rounded-full bg-[#83D5F2] text-[#0B1013] flex items-center justify-center hover:brightness-110 transition-all"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
