import React, { useState } from 'react';
import { storageService, type AppSettings } from '../services/storageService';
import { audioService } from '../services/audioService';
import { clearApiCache } from '../api/apiClient';
import type { AudioQuality } from '../types/player';
import { Trash2, Check, LogIn, LogOut, Mail } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export const Settings: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>(() =>
    storageService.getSettings()
  );
  const [message, setMessage] = useState<string | null>(null);
  const { user, error: authError, isConfigured, loginWithGoogle, logout } =
    useAuth();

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
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#83D5F2]/15 text-[#83D5F2] text-sm font-medium backdrop-blur-md">
          <Check className="w-4 h-4" />
          <span>{message}</span>
        </div>
      )}

      {/* Gmail / Google Account */}
      <section className="p-6 rounded-3xl bg-[#1B2429]/80 backdrop-blur-xl border border-white/10 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#83D5F2]">
            Google Account (Gmail)
          </h2>
          {!isConfigured && (
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300">
              Firebase Env Needed
            </span>
          )}
        </div>

        {authError && (
          <p className="text-xs text-red-400 bg-red-500/10 px-3 py-2 rounded-xl">
            {authError}
          </p>
        )}

        {user ? (
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'User'}
                  className="w-12 h-12 rounded-full object-cover border border-[#83D5F2]/40"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-[#83D5F2]/20 flex items-center justify-center text-[#83D5F2]">
                  <Mail className="w-5 h-5" />
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#F5F7F8] truncate">
                  {user.displayName || 'Melodify User'}
                </p>
                <p className="text-xs text-[#A5B0B7] truncate">{user.email}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#242E34] hover:bg-red-500/20 text-xs font-semibold text-[#F5F7F8] transition-colors shrink-0"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-[#A5B0B7]">
              Sign in with your Gmail account to sync your identity in Listen
              Together rooms.
            </p>
            <button
              onClick={loginWithGoogle}
              disabled={!isConfigured}
              className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#83D5F2] text-[#0B1013] text-sm font-semibold hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all shrink-0"
            >
              <LogIn className="w-4 h-4" /> Login with Gmail
            </button>
          </div>
        )}
      </section>

      {/* Profile */}
      <section className="p-6 rounded-3xl bg-[#1B2429]/80 backdrop-blur-xl border border-white/10 shadow-xl space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#83D5F2]">
          Display Profile
        </h2>
        <div>
          <label className="block text-xs text-[#A5B0B7] mb-1.5">
            Display Name
          </label>
          <input
            type="text"
            value={settings.displayName}
            onChange={(e) => update({ displayName: e.target.value })}
            className="w-full bg-[#11191D]/90 border border-white/10 rounded-2xl px-4 py-2.5 text-sm text-[#F5F7F8] focus:outline-none focus:border-[#83D5F2] transition-colors"
          />
        </div>
      </section>

      {/* Playback */}
      <section className="p-6 rounded-3xl bg-[#1B2429]/80 backdrop-blur-xl border border-white/10 shadow-xl space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#83D5F2]">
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
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                  settings.audioQuality === q
                    ? 'bg-[#83D5F2] text-[#0B1013] shadow-md'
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
      <section className="p-6 rounded-3xl bg-[#1B2429]/80 backdrop-blur-xl border border-white/10 shadow-xl space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#83D5F2]">
          Storage & History
        </h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => {
              storageService.clearHistory();
              notify('Playback & search history cleared');
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#242E34] hover:bg-red-500/20 text-sm text-[#F5F7F8] transition-colors"
          >
            <Trash2 className="w-4 h-4" /> Clear History
          </button>
          <button
            onClick={() => {
              clearApiCache();
              notify('API metadata cache cleared');
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#242E34] hover:bg-[#242E34]/80 text-sm text-[#F5F7F8] transition-colors"
          >
            <Trash2 className="w-4 h-4" /> Clear API Cache
          </button>
        </div>
      </section>

      {/* About */}
      <section className="p-6 rounded-3xl bg-[#1B2429]/80 backdrop-blur-xl border border-white/10 shadow-xl space-y-2 text-sm text-[#A5B0B7]">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#83D5F2]">
          About Melodify
        </h2>
        <p>Version: 1.1.0</p>
        <p>
          Music metadata & streaming powered by the JioSaavn API. Authentication
          & Listen Together rooms powered by Firebase.
        </p>
      </section>
    </div>
  );
};
