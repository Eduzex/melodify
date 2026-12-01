import React, { useState } from 'react';
import { storageService, type AppSettings } from '../services/storageService';
import { audioService } from '../services/audioService';
import { clearApiCache } from '../api/apiClient';
import type { AudioQuality } from '../types/player';
import { Trash2, Check } from 'lucide-react';

export const Settings: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>(() =>
    storageService.getSettings()
  );
  const [message, setMessage] = useState<string | null>(null);

  const update = (partial: Partial<AppSettings>) => {
    const next = { ...settings, ...partial };
    setSettings(next);
    storageService.saveSettings(next);
    if (partial.audioQuality) {
      audioService.setPreferredQuality(partial.audioQuality);
    }
  };

  const notify = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(null), 2000);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F7F8]">Settings</h1>

      {message && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#83D5F2]/15 text-[#83D5F2] text-sm font-medium">
          <Check className="w-4 h-4" />
          <span>{message}</span>
        </div>
      )}

      {/* Account */}
      <section className="p-5 rounded-2xl bg-[#1B2429] border border-white/5 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#83D5F2]">
          Profile
        </h2>
        <div>
          <label className="block text-xs text-[#A5B0B7] mb-1.5">
            Display Name
          </label>
          <input
            type="text"
            value={settings.displayName}
            onChange={(e) => update({ displayName: e.target.value })}
            className="w-full bg-[#11191D] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-[#F5F7F8] focus:outline-none focus:border-[#83D5F2]"
          />
        </div>
      </section>

      {/* Playback */}
      <section className="p-5 rounded-2xl bg-[#1B2429] border border-white/5 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#83D5F2]">
          Playback
        </h2>
        <div>
          <label className="block text-xs text-[#A5B0B7] mb-2">
            Streaming Audio Quality
          </label>
          <div className="flex gap-2">
            {(['320kbps', '160kbps', '96kbps'] as AudioQuality[]).map((q) => (
              <button
                key={q}
                onClick={() => update({ audioQuality: q })}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  settings.audioQuality === q
                    ? 'bg-[#83D5F2] text-[#0B1013]'
                    : 'bg-[#242E34] text-[#A5B0B7] hover:text-[#F5F7F8]'
                }`}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Library & Cache */}
      <section className="p-5 rounded-2xl bg-[#1B2429] border border-white/5 space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#83D5F2]">
          Storage & History
        </h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => {
              storageService.clearHistory();
              notify('Playback & search history cleared');
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#242E34] hover:bg-red-500/20 text-sm text-[#F5F7F8]"
          >
            <Trash2 className="w-4 h-4" /> Clear History
          </button>
          <button
            onClick={() => {
              clearApiCache();
              notify('API metadata cache cleared');
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#242E34] hover:bg-[#242E34]/80 text-sm text-[#F5F7F8]"
          >
            <Trash2 className="w-4 h-4" /> Clear API Cache
          </button>
        </div>
      </section>

      {/* About */}
      <section className="p-5 rounded-2xl bg-[#1B2429] border border-white/5 space-y-2 text-sm text-[#A5B0B7]">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#83D5F2]">
          About Melodify
        </h2>
        <p>Version: 1.0.0</p>
        <p>
          Music metadata & streaming powered by the JioSaavn API. Melodify does
          not store copyrighted audio files offline.
        </p>
      </section>
    </div>
  );
};
