import { create } from "zustand";
import type { RollMessage } from "../components/app-drawer/panels/chat/types";

type ShareRoll = (message: RollMessage) => void;

interface RollerChatState {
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
