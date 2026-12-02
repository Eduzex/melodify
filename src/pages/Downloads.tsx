import React, { useState } from 'react';
import { Download, Trash2, Play, ExternalLink } from 'lucide-react';
import type { Song } from '../types/music';
import { audioService } from '../services/audioService';

const DOWNLOADS_KEY = 'melodify_downloaded_songs';

export function getDownloadedSongs(): Song[] {
  try {
    const raw = localStorage.getItem(DOWNLOADS_KEY);
    return raw ? (JSON.parse(raw) as Song[]) : [];
  } catch {
    return [];
  }
}

export async function downloadSongFile(song: Song): Promise<boolean> {
  const existing = getDownloadedSongs();
  if (!existing.some((s) => s.id === song.id)) {
    localStorage.setItem(DOWNLOADS_KEY, JSON.stringify([song, ...existing]));
    window.dispatchEvent(new Event('melodify_downloads_updated'));
  }
  if (!song.streamUrl) return false;
  try {
    const res = await fetch(song.streamUrl);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${song.name.replace(/[^\w\s-]/g, '')}.mp4`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    return true;
  } catch {
    // Fallback: open stream URL if CORS prevents blob fetch
    window.open(song.streamUrl, '_blank', 'noopener');
    return false;
  }
}

export const Downloads: React.FC = () => {
  const [songs, setSongs] = useState<Song[]>(() => getDownloadedSongs());

  const removeDownload = (id: string) => {
    const next = songs.filter((s) => s.id !== id);
    localStorage.setItem(DOWNLOADS_KEY, JSON.stringify(next));
    setSongs(next);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F7F8]">
            Downloads
          </h1>
          <p className="text-xs text-[#A5B0B7] mt-0.5">
            Songs saved or downloaded from Melodify
          </p>
        </div>
      </div>

      {songs.length === 0 ? (
        <div className="p-8 rounded-3xl bg-[#1B2429]/80 backdrop-blur-xl border border-white/10 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#83D5F2]/15 text-[#83D5F2] flex items-center justify-center mx-auto">
            <Download className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-[#F5F7F8]">No Downloads Yet</h2>
          <p className="text-sm text-[#A5B0B7] leading-relaxed">
            Tap the three-dot menu (⋮) on any song and choose{' '}
            <span className="text-[#83D5F2] font-medium">Download Song</span> to
            save it to your device.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {songs.map((song) => (
            <div
              key={song.id}
              className="flex items-center gap-3 p-3 rounded-2xl bg-[#1B2429]/80 backdrop-blur-xl border border-white/5 hover:border-[#83D5F2]/30 transition-all"
            >
              <img
                src={song.image}
                alt={song.name}
                className="w-12 h-12 rounded-xl object-cover shrink-0"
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
                onClick={() => audioService.playSong(song, songs)}
                className="p-2.5 rounded-full bg-[#83D5F2] text-[#0B1013] hover:brightness-110"
                aria-label="Play"
              >
                <Play className="w-4 h-4 fill-current" />
              </button>
              <button
                onClick={() => downloadSongFile(song)}
                className="p-2 rounded-full bg-[#242E34] text-[#F5F7F8] hover:text-[#83D5F2]"
                aria-label="Download again"
              >
                <ExternalLink className="w-4 h-4" />
              </button>
              <button
                onClick={() => removeDownload(song.id)}
                className="p-2 rounded-full text-[#A5B0B7] hover:text-red-400"
                aria-label="Remove"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
