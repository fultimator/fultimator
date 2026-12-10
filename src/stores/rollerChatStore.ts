import { create } from "zustand";
import type { RollMessage } from "../components/app-drawer/panels/chat/types";

type ShareRoll = (message: RollMessage) => void;

const JOINED_ROOM_KEY = "fultimator_joined_room";
const ROOM_HISTORY_KEY = "fultimator_room_history";
export const ROOM_HISTORY_LIMIT = 5;

function readJoinedRoom(): string | null {
  try {
    return localStorage.getItem(JOINED_ROOM_KEY);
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
  roomHistory: string[];
  setJoinedRoom: (room: string | null) => void;
  scope: string | null;
  share: ShareRoll | null;
  messages: RollMessage[];
  hiddenIds: string[];
  join: (scope: string, share: ShareRoll) => void;
  setMessages: (messages: RollMessage[]) => void;
  hideMessage: (id: string) => void;
  leave: () => void;
}

export const rollerChannelId = (scope: string) => `roller:${scope}`;

export const useRollerChatStore = create<RollerChatState>((set, get) => ({
  joinedRoom: readJoinedRoom(),
  roomHistory: readRoomHistory(),
  setJoinedRoom: (room) => {
    const roomHistory = addToHistory(get().roomHistory, room);
    try {
      localStorage.setItem(ROOM_HISTORY_KEY, JSON.stringify(roomHistory));
      if (room) localStorage.setItem(JOINED_ROOM_KEY, room);
      else localStorage.removeItem(JOINED_ROOM_KEY);
    } catch {
      // localStorage not available
    }
    set({ joinedRoom: room, roomHistory });
  },
  scope: null,
  share: null,
  messages: [],
  hiddenIds: [],

  join: (scope, share) => set({ scope, share }),

  setMessages: (messages) => set({ messages }),

  hideMessage: (id) =>
    set((state) => ({ hiddenIds: [...state.hiddenIds, id] })),

  leave: () => set({ scope: null, share: null, messages: [], hiddenIds: [] }),
}));
