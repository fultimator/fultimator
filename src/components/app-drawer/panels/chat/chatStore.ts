import { useState } from "react";
import { DICE_OPTIONS } from "./constants";
import { buildRollMessage, buildTextMessage } from "./domain/rolls";
import { executeCommand } from "./domain/commands";
import { useChatMessagesStore } from "../../../../store/chatMessagesStore";
import { useCombatEncounterStore } from "../../../../stores/combatEncounterStore";
import { useChatChannelStore } from "../../../../stores/chatChannelStore";
import { useEncounterChatStore } from "../../../../stores/encounterChatStore";
import {
  rollerChannelId,
  useRollerChatStore,
} from "../../../../stores/rollerChatStore";
import type { ChatMessage, DieSides } from "./types";

export type PendingDice = Partial<Record<DieSides, number>>;

function hydrateTargetsSnapshot(message: ChatMessage): ChatMessage {
  if (message.kind !== "accuracy" && message.kind !== "magic") return message;

  const existing = message.check.targetsSnapshot;
  if (Array.isArray(existing) && existing.length > 0) return message;

  const latestTargets = useCombatEncounterStore.getState().targets;
  if (latestTargets.length === 0) return message;

  if (message.kind === "accuracy") {
    return {
      ...message,
      check: { ...message.check, targetsSnapshot: [...latestTargets] },
    };
  }
  return {
    ...message,
    check: { ...message.check, targetsSnapshot: [...latestTargets] },
  };
}

export function useChatStore(
  selectedSpeaker: string,
  playerDoc: Record<string, unknown> | null = null,
) {
  const {
    messages,
    addMessage: addGlobalMessage,
    deleteMessage,
    clearAll,
    setMessages,
  } = useChatMessagesStore();
  const activeChannelId = useChatChannelStore((s) => s.activeChannelId);
  const addMessage = (message: ChatMessage) => {
    const room = useRollerChatStore.getState();
    if (
      message.kind === "generic" &&
      room.scope &&
      activeChannelId === rollerChannelId(room.scope)
    ) {
      room.share?.(message);
      return;
    }
    const encId = useEncounterChatStore.getState().encounterId;
    if (encId) {
      useEncounterChatStore.getState().addMessage({
        ...message,
        channelId: `encounter:${encId}`,
      } as ChatMessage);
    } else {
      addGlobalMessage({
        ...message,
        channelId: activeChannelId,
      } as ChatMessage);
    }
  };
  const [pendingDice, setPendingDice] = useState<PendingDice>({});
  const [pendingD100, setPendingD100] = useState(0);
  const [pendingModifier, setPendingModifier] = useState(0);
  const [commandError, setCommandError] = useState<string | null>(null);
  const clearCommandError = () => setCommandError(null);

  const hasPendingRoll =
    DICE_OPTIONS.some((sides) => (pendingDice[sides] ?? 0) > 0) ||
    pendingD100 > 0;
  const hasPendingState = hasPendingRoll || pendingModifier !== 0;

  const clearPendingRoll = () => {
    setPendingDice({});
    setPendingD100(0);
    setPendingModifier(0);
  };

  const send = (input: string) => {
    const trimmed = input.trim();
    if (!trimmed && !hasPendingRoll) return;

    if (trimmed) {
      const result = executeCommand(trimmed, {
        speaker: selectedSpeaker,
        playerDoc,
        targetsSnapshot: useCombatEncounterStore.getState().targets,
      });
      if (result === null) {
        addMessage(buildTextMessage(trimmed, selectedSpeaker));
        setCommandError(null);
      } else if (result.ok === false) {
        setCommandError(result.error);
        return;
      } else if (result.ok === true) {
        result.messages.map(hydrateTargetsSnapshot).forEach(addMessage);
        for (const out of result.activeBehaviorOutputs ?? []) {
          addMessage({
            id: crypto.randomUUID(),
            createdAt: Date.now(),
            speaker: out.speaker,
            kind: "display",
            itemType: out.itemType,
            name: out.itemName,
            tags: [],
            description: out.text,
          });
        }
        setCommandError(null);
      }
    }
    if (hasPendingRoll) {
      addMessage(
        buildRollMessage(
          pendingDice,
          pendingD100,
          pendingModifier,
          selectedSpeaker,
        ),
      );
      clearPendingRoll();
    }
  };

  return {
    messages,
    pendingDice,
    pendingD100,
    pendingModifier,
    hasPendingRoll,
    hasPendingState,
    commandError,
    clearCommandError,
    send,
    addMessage,
    deleteMessage,
    clearAll,
    setMessages,
    addDie: (sides: DieSides) =>
      setPendingDice((prev) => ({ ...prev, [sides]: (prev[sides] ?? 0) + 1 })),
    addD100: () => setPendingD100((prev) => prev + 1),
    setModifier: (value: number) => setPendingModifier(value),
    incrementModifier: () => setPendingModifier((prev) => prev + 1),
    decrementModifier: () => setPendingModifier((prev) => prev - 1),
    clearPendingRoll,
  };
}
