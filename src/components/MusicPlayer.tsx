import React, { useState } from 'react';
import {
  ChevronDown,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Heart,
  ListMusic,
  Mic2,
  Volume2,
  VolumeX,
  Moon,
  MoreVertical,
  Loader2,
  Trash2,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { usePlayer } from '../hooks/usePlayer';
import { useLibrary } from '../hooks/useLibrary';
import { audioService } from '../services/audioService';
import { formatDuration } from '../utils/format';
import type { Song } from '../types/music';

interface MusicPlayerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenMenu: (song: Song) => void;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({
  isOpen,
  onClose,
  onOpenMenu,
}) => {
  const {
    currentSong,
    queue,
    currentIndex,
    isPlaying,
    isLoading,
    currentTime,
    duration,
    volume,
    isMuted,
    shuffle,
    repeat,
    error,
  } = usePlayer();
  const { isFavorite, toggleFavorite } = useLibrary();

  const [tab, setTab] = useState<'player' | 'queue' | 'lyrics'>('player');
  const [showSleepTimer, setShowSleepTimer] = useState(false);
  const [customMinutes, setCustomMinutes] = useState('');
  const [sleepFeedback, setSleepFeedback] = useState<string | null>(null);

  if (!isOpen || !currentSong) return null;

  const liked = isFavorite(currentSong.id);

  const handleSetSleep = (mins: number | null, afterCurrent = false) => {
    audioService.setSleepTimer(mins, afterCurrent);
    if (afterCurrent) {
      setSleepFeedback('Playback will stop after current song');
    } else if (mins) {
      setSleepFeedback(`Sleep timer set for ${mins} minutes`);
    } else {
      setSleepFeedback('Sleep timer cancelled');
    }
    setTimeout(() => {
      setSleepFeedback(null);
      setShowSleepTimer(false);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0B1013] flex flex-col overflow-hidden">
      {/* Ambient background derived from artwork */}
      <div
        className="absolute inset-0 opacity-30 blur-3xl scale-125 pointer-events-none transition-all duration-700"
        style={{
          backgroundImage: `url(${currentSong.image})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B1013]/60 via-[#0B1013]/85 to-[#0B1013] pointer-events-none" />

      {/* Top Bar */}
      <header className="relative z-10 flex items-center justify-between px-4 sm:px-8 py-4">
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-[#F5F7F8]"
          aria-label="Close player"
        >
          <ChevronDown className="w-6 h-6" />
        </button>

        <div className="flex items-center gap-1 bg-[#1B2429]/80 p-1 rounded-full border border-white/10">
          {(['player', 'lyrics', 'queue'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors ${
                tab === t
                  ? 'bg-[#83D5F2] text-[#0B1013]'
                  : 'text-[#A5B0B7] hover:text-[#F5F7F8]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowSleepTimer(true)}
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-[#A5B0B7] hover:text-[#F5F7F8]"
            aria-label="Sleep Timer"
          >
            <Moon className="w-5 h-5" />
          </button>
          <button
            onClick={() => onOpenMenu(currentSong)}
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-[#A5B0B7] hover:text-[#F5F7F8]"
            aria-label="Song options"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="relative z-10 flex-1 overflow-y-auto px-6 sm:px-10 pb-8 flex flex-col items-center justify-center">
        {tab === 'player' && (
          <div className="w-full max-w-md flex flex-col items-center">
            {/* Artwork */}
            <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-3xl overflow-hidden shadow-2xl border border-white/10 bg-[#1B2429] mb-8">
              <img
                src={currentSong.image}
                alt={currentSong.name}
                className="w-full h-full object-cover transition-all duration-500"
              />
            </div>

            {/* Title & Artist */}
            <div className="w-full flex items-center justify-between gap-4 mb-6">
              <div className="min-w-0 flex-1">
                <h2 className="text-xl sm:text-2xl font-bold text-[#F5F7F8] truncate">
                  {currentSong.name}
                </h2>
                <p className="text-sm text-[#A5B0B7] truncate mt-1">
                  {currentSong.primaryArtistsText}
                </p>
              </div>
              <button
                onClick={() => toggleFavorite(currentSong)}
                className={`p-2.5 rounded-full bg-white/5 hover:bg-white/10 transition-colors ${
                  liked ? 'text-[#83D5F2]' : 'text-[#A5B0B7]'
                }`}
              >
                <Heart className={`w-6 h-6 ${liked ? 'fill-current' : ''}`} />
              </button>
            </div>

            {error && (
              <div className="w-full mb-4 px-3 py-2 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs text-center">
                {error}
              </div>
            )}

            {/* Seek Bar */}
            <div className="w-full mb-6">
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={currentTime}
                onChange={(e) => audioService.seek(Number(e.target.value))}
                className="w-full accent-[#83D5F2] h-1.5 bg-[#242E34] rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-xs text-[#A5B0B7] mt-2">
                <span>{formatDuration(currentTime)}</span>
                <span>{formatDuration(duration)}</span>
              </div>
            </div>

            {/* Controls */}
            <div className="w-full flex items-center justify-between mb-6">
              <button
                onClick={() => audioService.toggleShuffle()}
                className={`p-2.5 rounded-full transition-colors ${
                  shuffle ? 'text-[#83D5F2]' : 'text-[#A5B0B7] hover:text-[#F5F7F8]'
                }`}
                aria-label="Shuffle"
              >
                <Shuffle className="w-5 h-5" />
              </button>

              <button
                onClick={() => audioService.previous()}
                className="p-3 text-[#F5F7F8] hover:text-[#83D5F2] transition-colors"
                aria-label="Previous"
              >
                <SkipBack className="w-7 h-7 fill-current" />
              </button>

              <button
                onClick={() => audioService.togglePlay()}
                className="w-16 h-16 rounded-full bg-[#83D5F2] text-[#0B1013] flex items-center justify-center shadow-xl hover:scale-105 transition-transform"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isLoading ? (
                  <Loader2 className="w-7 h-7 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-7 h-7 fill-current" />
                ) : (
                  <Play className="w-7 h-7 fill-current ml-1" />
                )}
              </button>

              <button
                onClick={() => audioService.next()}
                className="p-3 text-[#F5F7F8] hover:text-[#83D5F2] transition-colors"
                aria-label="Next"
              >
                <SkipForward className="w-7 h-7 fill-current" />
              </button>

              <button
                onClick={() => audioService.cycleRepeat()}
                className={`p-2.5 rounded-full transition-colors ${
                  repeat !== 'off'
                    ? 'text-[#83D5F2]'
                    : 'text-[#A5B0B7] hover:text-[#F5F7F8]'
                }`}
                aria-label="Repeat"
              >
                {repeat === 'one' ? (
                  <Repeat1 className="w-5 h-5" />
                ) : (
                  <Repeat className="w-5 h-5" />
                )}
              </button>
            </div>

            {/* Volume */}
            <div className="w-full flex items-center gap-3 px-2">
              <button
                onClick={() => audioService.toggleMute()}
                className="text-[#A5B0B7] hover:text-[#F5F7F8]"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-5 h-5" />
                ) : (
                  <Volume2 className="w-5 h-5" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={isMuted ? 0 : volume}
                onChange={(e) => audioService.setVolume(Number(e.target.value))}
                className="flex-1 accent-[#83D5F2] h-1 bg-[#242E34] rounded-lg cursor-pointer"
              />
            </div>
          </div>
        )}

        {tab === 'lyrics' && (
          <div className="w-full max-w-lg text-center py-12 px-6 bg-[#1B2429]/60 rounded-3xl border border-white/10">
            <Mic2 className="w-12 h-12 text-[#83D5F2] mx-auto mb-4 opacity-80" />
            <h3 className="text-lg font-bold text-[#F5F7F8]">
              Lyrics Unavailable
            </h3>
            <p className="text-sm text-[#A5B0B7] mt-2 leading-relaxed">
              The current JioSaavn API does not expose a lyrics endpoint for{' '}
              <span className="text-[#F5F7F8] font-medium">{currentSong.name}</span>.
              Melodify does not generate fake or placeholder lyrics.
            </p>
          </div>
        )}

        {tab === 'queue' && (
          <div className="w-full max-w-lg flex flex-col h-full max-h-[70vh]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <ListMusic className="w-5 h-5 text-[#83D5F2]" />
                <h3 className="text-base font-bold text-[#F5F7F8]">
                  Up Next ({queue.length})
                </h3>
              </div>
              {queue.length > 1 && (
                <button
                  onClick={() => audioService.clearQueue()}
                  className="text-xs font-medium text-[#A5B0B7] hover:text-red-400"
                >
                  Clear Queue
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
              {queue.map((song, idx) => {
                const active = idx === currentIndex;
                return (
                  <div
                    key={`${song.id}-${idx}`}
                    onClick={() => audioService.playQueueIndex(idx)}
                    className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#83D5F2]/15 border border-[#83D5F2]/30'
                        : 'bg-[#1B2429]/60 hover:bg-[#242E34]'
                    }`}
                  >
                    <img
                      src={song.image}
                      alt={song.name}
                      className="w-10 h-10 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-semibold truncate ${
                          active ? 'text-[#83D5F2]' : 'text-[#F5F7F8]'
                        }`}
                      >
                        {song.name}
                      </p>
                      <p className="text-xs text-[#A5B0B7] truncate">
                        {song.primaryArtistsText}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {idx > 0 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            audioService.reorderQueue(idx, idx - 1);
                          }}
                          className="p-1.5 text-[#A5B0B7] hover:text-[#F5F7F8]"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                      )}
                      {idx < queue.length - 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            audioService.reorderQueue(idx, idx + 1);
                          }}
                          className="p-1.5 text-[#A5B0B7] hover:text-[#F5F7F8]"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                      )}
                      {!active && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            audioService.removeFromQueue(idx);
                          }}
                          className="p-1.5 text-[#A5B0B7] hover:text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Sleep Timer Modal */}
      {showSleepTimer && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          onClick={() => setShowSleepTimer(false)}
        >
          <div
            className="w-full max-w-sm bg-[#1B2429] rounded-3xl border border-white/10 p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-[#F5F7F8]">Sleep Timer</h3>
            {sleepFeedback && (
              <p className="text-xs text-[#83D5F2] font-medium">{sleepFeedback}</p>
            )}
            <div className="grid grid-cols-3 gap-2">
              {[5, 10, 15, 30, 45, 60].map((m) => (
                <button
                  key={m}
                  onClick={() => handleSetSleep(m)}
                  className="py-2.5 rounded-xl bg-[#242E34] hover:bg-[#83D5F2] hover:text-[#0B1013] text-sm font-medium text-[#F5F7F8] transition-colors"
                >
                  {m} min
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                min={1}
                placeholder="Custom (min)"
                value={customMinutes}
                onChange={(e) => setCustomMinutes(e.target.value)}
                className="flex-1 bg-[#11191D] border border-white/10 rounded-xl px-3 py-2 text-sm text-[#F5F7F8] focus:outline-none focus:border-[#83D5F2]"
              />
              <button
                onClick={() => {
                  const m = parseInt(customMinutes, 10);
                  if (m > 0) handleSetSleep(m);
                }}
                className="px-4 py-2 rounded-xl bg-[#83D5F2] text-[#0B1013] text-sm font-semibold"
              >
                Set
              </button>
            </div>
            <button
              onClick={() => handleSetSleep(null, true)}
              className="w-full py-2.5 rounded-xl bg-[#242E34] text-[#F5F7F8] text-sm font-medium hover:bg-[#242E34]/80"
            >
              Stop after current song
            </button>
            <button
              onClick={() => handleSetSleep(null, false)}
              className="w-full py-2 rounded-xl text-[#A5B0B7] text-xs hover:text-[#F5F7F8]"
            >
              Turn Off Timer
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
