import React, { useEffect, useState } from 'react';
import { searchSongs } from '../api/jiosaavn';
import type { Song } from '../types/music';
import { SongRow } from '../components/SongRow';
import { Loader2, Sparkles } from 'lucide-react';

const MOODS = [
  { label: 'Chill', query: 'chill lofi hindi' },
  { label: 'Energize', query: 'workout bollywood' },
  { label: 'Gaming', query: 'electronic gaming' },
  { label: 'Sad', query: 'sad hindi songs' },
  { label: 'Commute', query: 'road trip hindi' },
  { label: 'Feel Good', query: 'feel good hindi' },
  { label: 'Party', query: 'bollywood party' },
  { label: 'Sleep', query: 'sleep calm instrumental' },
  { label: 'Romance', query: 'romantic hindi' },
  { label: 'Focus', query: 'focus instrumental' },
  { label: 'Workout', query: 'gym motivation' },
];

export const Moods: React.FC<{ onOpenMenu: (song: Song) => void }> = ({
  onOpenMenu,
}) => {
  const [selected, setSelected] = useState(MOODS[0]);
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const res = await searchSongs(selected.query, 0, 20);
        if (!cancelled) setSongs(res.results);
      } catch {
        if (!cancelled) setSongs([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [selected]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2.5">
        <Sparkles className="w-6 h-6 text-[#83D5F2]" />
        <div>
          <h1 className="text-2xl font-bold text-[#F5F7F8]">Moods & Moments</h1>
          <p className="text-xs text-[#A5B0B7]">
            Curated discovery powered by JioSaavn search
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {MOODS.map((m) => (
          <button
            key={m.label}
            onClick={() => setSelected(m)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              selected.label === m.label
                ? 'bg-[#83D5F2] text-[#0B1013]'
                : 'bg-[#1B2429] text-[#A5B0B7] hover:text-[#F5F7F8] border border-white/5'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 text-[#83D5F2] animate-spin" />
        </div>
      ) : (
        <div className="space-y-1">
          {songs.map((song, idx) => (
            <SongRow
              key={song.id}
              song={song}
              index={idx}
              queue={songs}
              onOpenMenu={onOpenMenu}
            />
          ))}
        </div>
      )}
    </div>
  );
};
