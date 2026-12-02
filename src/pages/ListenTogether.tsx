import React, { useEffect, useState } from 'react';
import {
  Users,
  Radio,
  Plus,
  LogIn,
  LogOut,
  Copy,
  Check,
  Crown,
  Play,
  Pause,
} from 'lucide-react';
import { roomService, type RoomState } from '../services/roomService';
import { useAuth } from '../hooks/useAuth';
import { usePlayer } from '../hooks/usePlayer';
import { audioService } from '../services/audioService';
import { storageService } from '../services/storageService';

export const ListenTogether: React.FC = () => {
  const { user, isConfigured, loginWithGoogle } = useAuth();
  const player = usePlayer();

  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [activeRoomCode, setActiveRoomCode] = useState<string | null>(null);
  const [room, setRoom] = useState<RoomState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const userId =
    user?.uid ||
    (() => {
      const key = 'melodify_guest_id';
      let id = localStorage.getItem(key);
      if (!id) {
        id = `guest_${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem(key, id);
      }
      return id;
    })();

  const displayName =
    user?.displayName || storageService.getSettings().displayName || 'Listener';

  const isHost = room?.hostId === userId;

  useEffect(() => {
    if (!activeRoomCode) {
      setRoom(null);
      return;
    }
    const unsub = roomService.subscribeRoom(activeRoomCode, (data) => {
      setRoom(data);
      if (data && data.hostId !== userId && data.currentSong) {
        const currentId = audioService.getState().currentSong?.id;
        if (currentId !== data.currentSong.id) {
          audioService.playSong(data.currentSong, [data.currentSong]);
        }
        if (data.isPlaying && !audioService.getState().isPlaying) {
          audioService.resume();
        } else if (!data.isPlaying && audioService.getState().isPlaying) {
          audioService.pause();
        }
      }
    });
    return unsub;
  }, [activeRoomCode, userId]);

  // Host pushes local playback changes to room
  useEffect(() => {
    if (!activeRoomCode || !isHost) return;
    roomService.updatePlayback(activeRoomCode, {
      currentSong: player.currentSong,
      isPlaying: player.isPlaying,
      playbackPosition: player.currentTime,
    });
  }, [activeRoomCode, isHost, player.currentSong?.id, player.isPlaying]);

  const handleCreateRoom = async () => {
    setError(null);
    setBusy(true);
    try {
      const code = await roomService.createRoom(
        userId,
        displayName,
        user?.photoURL || undefined,
        player.currentSong
      );
      setActiveRoomCode(code);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create room');
    } finally {
      setBusy(false);
    }
  };

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = roomCodeInput.trim();
    if (code.length !== 8) {
      setError('Please enter a valid 8-digit room code.');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await roomService.joinRoom(
        code,
        userId,
        displayName,
        user?.photoURL || undefined
      );
      setActiveRoomCode(code);
      setRoomCodeInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join room');
    } finally {
      setBusy(false);
    }
  };

  const handleLeave = async () => {
    if (activeRoomCode) {
      await roomService.leaveRoom(activeRoomCode, userId);
    }
    setActiveRoomCode(null);
    setRoom(null);
  };

  const copyCode = async () => {
    if (!activeRoomCode) return;
    await navigator.clipboard?.writeText(activeRoomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (!isConfigured) {
    return (
      <div className="max-w-2xl space-y-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F7F8]">
          Listen Together
        </h1>

        <div className="p-8 rounded-3xl bg-[#1B2429]/80 backdrop-blur-xl border border-white/10 shadow-xl space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#83D5F2]/15 text-[#83D5F2] flex items-center justify-center">
            <Users className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-[#F5F7F8]">
            Connect Your Firebase Project
          </h2>
          <p className="text-sm text-[#A5B0B7] leading-relaxed">
            Firebase Auth (Gmail login) and Realtime Database (Listen Together)
            are wired and ready. Add your Firebase config in a{' '}
            <code className="text-[#83D5F2]">.env</code> file:
          </p>
          <pre className="p-4 rounded-2xl bg-[#0B1013] border border-white/10 text-xs text-[#A5B0B7] overflow-x-auto">
{`VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_DATABASE_URL=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...`}
          </pre>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F7F8]">
            Listen Together
          </h1>
          <p className="text-xs text-[#A5B0B7] mt-0.5">
            Real-time synced listening with friends
          </p>
        </div>
        {!user && (
          <button
            onClick={loginWithGoogle}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#83D5F2] text-[#0B1013] text-xs font-semibold"
          >
            <LogIn className="w-3.5 h-3.5" /> Login with Gmail
          </button>
        )}
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs">
          {error}
        </div>
      )}

      {!activeRoomCode ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {/* Create Room */}
          <div className="p-6 rounded-3xl bg-[#1B2429]/80 backdrop-blur-xl border border-white/10 shadow-xl space-y-4">
            <div className="w-11 h-11 rounded-2xl bg-[#83D5F2]/15 text-[#83D5F2] flex items-center justify-center">
              <Plus className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#F5F7F8]">
                Create a Room
              </h2>
              <p className="text-xs text-[#A5B0B7] mt-1">
                Start a session and invite friends with an 8-digit code.
              </p>
            </div>
            <button
              onClick={handleCreateRoom}
              disabled={busy}
              className="w-full py-3 rounded-full bg-[#83D5F2] text-[#0B1013] text-sm font-semibold hover:brightness-110 transition-all disabled:opacity-50"
            >
              {busy ? 'Creating...' : 'Create Room'}
            </button>
          </div>

          {/* Join Room */}
          <form
            onSubmit={handleJoinRoom}
            className="p-6 rounded-3xl bg-[#1B2429]/80 backdrop-blur-xl border border-white/10 shadow-xl space-y-4"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#83D5F2]/15 text-[#83D5F2] flex items-center justify-center">
              <Radio className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#F5F7F8]">Join a Room</h2>
              <p className="text-xs text-[#A5B0B7] mt-1">
                Enter an 8-digit room code from your friend.
              </p>
            </div>
            <input
              type="text"
              maxLength={8}
              value={roomCodeInput}
              onChange={(e) => setRoomCodeInput(e.target.value.replace(/\D/g, ''))}
              placeholder="8-digit code"
              className="w-full bg-[#11191D] border border-white/10 rounded-2xl px-4 py-2.5 text-sm text-[#F5F7F8] tracking-widest text-center focus:outline-none focus:border-[#83D5F2]"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-full bg-[#242E34] hover:bg-[#83D5F2] hover:text-[#0B1013] text-[#F5F7F8] text-sm font-semibold transition-all disabled:opacity-50"
            >
              Join Room
            </button>
          </form>
        </div>
      ) : (
        <div className="p-6 rounded-3xl bg-[#1B2429]/80 backdrop-blur-xl border border-white/10 shadow-xl space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[#A5B0B7]">Room Code</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-2xl font-bold tracking-widest text-[#83D5F2]">
                  {activeRoomCode}
                </span>
                <button
                  onClick={copyCode}
                  className="p-2 rounded-full bg-[#242E34] text-[#A5B0B7] hover:text-[#F5F7F8]"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-[#83D5F2]" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
            <button
              onClick={handleLeave}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/15 text-red-300 text-xs font-semibold hover:bg-red-500/25"
            >
              <LogOut className="w-4 h-4" /> Leave
            </button>
          </div>

          {/* Now Playing in Room */}
          {room?.currentSong ? (
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#11191D]/80 border border-white/5">
              <img
                src={room.currentSong.image}
                alt={room.currentSong.name}
                className="w-12 h-12 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#F5F7F8] truncate">
                  {room.currentSong.name}
                </p>
                <p className="text-xs text-[#A5B0B7] truncate">
                  {room.currentSong.primaryArtistsText}
                </p>
              </div>
              {isHost && (
                <button
                  onClick={() => audioService.togglePlay()}
                  className="w-10 h-10 rounded-full bg-[#83D5F2] text-[#0B1013] flex items-center justify-center"
                >
                  {room.isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  )}
                </button>
              )}
            </div>
          ) : (
            <p className="text-xs text-[#A5B0B7]">
              {isHost
                ? 'Play any song to sync it with the room!'
                : 'Waiting for host to play a song...'}
            </p>
          )}

          {/* Participants */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A5B0B7]">
              Participants ({Object.keys(room?.participants || {}).length})
            </p>
            <div className="flex flex-wrap gap-2">
              {Object.values(room?.participants || {}).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#242E34] text-xs text-[#F5F7F8]"
                >
                  {p.id === room?.hostId && (
                    <Crown className="w-3.5 h-3.5 text-[#83D5F2]" />
                  )}
                  <span>{p.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
