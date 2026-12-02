import {
  ref,
  set,
  get,
  update,
  onValue,
  remove,
  onDisconnect,
} from 'firebase/database';
import { db, isFirebaseConfigured } from './firebase';
import type { Song } from '../types/music';

export interface RoomParticipant {
  id: string;
  name: string;
  photoURL?: string;
  joinedAt: number;
}

export interface RoomState {
  roomCode: string;
  hostId: string;
  participants: Record<string, RoomParticipant>;
  currentSong: Song | null;
  isPlaying: boolean;
  playbackPosition: number;
  lastUpdatedAt: number;
}

function generateRoomCode(): string {
  return Math.floor(10000000 + Math.random() * 90000000).toString();
}

export const roomService = {
  isAvailable: () => isFirebaseConfigured && db !== null,

  async createRoom(
    userId: string,
    userName: string,
    photoURL?: string,
    initialSong: Song | null = null
  ): Promise<string> {
    if (!db) throw new Error('Firebase Realtime Database is not configured.');
    const roomCode = generateRoomCode();
    const roomRef = ref(db, `rooms/${roomCode}`);

    const roomData: RoomState = {
      roomCode,
      hostId: userId,
      participants: {
        [userId]: {
          id: userId,
          name: userName || 'Host',
          photoURL,
          joinedAt: Date.now(),
        },
      },
      currentSong: initialSong,
      isPlaying: false,
      playbackPosition: 0,
      lastUpdatedAt: Date.now(),
    };

    await set(roomRef, roomData);
    const participantRef = ref(db, `rooms/${roomCode}/participants/${userId}`);
    onDisconnect(participantRef).remove();
    return roomCode;
  },

  async joinRoom(
    roomCode: string,
    userId: string,
    userName: string,
    photoURL?: string
  ): Promise<RoomState> {
    if (!db) throw new Error('Firebase Realtime Database is not configured.');
    const roomRef = ref(db, `rooms/${roomCode}`);
    const snapshot = await get(roomRef);
    if (!snapshot.exists()) {
      throw new Error(`Room ${roomCode} not found.`);
    }

    const participantRef = ref(db, `rooms/${roomCode}/participants/${userId}`);
    await set(participantRef, {
      id: userId,
      name: userName || 'Guest',
      photoURL,
      joinedAt: Date.now(),
    });
    onDisconnect(participantRef).remove();

    return snapshot.val() as RoomState;
  },

  async leaveRoom(roomCode: string, userId: string): Promise<void> {
    if (!db) return;
    const participantRef = ref(db, `rooms/${roomCode}/participants/${userId}`);
    await remove(participantRef);
  },

  async updatePlayback(
    roomCode: string,
    payload: {
      currentSong?: Song | null;
      isPlaying?: boolean;
      playbackPosition?: number;
    }
  ): Promise<void> {
    if (!db) return;
    const roomRef = ref(db, `rooms/${roomCode}`);
    await update(roomRef, {
      ...payload,
      lastUpdatedAt: Date.now(),
    });
  },

  subscribeRoom(
    roomCode: string,
    callback: (room: RoomState | null) => void
  ): () => void {
    if (!db) {
      callback(null);
      return () => {};
    }
    const roomRef = ref(db, `rooms/${roomCode}`);
    return onValue(roomRef, (snapshot) => {
      callback(snapshot.exists() ? (snapshot.val() as RoomState) : null);
    });
  },
};
