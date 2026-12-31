import { create } from "zustand";
import { persist, type PersistStorage } from "zustand/middleware";
import { openDB, type IDBPDatabase } from "idb";
import { isValidChatMessage } from "../components/app-drawer/panels/chat/domain/validation";
import { LOCAL_CHAT_KEY } from "../components/app-drawer/panels/chat/constants";
import type { ChatMessage } from "../components/app-drawer/panels/chat/types";
import { useCombatEncounterStore } from "../stores/combatEncounterStore";

interface ChatMessagesStore {
  messages: ChatMessage[];
  removedIds: string[];
  isHydrated: boolean;
  addMessage: (message: ChatMessage) => void;
  addRoomMessages: (room: string, messages: ChatMessage[]) => void;
  deleteMessage: (id: string) => void;
  clearAll: () => void;
  setMessages: (messages: ChatMessage[]) => void;
}

function hydrateTargetsSnapshot(message: ChatMessage): ChatMessage {
  if (message.kind !== "accuracy" && message.kind !== "magic") return message;

  const existing = message.check.targetsSnapshot;
  if (Array.isArray(existing) && existing.length > 0) return message;

  const latestTargets = useCombatEncounterStore.getState().targets;
  if (latestTargets.length === 0) return message;

  if (message.kind === "accuracy") {
    return {
      ...message,
      check: {
        ...message.check,
        targetsSnapshot: [...latestTargets],
      },
    };
  }

  return {
    ...message,
    check: {
      ...message.check,
      targetsSnapshot: [...latestTargets],
    },
  };
}
const MAX_MESSAGES = 1000;
const CHAT_DB_NAME = "fultimator-chat";
const HISTORY_STORE = "chat-history";

type PersistedChat = Pick<ChatMessagesStore, "messages" | "removedIds">;

let chatDbPromise: Promise<IDBPDatabase> | null = null;

function getChatDb(): Promise<IDBPDatabase> {
  if (!chatDbPromise) {
    chatDbPromise = openDB(CHAT_DB_NAME, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(HISTORY_STORE)) {
          db.createObjectStore(HISTORY_STORE, { keyPath: "id" });
        }
      },
      blocking() {
        if (chatDbPromise) {
          chatDbPromise.then((db) => db.close());
          chatDbPromise = null;
        }
      },
      terminated() {
        chatDbPromise = null;
      },
    })
      .then((db) => {
        db.onclose = () => {
          chatDbPromise = null;
        };
        return db;
      })
      .catch((err) => {
        chatDbPromise = null;
        throw err;
      });
  }
  return chatDbPromise;
}

let canSave = false;

const historyStorage: PersistStorage<PersistedChat> = {
  getItem: async (name) => {
    const db = await getChatDb();
    const record = await db.get(HISTORY_STORE, name);
    if (record) return { state: record.state };
    try {
      const legacy = localStorage.getItem(name);
      return legacy ? JSON.parse(legacy) : null;
    } catch {
      return null;
    }
  },
  setItem: async (name, { state }) => {
    if (!canSave) return;
    try {
      const db = await getChatDb();
      await db.put(HISTORY_STORE, { id: name, state });
      try {
        localStorage.removeItem(name);
      } catch {
        // localStorage not available
      }
    } catch (e) {
      console.error(e);
    }
  },
  removeItem: async (name) => {
    const db = await getChatDb();
    await db.delete(HISTORY_STORE, name);
  },
};

const validMessages = (state?: Partial<PersistedChat>) =>
  (state?.messages ?? []).filter(isValidChatMessage);

export const useChatMessagesStore = create<ChatMessagesStore>()(
  persist(
    (set) => ({
      messages: [],
      removedIds: [],
      isHydrated: false,
      addMessage: (message) =>
        set((state) => ({
          messages: [...state.messages, hydrateTargetsSnapshot(message)].slice(
            -MAX_MESSAGES,
          ),
        })),
      addRoomMessages: (room, incoming) =>
        set((state) => {
          let changed = false;
          const removed = new Set(state.removedIds);
          const byId = new Map(state.messages.map((m) => [m.id, m]));
          for (const message of incoming) {
            if (removed.has(message.id)) continue;
            const next = { ...message, room, channelId: `roller:${room}` };
            if (JSON.stringify(byId.get(message.id)) === JSON.stringify(next)) {
              continue;
            }
            byId.set(message.id, next);
            changed = true;
          }
          if (!changed) return state;
          return {
            messages: [...byId.values()]
              .sort((a, b) => a.createdAt - b.createdAt)
              .slice(-MAX_MESSAGES),
          };
        }),
      deleteMessage: (id) =>
        set((state) => ({
          messages: state.messages.filter((m) => m.id !== id),
          removedIds: [...state.removedIds, id].slice(-MAX_MESSAGES),
        })),
      clearAll: () =>
        set((state) => ({
          messages: [],
          removedIds: [
            ...state.removedIds,
            ...state.messages.filter((m) => m.room).map((m) => m.id),
          ].slice(-MAX_MESSAGES),
        })),
      setMessages: (messages) =>
        set({ messages: messages.slice(-MAX_MESSAGES) }),
    }),
    {
      name: LOCAL_CHAT_KEY,
      storage: historyStorage,
      partialize: (state) => ({
        messages: state.messages,
        removedIds: state.removedIds,
      }),
      merge: (persisted, current) => {
        const p = persisted as Partial<PersistedChat> | undefined;
        const removedIds = [...(p?.removedIds ?? []), ...current.removedIds];
        const skip = new Set([
          ...removedIds,
          ...current.messages.map((m) => m.id),
        ]);
        const messages = [
          ...validMessages(p).filter((m) => !skip.has(m.id)),
          ...current.messages,
        ].sort((a, b) => a.createdAt - b.createdAt);
        return {
          ...current,
          messages: messages.slice(-MAX_MESSAGES),
          removedIds: removedIds.slice(-MAX_MESSAGES),
          isHydrated: true,
        };
      },
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          console.error(error);
          return;
        }
        canSave = true;
        queueMicrotask(() => useChatMessagesStore.setState({}));
      },
    },
  ),
);
