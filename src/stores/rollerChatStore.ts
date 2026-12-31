import { create } from "zustand";
import type { RollMessage } from "../components/app-drawer/panels/chat/types";
import { useChatMessagesStore } from "../store/chatMessagesStore";

type ShareRoll = (message: RollMessage) => void;

const JOINED_ROOM_KEY = "fultimator_joined_room";
const JOINED_AT_KEY = "fultimator_joined_room_at";
const ROOM_HISTORY_KEY = "fultimator_room_history";
const CLOCK_TOLERANCE_MS = 60_000;
export const ROOM_HISTORY_LIMIT = 5;

function readJoinedRoom(): string | null {
  try {
    return localStorage.getItem(JOINED_ROOM_KEY);
  } catch {
    return null;
  }
}

function readJoinedAt(): number | null {
  if (!readJoinedRoom()) return null;
  try {
    const stored = Number(localStorage.getItem(JOINED_AT_KEY));
    if (stored) return stored;
    const now = Date.now();
    localStorage.setItem(JOINED_AT_KEY, String(now));
    return now;
  } catch {
    return null;
  }
}

const addToHistory = (history: string[], room: string | null) =>
  room
    ? [room, ...history.filter((r) => r !== room)].slice(
        0,
        ROOM_HISTORY_LIMIT + 1,
      )
    : history;

function readRoomHistory(): string[] {
  try {
    const stored = JSON.parse(localStorage.getItem(ROOM_HISTORY_KEY) ?? "[]");
    return addToHistory(Array.isArray(stored) ? stored : [], readJoinedRoom());
  } catch {
    return [];
  }
}

interface RollerChatState {
  joinedRoom: string | null;
  joinedAt: number | null;
  roomHistory: string[];
  setJoinedRoom: (room: string | null) => void;
  scope: string | null;
  share: ShareRoll | null;
  messages: RollMessage[];
  join: (scope: string, share: ShareRoll) => void;
  setMessages: (messages: RollMessage[]) => void;
  leave: () => void;
}

export const rollerChannelId = (scope: string) => `roller:${scope}`;

export const useRollerChatStore = create<RollerChatState>((set, get) => ({
  joinedRoom: readJoinedRoom(),
  joinedAt: readJoinedAt(),
  roomHistory: readRoomHistory(),
  setJoinedRoom: (room) => {
    const roomHistory = addToHistory(get().roomHistory, room);
    const joinedAt =
      room === get().joinedRoom ? get().joinedAt : room ? Date.now() : null;
    try {
      localStorage.setItem(ROOM_HISTORY_KEY, JSON.stringify(roomHistory));
      if (room) localStorage.setItem(JOINED_ROOM_KEY, room);
      else localStorage.removeItem(JOINED_ROOM_KEY);
      if (joinedAt) localStorage.setItem(JOINED_AT_KEY, String(joinedAt));
      else localStorage.removeItem(JOINED_AT_KEY);
    } catch {
      // localStorage not available
    }
    set({ joinedRoom: room, joinedAt, roomHistory });
  },
  scope: null,
  share: null,
  messages: [],

  join: (scope, share) => set({ scope, share }),

  setMessages: (messages) => {
    set({ messages });
    const { scope, joinedRoom, joinedAt } = get();
    if (!scope || scope !== joinedRoom || !joinedAt) return;
    useChatMessagesStore.getState().addRoomMessages(
      scope,
      messages.filter((m) => m.createdAt >= joinedAt - CLOCK_TOLERANCE_MS),
    );
  },

  leave: () => set({ scope: null, share: null, messages: [] }),
}));
