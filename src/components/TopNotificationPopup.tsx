import React, { useEffect, useRef, useState } from 'react';
import { Bell, Pause, Play, SkipForward, X } from 'lucide-react';
import { usePlayer } from '../hooks/usePlayer';
import { audioService } from '../services/audioService';

export const TopNotificationPopup: React.FC<{ onOpenPlayer: () => void }> = ({
  onOpenPlayer,
}) => {
  const { currentSong, isPlaying } = usePlayer();
  const [visible, setVisible] = useState(false);
  const lastSongId = useRef<string | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!currentSong) return;

    if (currentSong.id !== lastSongId.current && isPlaying) {
      lastSongId.current = currentSong.id;
      setVisible(true);

      if (hideTimer.current) clearTimeout(hideTimer.current);
      hideTimer.current = setTimeout(() => {
        setVisible(false);
      }, 4500);

      // Fire native browser/OS notification if permitted
      if ('Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification(`Now Playing: ${currentSong.name}`, {
            body: currentSong.primaryArtistsText,
            icon: currentSong.image,
            silent: true,
          });
        } catch {
          // Ignore on environments where Notification constructor is restricted
        }
      }
    }
  }, [currentSong, isPlaying]);

  useEffect(() => {
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, []);

  if (!visible || !currentSong) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md animate-bounce-once">
      <div
        onClick={onOpenPlayer}
        className="flex items-center gap-3 p-3 rounded-3xl bg-[#11191D]/90 backdrop-blur-2xl border border-[#83D5F2]/30 shadow-2xl cursor-pointer transition-all hover:border-[#83D5F2]"
      >
        <div className="relative shrink-0">
          <img
            src={currentSong.image}
            alt={currentSong.name}
            className="w-11 h-11 rounded-2xl object-cover"
          />
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#83D5F2] text-[#0B1013] flex items-center justify-center">
            <Bell className="w-2.5 h-2.5" />
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#83D5F2]">
            Now Playing
          </p>
          <p className="text-sm font-bold text-[#F5F7F8] truncate">
            {currentSong.name}
          </p>
          <p className="text-xs text-[#A5B0B7] truncate">
            {currentSong.primaryArtistsText}
          </p>
        </div>

        <div
          className="flex items-center gap-1 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => audioService.togglePlay()}
            className="p-2 rounded-full bg-[#83D5F2]/15 text-[#83D5F2] hover:bg-[#83D5F2] hover:text-[#0B1013] transition-colors"
            aria-label="Play or Pause"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current" />
            )}
          </button>
          <button
            onClick={() => audioService.next()}
            className="p-2 rounded-full bg-white/5 text-[#F5F7F8] hover:bg-white/10"
            aria-label="Next song"
          >
            <SkipForward className="w-4 h-4" />
          </button>
          <button
            onClick={() => setVisible(false)}
            className="p-1.5 rounded-full text-[#A5B0B7] hover:text-[#F5F7F8]"
            aria-label="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
