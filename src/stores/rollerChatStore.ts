import { create } from "zustand";
import type { RollMessage } from "../components/app-drawer/panels/chat/types";

type ShareRoll = (message: RollMessage) => void;

const JOINED_ROOM_KEY = "fultimator_joined_room";

function readJoinedRoom(): string | null {
  try {
    return localStorage.getItem(JOINED_ROOM_KEY);
  } catch {
    return null;
  }
}

interface RollerChatState {
  joinedRoom: string | null;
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

export const useRollerChatStore = create<RollerChatState>((set) => ({
  joinedRoom: readJoinedRoom(),
  setJoinedRoom: (room) => {
    try {
      if (room) localStorage.setItem(JOINED_ROOM_KEY, room);
      else localStorage.removeItem(JOINED_ROOM_KEY);
    } catch {
      // localStorage not available
    }
    set({ joinedRoom: room });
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
