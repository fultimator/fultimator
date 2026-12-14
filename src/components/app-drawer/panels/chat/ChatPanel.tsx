import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Box,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
  Button,
} from "@mui/material";
import { useLocation } from "react-router";
import MenuIcon from "@mui/icons-material/Menu";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import PrecisionManufacturingIcon from "@mui/icons-material/PrecisionManufacturing";
import DeleteConfirmationDialog from "../../../common/DeleteConfirmationDialog";
import { AUTHOR_NAME, DEFAULT_SPEAKER, LOCAL_SPEAKER_KEY } from "./constants";
import { formatTimeAgo } from "./utils";
import { useChatStore } from "./chatStore";
import { ENCOUNTER_CHANNEL_COLOR, roomChannelColor } from "./channelColors";
import { useAppDrawerStore } from "../../../../store/appDrawerStore";
import {
  useRouteActor,
  useActorName,
  resolveSpeakerOptions,
  useCombatSimActors,
} from "./domain/speakers";
import { useCombatEncounterStore } from "../../../../stores/combatEncounterStore";
import { BaseMessageTemplate } from "./message-templates/BaseMessageTemplate";
import { MessageContent } from "./message-templates/registry";
import { ChatActionsProvider } from "./ChatActionsContext";
import type { OpposeTarget } from "./ChatActionsContext.shared";
import type { OpposedCheckMessage } from "./types";
import { MessageListErrorBoundary } from "./MessageListErrorBoundary";
import { ChatComposer } from "./ChatComposer";
import SlotPickerDialog from "/src/components/shared/actors/pc/editors/equipment/slots/SlotPickerDialog.jsx";
import VehicleEnterDialog from "/src/components/shared/actors/pc/editors/equipment/slots/VehicleEnterDialog.jsx";
import NotesMarkdown from "../../../common/NotesMarkdown";
import { useDatabase } from "../../../../hooks/useDatabase";
import type { TypePlayer } from "../../../../types/Players";
import { applyPostLoadTransforms } from "../../../../libs/actor";
import { applyNpcPostLoadTransforms } from "../../../../libs/actor";
import type { TypeNpc } from "../../../../types/Npcs";
import type { ChatMessage, LogMessage } from "./types";
import { LogMessageTemplate } from "./message-templates/LogMessageTemplate";
import { useEncounterChatStore } from "../../../../stores/encounterChatStore";
import { useRollerChatStore } from "../../../../stores/rollerChatStore";
import { useChatChannelStore } from "../../../../stores/chatChannelStore";
import {
  prepareCheck,
  rollCheck,
  processOpposedCheck,
  buildOpposedCheckMessage,
} from "./domain/checks";
import { resolveAttributeDie } from "./domain/speakers";
import {
  getAvailableSupportModules,
  getEquippedModuleForSlot,
  getEquippedModulesForSlot,
  getPilotSpellInfo,
} from "../../../../libs/player/slots/loadoutSelectors";
import {
  disableModuleForSlot,
  enterVehicleAction,
  saveVehiclesAction,
  selectModuleForSlot,
  toggleSupportModuleAction,
  toggleActiveVehicle,
} from "../../../../libs/player/slots/loadoutActions";
import { getActiveVehicle } from "../../../../libs/player/slots/equipmentSlots";
import { t, useTranslate } from "../../../../translation/translate";

const isRetargetableMessage = (
  message: ChatMessage,
): message is Extract<ChatMessage, { kind: "accuracy" | "magic" }> =>
  message.kind === "accuracy" || message.kind === "magic";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const CHECK_KINDS = new Set([
  "accuracy",
  "magic",
  "attribute",
  "open",
  "opposed",
]);

const SLOT_LABELS: Record<
  "mainHand" | "offHand" | "armor" | "accessory",
  string
> = {
  mainHand: "Main Hand",
  offHand: "Off Hand",
  armor: "Armor",
  accessory: "Accessory",
};

const resolveEquippedItemName = (
  doc: TypePlayer | null,
  slot: "mainHand" | "offHand" | "armor" | "accessory",
): string | null => {
  if (!doc || typeof doc !== "object") return null;
  const equippedSlots =
    doc.equippedSlots && typeof doc.equippedSlots === "object"
      ? (doc.equippedSlots as Record<string, unknown>)
      : null;
  const equipment =
    Array.isArray(doc.equipment) && doc.equipment.length > 0
      ? (doc.equipment[0] as unknown as Record<string, unknown>)
      : null;
  if (!equippedSlots || !equipment) return null;

  const slotRef =
    equippedSlots[slot] && typeof equippedSlots[slot] === "object"
      ? (equippedSlots[slot] as Record<string, unknown>)
      : null;
  if (!slotRef) return null;

  const source = typeof slotRef.source === "string" ? slotRef.source : null;
  const refName = typeof slotRef.name === "string" ? slotRef.name : null;
  const idx = typeof slotRef.index === "number" ? slotRef.index : -1;
  if (!source || !refName) return null;

  const collection = equipment[source];
  if (!Array.isArray(collection)) return refName;

  const fromIndex =
    idx >= 0 &&
    idx < collection.length &&
    collection[idx] &&
    typeof collection[idx] === "object"
      ? (collection[idx] as Record<string, unknown>)
      : null;
  if (fromIndex && typeof fromIndex.name === "string") return fromIndex.name;

  const byName = collection.find(
    (entry) =>
      entry &&
      typeof entry === "object" &&
      (entry as Record<string, unknown>).name === refName,
  ) as Record<string, unknown> | undefined;
  return typeof byName?.name === "string" ? byName.name : refName;
};

const buildEquipmentChangeMessage = ({
  slot,
  speaker,
  beforeItem,
  afterItem,
}: {
  slot: "mainHand" | "offHand" | "armor" | "accessory";
  speaker: string;
  beforeItem: string | null;
  afterItem: string | null;
}): ChatMessage => {
  const slotLabel = SLOT_LABELS[slot];
  const previousLabel = beforeItem ?? t("Empty");
  const nextLabel = afterItem ?? t("Empty");
  const isChange = previousLabel !== nextLabel;

  return {
    id: crypto.randomUUID(),
    createdAt: Date.now(),
    speaker,
    kind: "display",
    itemType: "equipment",
    name: t(isChange ? "{0} Changed" : "{0} Confirmed", [t(slotLabel)]),
    tags: ["Equipment", slotLabel, isChange ? "Updated" : "No Change"],
    description: `**${t("Before")}:** ${previousLabel}\n\n**${t("After")}:** ${nextLabel}`,
  };
};

type ResourceKind = import("./ChatActionsContext.shared").ResourceKind;
type ResourceDirection = "loss" | "gain";

function getResourceDelta(amount: number, direction: ResourceDirection) {
  return direction === "loss" ? -amount : amount;
}

function getOppositeResourceDirection(
  direction: ResourceDirection,
): ResourceDirection {
  return direction === "loss" ? "gain" : "loss";
}

function getResourceCurrent(
  actorDoc: Record<string, unknown>,
  resource: ResourceKind,
  runtimeIp?: number,
): number {
  if (resource === "fp") {
    const doc = actorDoc as { info?: { fabulapoints?: number } };
    return doc.info?.fabulapoints ?? 0;
  }
  if (resource === "up") {
    const doc = actorDoc as { combatStats?: { ultima?: number } };
    return doc.combatStats?.ultima ?? 0;
  }
  if (resource === "ip" && runtimeIp !== undefined) {
    return runtimeIp;
  }
  const stats = (
    actorDoc as {
      stats?: Record<string, { current?: number }>;
    }
  ).stats;
  return stats?.[resource]?.current ?? 0;
}

function applyResourceDelta(
  actorDoc: Record<string, unknown>,
  resource: ResourceKind,
  delta: number,
): TypePlayer {
  if (resource === "fp") {
    const doc = actorDoc as unknown as {
      info?: { fabulapoints?: number };
    };
    const current = doc.info?.fabulapoints ?? 0;
    const next = Math.max(0, current + delta);
    return {
      ...actorDoc,
      info: { ...doc.info, fabulapoints: next },
    } as unknown as TypePlayer;
  }

  if (resource === "up") {
    const doc = actorDoc as unknown as {
      villain?: string;
      combatStats?: { ultima?: number };
    };
    const current = doc.combatStats?.ultima ?? 0;
    const villainUpMax =
      doc.villain === "minor"
        ? 5
        : doc.villain === "major"
          ? 10
          : doc.villain === "supreme"
            ? 15
            : 5;
    const next = Math.max(0, Math.min(current + delta, villainUpMax));
    return {
      ...actorDoc,
      combatStats: { ...doc.combatStats, ultima: next },
    } as unknown as TypePlayer;
  }

  const stats = (
    actorDoc as unknown as {
      stats?: Record<string, { current?: number; max?: number }>;
    }
  ).stats;
  const stat = stats?.[resource];
  const current = stat?.current ?? 0;
  const max = stat?.max ?? 0;
  const next = Math.max(0, Math.min(current + delta, max));
  return {
    ...actorDoc,
    stats: { ...stats, [resource]: { ...stat, current: next } },
  } as unknown as TypePlayer;
}

function buildResourceApplicationLog({
  actorName,
  direction,
  status,
  amount,
  resource,
}: {
  actorName: string;
  direction: ResourceDirection;
  status: "applied" | "unavailable";
  amount: number;
  resource: ResourceKind;
}): ChatMessage {
  return {
    id: crypto.randomUUID(),
    createdAt: Date.now(),
    kind: "log",
    channelId: "",
    event: {
      type: "resource-application",
      actorName,
      direction,
      status,
      amount,
      resource,
    },
  };
}

const LogMessageMenu: React.FC<{ onDelete: () => void }> = ({ onDelete }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  return (
    <>
      <IconButton
        size="small"
        aria-label={t("Message options")}
        onClick={(e) => setAnchorEl(e.currentTarget)}
        sx={{ color: "text.secondary", flexShrink: 0 }}
      >
        <MenuIcon sx={{ fontSize: 16 }} />
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem
          onClick={() => {
            setAnchorEl(null);
            onDelete();
          }}
        >
          <ListItemIcon>
            <DeleteOutlineIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t("Delete Message")}</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
};

export const ChatPanel: React.FC = () => {
  const { t } = useTranslate();
  const [selectedSpeaker, setSelectedSpeaker] = useState<string>(
    () => localStorage.getItem(LOCAL_SPEAKER_KEY) ?? DEFAULT_SPEAKER,
  );
  const [clearLogsDialogOpen, setClearLogsDialogOpen] = useState(false);
  const [supportPickerOpen, setSupportPickerOpen] = useState(false);
  const [vehiclePickerOpen, setVehiclePickerOpen] = useState(false);
  const [pendingVehicleToggle, setPendingVehicleToggle] = useState(false);
  const [equipmentSlotPickerOpen, setEquipmentSlotPickerOpen] = useState<
    "mainHand" | "offHand" | "armor" | "accessory" | null
  >(null);
  const [undoneResourceLogIds, setUndoneResourceLogIds] = useState<Set<string>>(
    () => new Set(),
  );
  const endOfMessagesRef = useRef<HTMLDivElement | null>(null);
  const previousMessageCountRef = useRef(0);

  const location = useLocation();
  const isCombatSim = location.pathname.startsWith("/combat-sim/");

  const { playerDoc, npcDoc } = useRouteActor();
  const chatActorDocOverride = useAppDrawerStore((s) => s.chatActorDocOverride);
  const chatComposerPrefill = useAppDrawerStore((s) => s.chatComposerPrefill);
  const setChatComposerPrefill = useAppDrawerStore(
    (s) => s.setChatComposerPrefill,
  );
  const contextActorName = useActorName(playerDoc, npcDoc);
  const combatSimActors = useCombatSimActors();
  const activeActorName = useCombatEncounterStore((s) => s.activeActorName);
  const updateRuntimeActor = useCombatEncounterStore(
    (s) => s.updateRuntimeActor,
  );
  const getRuntimeActor = useCombatEncounterStore((s) => s.getRuntimeActor);
  const localDb = useDatabase("local");
  const cloudDb = useDatabase("cloud");

  const speakerOptions = useMemo(
    () =>
      isCombatSim
        ? [DEFAULT_SPEAKER, ...combatSimActors.map((a) => a.name)]
        : resolveSpeakerOptions(contextActorName),
    [isCombatSim, combatSimActors, contextActorName],
  );
  const combatSimActorsByName = useMemo(
    () => new Map(combatSimActors.map((actor) => [actor.name, actor])),
    [combatSimActors],
  );
  const selectedCombatSimActor = combatSimActorsByName.get(selectedSpeaker);
  const isNpcSpeaker = isCombatSim
    ? selectedCombatSimActor?.source === "npc"
    : false;

  const baseActiveActorDoc = isCombatSim
    ? selectedSpeaker === DEFAULT_SPEAKER
      ? null
      : (selectedCombatSimActor?.doc ?? null)
    : (chatActorDocOverride ?? playerDoc ?? npcDoc);
  const [activeActorDocOverride, setActiveActorDocOverride] = useState<Record<
    string,
    unknown
  > | null>(null);
  const [pendingExternalCommand, setPendingExternalCommand] = useState<{
    command: string;
    speaker?: string;
    actorDoc?: Record<string, unknown> | null;
  } | null>(null);
  const activeActorDoc = activeActorDocOverride ?? baseActiveActorDoc;
  const activeActorDocRef = useRef(activeActorDoc);
  activeActorDocRef.current = activeActorDoc;
  const activeSlotForDialog = equipmentSlotPickerOpen ?? "mainHand";
  const dialogVehicleModules = useMemo(() => {
    if (!activeActorDoc || !equipmentSlotPickerOpen) return [];
    return getEquippedModulesForSlot(
      activeActorDoc as unknown as TypePlayer,
      equipmentSlotPickerOpen,
    );
  }, [activeActorDoc, equipmentSlotPickerOpen]);
  const dialogModuleActive = useMemo(() => {
    if (!activeActorDoc || !equipmentSlotPickerOpen) return false;
    return !!getEquippedModuleForSlot(
      activeActorDoc as unknown as TypePlayer,
      equipmentSlotPickerOpen,
    );
  }, [activeActorDoc, equipmentSlotPickerOpen]);
  const equippedSupportModules = useMemo(() => {
    if (!activeActorDoc) return [];
    return getAvailableSupportModules(activeActorDoc as unknown as TypePlayer);
  }, [activeActorDoc]);
  const activeSupportModuleKeys = useMemo(() => {
    if (!activeActorDoc) return new Set<string>();
    const vehicle = getActiveVehicle(activeActorDoc as unknown as TypePlayer);
    const support: string[] = vehicle?.slots?.support ?? [];
    return new Set<string>(support);
  }, [activeActorDoc]);

  useEffect(() => {
    // When the listener or selected actor changes, prefer upstream data again.
    setActiveActorDocOverride(null);
  }, [baseActiveActorDoc]);

  const store = useChatStore(selectedSpeaker, activeActorDoc);
  const { addMessage } = store;

  const activeChannelId = useChatChannelStore((s) => s.activeChannelId);
  const visibleKinds = useChatChannelStore((s) => s.visibleKinds);
  const encounterMessages = useEncounterChatStore((s) => s.messages);
  const deleteEncounterMessage = useEncounterChatStore((s) => s.deleteMessage);
  const clearEncounterMessages = useEncounterChatStore((s) => s.clearMessages);
  const setEncounterMessages = useEncounterChatStore((s) => s.setMessages);
  const encounterId = useEncounterChatStore((s) => s.encounterId);
  const roomMessages = useRollerChatStore((s) => s.messages);
  const roomScope = useRollerChatStore((s) => s.scope);

  const channelColors = useMemo(() => {
    const colors = new Map<string, string>();
    for (const m of store.messages) {
      if (m.channelId?.startsWith("encounter:")) {
        colors.set(m.id, ENCOUNTER_CHANNEL_COLOR);
      } else if (m.room) {
        colors.set(m.id, roomChannelColor(m.room));
      }
    }
    for (const m of encounterMessages) {
      colors.set(m.id, ENCOUNTER_CHANNEL_COLOR);
    }
    if (roomScope) {
      const color = roomChannelColor(roomScope);
      for (const m of roomMessages) colors.set(m.id, color);
    }
    return colors;
  }, [store.messages, encounterMessages, roomMessages, roomScope]);

  const activeMessages = useMemo(() => {
    let merged: ChatMessage[];
    if (activeChannelId.startsWith("encounter:")) {
      const tagged = store.messages.filter(
        (m) => m.channelId === activeChannelId,
      );
      merged = [...tagged, ...(encounterMessages as ChatMessage[])];
    } else if (activeChannelId.startsWith("roller:")) {
      const liveIds = new Set(roomMessages.map((m) => m.id));
      merged = [
        ...store.messages.filter(
          (m) => m.channelId === activeChannelId && !liveIds.has(m.id),
        ),
        ...roomMessages,
      ];
    } else {
      const liveIds = new Set(roomMessages.map((m) => m.id));
      merged = [
        ...store.messages.filter((m) => !liveIds.has(m.id)),
        ...roomMessages.map((m) => ({ ...m, room: roomScope ?? undefined })),
      ];
    }
    merged.sort((a, b) => a.createdAt - b.createdAt);

    return merged.filter((m) => {
      if (m.kind === "log") return visibleKinds.includes("logs");
      if (CHECK_KINDS.has(m.kind)) return visibleKinds.includes("checks");
      return visibleKinds.includes("chat");
    });
  }, [
    activeChannelId,
    store.messages,
    encounterMessages,
    roomMessages,
    roomScope,
    visibleKinds,
  ]);

  const deleteActiveMessage = useCallback(
    (id: string) => {
      if (store.messages.some((m) => m.id === id)) {
        store.deleteMessage(id);
      } else {
        deleteEncounterMessage(id);
      }
    },
    [store, deleteEncounterMessage],
  );
  const liveTargets = useCombatEncounterStore((s) => s.targets);

  useEffect(() => {
    const handler = (event: Event) => {
      const detail =
        typeof (event as { detail?: unknown }).detail === "object" &&
        (event as { detail?: unknown }).detail !== null
          ? ((event as { detail?: unknown }).detail as {
              command?: string;
              speaker?: string;
              actorDoc?: Record<string, unknown> | null;
            })
          : undefined;
      const cmd = detail?.command;
      if (!cmd) return;
      const speaker = detail?.speaker;
      const actorDoc = detail?.actorDoc;
      setPendingExternalCommand({ command: cmd, speaker, actorDoc });
    };
    window.addEventListener("chat:run-command", handler);
    return () => {
      window.removeEventListener("chat:run-command", handler);
    };
  }, []);
  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (
        event as CustomEvent<{
          name?: string;
          description?: string;
          itemType?: string;
          tags?: string[];
          speaker?: string;
          cost?: {
            resource: "hp" | "mp" | "ip" | "fp" | "up";
            amount: number;
            perTarget?: boolean;
          };
        }>
      ).detail;
      if (!detail?.name) return;
      addMessage({
        id: crypto.randomUUID(),
        createdAt: Date.now(),
        speaker: detail.speaker,
        kind: "display",
        itemType: detail.itemType ?? "skill",
        name: detail.name,
        tags: detail.tags ?? [],
        description: detail.description,
        cost: detail.cost,
      });
    };
    window.addEventListener("chat:add-message", handler);
    return () => {
      window.removeEventListener("chat:add-message", handler);
    };
  }, [addMessage]);

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (
        event as CustomEvent<{
          slot?: string;
          actorDoc?: Record<string, unknown> | null;
        }>
      ).detail;
      if (!detail?.slot) return;
      if (detail.actorDoc) setActiveActorDocOverride(detail.actorDoc);
      setEquipmentSlotPickerOpen(
        detail.slot as "mainHand" | "offHand" | "armor" | "accessory",
      );
    };
    window.addEventListener("chat:open-equipment-slot", handler);
    return () =>
      window.removeEventListener("chat:open-equipment-slot", handler);
  }, []);

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (
        event as CustomEvent<{ actorDoc?: Record<string, unknown> | null }>
      ).detail;
      if (detail?.actorDoc) setActiveActorDocOverride(detail.actorDoc);
      setPendingVehicleToggle(true);
    };
    window.addEventListener("chat:toggle-vehicle", handler);
    return () => window.removeEventListener("chat:toggle-vehicle", handler);
  }, []);

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (
        event as CustomEvent<{ actorDoc?: Record<string, unknown> | null }>
      ).detail;
      if (detail?.actorDoc) setActiveActorDocOverride(detail.actorDoc);
      setSupportPickerOpen(true);
    };
    window.addEventListener("chat:open-support-modules", handler);
    return () =>
      window.removeEventListener("chat:open-support-modules", handler);
  }, []);

  useEffect(() => {
    if (!pendingExternalCommand) return;
    const { command, speaker, actorDoc } = pendingExternalCommand;

    if (speaker && selectedSpeaker !== speaker) {
      setSelectedSpeaker(speaker);
      localStorage.setItem(LOCAL_SPEAKER_KEY, speaker);
      return;
    }

    if (actorDoc) {
      setActiveActorDocOverride(actorDoc);
    }

    store.send(command);
    setPendingExternalCommand(null);
  }, [pendingExternalCommand, selectedSpeaker, setSelectedSpeaker, store]);

  // Intentionally do not auto-hydrate historical messages with live targets.
  // Target snapshots should only change through explicit actions (e.g. Retarget Actors)
  // to avoid mutating older chat entries when selection changes later.

  const handleRetargetMessage = useCallback(
    (messageId: string) => {
      const inEncounter = encounterMessages.some((m) => m.id === messageId);
      const pool = inEncounter ? encounterMessages : store.messages;
      const source = pool.find((m) => m.id === messageId);
      if (!source || !isRetargetableMessage(source)) return;

      const updateTargets = (m: ChatMessage): ChatMessage => {
        if (m.id !== messageId) return m;
        if (m.kind === "accuracy") {
          return {
            ...m,
            check: { ...m.check, targetsSnapshot: [...liveTargets] },
          };
        }
        if (m.kind === "magic") {
          return {
            ...m,
            check: { ...m.check, targetsSnapshot: [...liveTargets] },
          };
        }
        return m;
      };

      if (inEncounter) {
        if (!encounterId) return;
        setEncounterMessages(
          encounterId,
          (encounterMessages as ChatMessage[]).map(updateTargets),
        );
      } else {
        store.setMessages(store.messages.map(updateTargets));
      }
    },
    [liveTargets, store, encounterMessages, encounterId, setEncounterMessages],
  );

  const handleOppose = useCallback(
    (target: OpposeTarget) => {
      const { primary, secondary } = target.check.intent;
      const dieSizes = {
        primary: resolveAttributeDie(activeActorDoc, primary),
        secondary: resolveAttributeDie(activeActorDoc, secondary),
      };
      const intent = prepareCheck({ primary, secondary });
      const rolls = rollCheck(dieSizes);
      const result = processOpposedCheck(
        intent,
        rolls,
        dieSizes,
        selectedSpeaker,
        target.id,
        target.check.result,
        target.speaker,
        target.check.critical,
        target.check.fumble,
      );
      addMessage(buildOpposedCheckMessage(result));
    },
    [activeActorDoc, selectedSpeaker, addMessage],
  );

  const handleRerollOpposed = useCallback(
    (target: OpposedCheckMessage) => {
      const { primary, secondary } = target.check.intent;
      const dieSizes = {
        primary: resolveAttributeDie(activeActorDoc, primary),
        secondary: resolveAttributeDie(activeActorDoc, secondary),
      };
      const intent = prepareCheck({ primary, secondary });
      const rolls = rollCheck(dieSizes);
      const result = processOpposedCheck(
        intent,
        rolls,
        dieSizes,
        selectedSpeaker,
        target.id,
        target.check.opposedToResult,
        target.check.opposedToSpeaker,
        target.check.opposedToCritical,
        target.check.opposedToFumble,
      );
      addMessage(buildOpposedCheckMessage(result));
    },
    [activeActorDoc, selectedSpeaker, addMessage],
  );

  // Create a setPlayer callback that persists changes to the database
  const setActiveActorDoc = useCallback(
    async (updater: TypePlayer | ((prev: TypePlayer) => TypePlayer)) => {
      if (!activeActorDoc?.id) return;

      const docId = activeActorDoc.id as string;
      const db = UUID_RE.test(docId) ? localDb : cloudDb;
      const sourceCollection = activeActorDoc.sourceCollection as
        string | undefined;
      const isNpc = sourceCollection
        ? sourceCollection === "npc-personal"
        : isCombatSim
          ? selectedCombatSimActor?.source === "npc"
          : !playerDoc;
      const collection = isNpc ? "npc-personal" : "player-personal";
      const docRef = db.doc(collection, docId);

      try {
        const fallbackBase = activeActorDoc as unknown as TypePlayer;
        let base: TypePlayer;
        if (typeof updater === "function") {
          const raw = (await db.getDoc(docRef)) as TypePlayer | TypeNpc | null;
          base = raw
            ? isNpc
              ? (applyNpcPostLoadTransforms(
                  raw as TypeNpc,
                ) as unknown as TypePlayer)
              : applyPostLoadTransforms(raw as TypePlayer)
            : fallbackBase;
        } else {
          base = fallbackBase;
        }
        const updated = typeof updater === "function" ? updater(base) : updater;
        setActiveActorDocOverride(
          updated as unknown as Record<string, unknown>,
        );
        await db.setDoc(docRef, updated as unknown as Record<string, unknown>);
        if (equipmentSlotPickerOpen) {
          addMessage(
            buildEquipmentChangeMessage({
              slot: equipmentSlotPickerOpen,
              speaker: selectedSpeaker,
              beforeItem: resolveEquippedItemName(
                base,
                equipmentSlotPickerOpen,
              ),
              afterItem: resolveEquippedItemName(
                updated,
                equipmentSlotPickerOpen,
              ),
            }),
          );
        }
      } catch (err) {
        console.error(`Failed to save ${collection} document:`, err);
      }
    },
    [
      activeActorDoc,
      cloudDb,
      addMessage,
      isCombatSim,
      localDb,
      equipmentSlotPickerOpen,
      playerDoc,
      selectedCombatSimActor,
      selectedSpeaker,
    ],
  );

  const handleResourceChange = useCallback(
    (
      message: import("./types").DisplayMessage,
      resource: import("./ChatActionsContext.shared").ResourceKind,
      amount: number,
      direction: "loss" | "gain",
    ) => {
      const actorName =
        message.speaker || selectedSpeaker || contextActorName || t("No actor");
      if (!activeActorDoc) {
        addMessage(
          buildResourceApplicationLog({
            actorName,
            direction,
            status: "unavailable",
            amount,
            resource,
          }),
        );
        return false;
      }
      const combatId = activeActorDoc.combatId as string | undefined;
      const useRuntimeIp = isCombatSim && resource === "ip" && !!combatId;
      const runtimeIp = useRuntimeIp
        ? getRuntimeActor(combatId!)?.currentIp
        : undefined;

      if (direction === "loss") {
        const current = getResourceCurrent(
          activeActorDoc as unknown as Record<string, unknown>,
          resource,
          runtimeIp,
        );
        if (current < amount) {
          return false;
        }
      }

      const delta = getResourceDelta(amount, direction);
      if (useRuntimeIp) {
        updateRuntimeActor(combatId!, (actor) => {
          const stats = activeActorDoc.stats as
            Record<string, { max?: number }> | undefined;
          const maxIp = stats?.ip?.max ?? Number.POSITIVE_INFINITY;
          return {
            ...actor,
            currentIp: Math.max(0, Math.min(actor.currentIp + delta, maxIp)),
          };
        });
      } else {
        setActiveActorDoc((prev) =>
          applyResourceDelta(
            prev as unknown as Record<string, unknown>,
            resource,
            delta,
          ),
        );
      }
      addMessage(
        buildResourceApplicationLog({
          actorName,
          direction,
          status: "applied",
          amount,
          resource,
        }),
      );
      return true;
    },
    [
      activeActorDoc,
      addMessage,
      contextActorName,
      getRuntimeActor,
      isCombatSim,
      t,
      updateRuntimeActor,
      selectedSpeaker,
      setActiveActorDoc,
    ],
  );

  const handleUpdateCost = useCallback(
    (message: import("./types").DisplayMessage, amount: number) => {
      const inEncounter = encounterMessages.some((m) => m.id === message.id);
      const updateCost = (m: ChatMessage): ChatMessage => {
        if (m.id !== message.id || m.kind !== "display" || !m.cost) return m;
        return { ...m, cost: { ...m.cost, amount } };
      };

      if (inEncounter) {
        if (!encounterId) return;
        setEncounterMessages(
          encounterId,
          (encounterMessages as ChatMessage[]).map(updateCost),
        );
      } else {
        store.setMessages(store.messages.map(updateCost));
      }
    },
    [store, encounterMessages, encounterId, setEncounterMessages],
  );

  const handleToggleResourceApplication = useCallback(
    (logMsg: LogMessage) => {
      const event = logMsg.event;
      if (event.type !== "resource-application") return;
      if (event.status !== "applied") return;

      const isUndone = undoneResourceLogIds.has(logMsg.id);
      const nextDirection = isUndone
        ? event.direction
        : getOppositeResourceDirection(event.direction);
      if (!activeActorDoc) {
        addMessage(
          buildResourceApplicationLog({
            actorName: event.actorName,
            direction: nextDirection,
            status: "unavailable",
            amount: event.amount,
            resource: event.resource,
          }),
        );
        return;
      }

      const delta = getResourceDelta(event.amount, nextDirection);
      const combatId = activeActorDoc.combatId as string | undefined;
      if (isCombatSim && event.resource === "ip" && combatId) {
        updateRuntimeActor(combatId, (actor) => {
          const stats = activeActorDoc.stats as
            Record<string, { max?: number }> | undefined;
          const maxIp = stats?.ip?.max ?? Number.POSITIVE_INFINITY;
          return {
            ...actor,
            currentIp: Math.max(0, Math.min(actor.currentIp + delta, maxIp)),
          };
        });
      } else {
        setActiveActorDoc((prev) =>
          applyResourceDelta(
            prev as unknown as Record<string, unknown>,
            event.resource,
            delta,
          ),
        );
      }
      setUndoneResourceLogIds((prev) => {
        const next = new Set(prev);
        if (isUndone) next.delete(logMsg.id);
        else next.add(logMsg.id);
        return next;
      });
    },
    [
      activeActorDoc,
      addMessage,
      isCombatSim,
      updateRuntimeActor,
      setActiveActorDoc,
      undoneResourceLogIds,
    ],
  );

  useEffect(() => {
    if (!pendingVehicleToggle) return;
    setPendingVehicleToggle(false);
    const doc = activeActorDocRef.current as unknown as TypePlayer | null;
    if (!doc) return;
    const pilotInfo = getPilotSpellInfo(doc);
    if (!pilotInfo) return;
    const vehicles = Array.isArray(pilotInfo.spell.currentVehicles)
      ? pilotInfo.spell.currentVehicles
      : Array.isArray(pilotInfo.spell.vehicles)
        ? pilotInfo.spell.vehicles
        : [];
    const isActive = vehicles.some((v: { enabled?: boolean }) => v.enabled);
    if (!isActive) {
      setVehiclePickerOpen(true);
      return;
    }
    setActiveActorDoc((prev) => {
      const pi = getPilotSpellInfo(prev);
      if (!pi) return prev;
      return toggleActiveVehicle(prev, pi);
    });
  }, [pendingVehicleToggle, setActiveActorDoc]);

  useEffect(() => {
    if (!speakerOptions.includes(selectedSpeaker)) {
      setSelectedSpeaker(DEFAULT_SPEAKER);
    }
  }, [selectedSpeaker, speakerOptions]);

  useEffect(() => {
    if (isCombatSim) return;
    if (!contextActorName) return;
    if (selectedSpeaker === contextActorName) return;
    localStorage.setItem(LOCAL_SPEAKER_KEY, contextActorName);
    setSelectedSpeaker(contextActorName);
  }, [isCombatSim, contextActorName, selectedSpeaker]);

  useEffect(() => {
    if (!isCombatSim || !activeActorName) return;
    if (speakerOptions.includes(activeActorName)) {
      localStorage.setItem(LOCAL_SPEAKER_KEY, activeActorName);
      setSelectedSpeaker(activeActorName);
    }
  }, [activeActorName, isCombatSim, speakerOptions]);

  useLayoutEffect(() => {
    const prev = previousMessageCountRef.current;
    const total = activeMessages.length;
    if (total > prev) {
      endOfMessagesRef.current?.scrollIntoView({
        behavior: prev === 0 ? "instant" : "smooth",
      });
    }
    previousMessageCountRef.current = total;
  }, [activeMessages.length]);

  const handleExport = () => {
    try {
      const allMessages = [
        ...store.messages,
        ...(encounterMessages as ChatMessage[]),
      ].sort((a, b) => a.createdAt - b.createdAt);
      const blob = new Blob(
        [
          JSON.stringify(
            { exportedAt: new Date().toISOString(), messages: allMessages },
            null,
            2,
          ),
        ],
        { type: "application/json" },
      );
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `chat-log-${Date.now()}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    } catch {
      // ignore export errors
    }
  };

  return (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <ChatActionsProvider
        value={{
          onOppose: activeActorDoc ? handleOppose : null,
          onRerollOpposed: activeActorDoc ? handleRerollOpposed : null,
          onLossResource: (msg, resource, amount) =>
            handleResourceChange(msg, resource, amount, "loss"),
          onGainResource: (msg, resource, amount) =>
            handleResourceChange(msg, resource, amount, "gain"),
          onUpdateCost: handleUpdateCost,
          selectedSpeaker,
        }}
      >
        <MessageListErrorBoundary>
          <Box
            sx={{
              flex: 1,
              overflowY: "auto",
              direction: "rtl",
            }}
          >
            <Box
              sx={{
                px: 2,
                pt: 2,
                pb: 2,
                direction: "ltr",
                display: "flex",
                flexDirection: "column",
                gap: 1,
              }}
            >
              {activeMessages.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                  {t("Start chatting or roll from the dice tray below.")}
                </Typography>
              )}
              {activeMessages.map((message) => {
                if (message.kind === "log") {
                  const logMsg = message as LogMessage;
                  const canUndoResource =
                    logMsg.event.type === "resource-application" &&
                    logMsg.event.status === "applied";
                  const isResourceUndone = undoneResourceLogIds.has(logMsg.id);
                  return (
                    <Box
                      key={logMsg.id}
                      sx={{
                        alignSelf: "flex-start",
                        width: "100%",
                        px: 1.25,
                        py: 0.5,
                        borderRadius: 1.5,
                        border: "1px solid",
                        borderColor: channelColors.get(logMsg.id) ?? "divider",
                        backgroundColor: "background.paper",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1,
                        opacity: 0.85,
                      }}
                    >
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <LogMessageTemplate
                          event={logMsg.event}
                          undone={isResourceUndone}
                        />
                      </Box>
                      {canUndoResource && (
                        <Button
                          size="small"
                          variant="text"
                          onClick={() =>
                            handleToggleResourceApplication(logMsg)
                          }
                          sx={{
                            minWidth: 52,
                            px: 0.75,
                            py: 0.25,
                            fontSize: "0.72rem",
                            textTransform: "none",
                            flexShrink: 0,
                          }}
                        >
                          {isResourceUndone ? t("Redo") : t("Undo")}
                        </Button>
                      )}
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ flexShrink: 0 }}
                      >
                        {formatTimeAgo(logMsg.createdAt)}
                      </Typography>
                      <LogMessageMenu
                        onDelete={() => deleteActiveMessage(logMsg.id)}
                      />
                    </Box>
                  );
                }
                return (
                  <BaseMessageTemplate
                    key={message.id}
                    borderColor={channelColors.get(message.id)}
                    room={
                      activeChannelId.startsWith("roller:")
                        ? undefined
                        : message.room
                    }
                    speaker={
                      (message as ChatMessage & { speaker?: string }).speaker ||
                      AUTHOR_NAME
                    }
                    timeAgo={formatTimeAgo(message.createdAt)}
                    onDelete={
                      roomMessages.some((m) => m.id === message.id)
                        ? undefined
                        : () => deleteActiveMessage(message.id)
                    }
                    onRetarget={
                      isRetargetableMessage(message)
                        ? () => handleRetargetMessage(message.id)
                        : undefined
                    }
                    dimmed={
                      isRetargetableMessage(message)
                        ? message.check.retargetSuperseded === true
                        : false
                    }
                  >
                    <MessageContent message={message} />
                  </BaseMessageTemplate>
                );
              })}
              <Box ref={endOfMessagesRef} />
            </Box>
          </Box>
        </MessageListErrorBoundary>
      </ChatActionsProvider>

      <Divider />

      <ChatComposer
        store={store}
        speakerOptions={speakerOptions}
        selectedSpeaker={selectedSpeaker}
        playerDoc={activeActorDoc}
        isNpc={isNpcSpeaker}
        onSpeakerChange={(s) => {
          localStorage.setItem(LOCAL_SPEAKER_KEY, s);
          setSelectedSpeaker(s);
        }}
        onExport={handleExport}
        totalMessageCount={activeMessages.length}
        onClearRequest={() => setClearLogsDialogOpen(true)}
        onOpenEquipmentSlot={setEquipmentSlotPickerOpen}
        onToggleVehicle={() => {
          const doc = activeActorDocRef.current;
          if (!doc) return;
          const pilotInfo = getPilotSpellInfo(doc as unknown as TypePlayer);
          if (!pilotInfo) return;
          const vehicles = Array.isArray(pilotInfo.spell.currentVehicles)
            ? pilotInfo.spell.currentVehicles
            : Array.isArray(pilotInfo.spell.vehicles)
              ? pilotInfo.spell.vehicles
              : [];
          const isActive = vehicles.some((v) => v.enabled);
          if (!isActive) {
            setVehiclePickerOpen(true);
            return;
          }
          setActiveActorDoc((prev) => {
            const pi = getPilotSpellInfo(prev);
            if (!pi) return prev;
            return toggleActiveVehicle(prev, pi);
          });
        }}
        onSwapVehicle={() => {
          setActiveActorDoc((prev) => {
            const pilotInfo = getPilotSpellInfo(prev);
            if (!pilotInfo) return prev;
            const vehicles = Array.isArray(pilotInfo.spell.currentVehicles)
              ? pilotInfo.spell.currentVehicles
              : Array.isArray(pilotInfo.spell.vehicles)
                ? pilotInfo.spell.vehicles
                : [];
            if (vehicles.length < 2) return prev;
            const currentIndex = vehicles.findIndex(
              (vehicle) => vehicle.enabled,
            );
            const nextIndex =
              currentIndex < 0 ? 0 : (currentIndex + 1) % vehicles.length;
            const updatedVehicles = vehicles.map((vehicle, index) => ({
              ...vehicle,
              enabled: index === nextIndex,
            }));
            return saveVehiclesAction(prev, pilotInfo, {
              vehicles: updatedVehicles,
              showInPlayerSheet: (
                pilotInfo.spell as { showInPlayerSheet?: boolean }
              ).showInPlayerSheet,
            });
          });
        }}
        onOpenSupportModules={() => setSupportPickerOpen(true)}
        prefillInput={chatComposerPrefill}
        onPrefillConsumed={() => setChatComposerPrefill(null)}
      />

      <DeleteConfirmationDialog
        open={clearLogsDialogOpen}
        onClose={() => setClearLogsDialogOpen(false)}
        onConfirm={() => {
          store.clearAll();
          clearEncounterMessages();
        }}
        title={t("Clear Chat Logs")}
        message={t(
          "Are you sure you want to delete all chat messages and roll history?",
        )}
        enableCtrlBypass={false}
      />

      {activeActorDoc && (
        <SlotPickerDialog
          open={equipmentSlotPickerOpen !== null}
          onClose={() => {
            setEquipmentSlotPickerOpen(null);
          }}
          slot={activeSlotForDialog}
          player={activeActorDoc as unknown as Record<string, unknown>}
          setPlayer={setActiveActorDoc}
          vehicleModules={dialogVehicleModules}
          openModuleOverride={dialogModuleActive}
          onSelectModule={(originalIndex) => {
            setActiveActorDoc((prev) => {
              const pilotInfo = getPilotSpellInfo(prev);
              if (!pilotInfo) return prev;
              return selectModuleForSlot(
                prev,
                pilotInfo,
                activeSlotForDialog,
                originalIndex,
              );
            });
          }}
          onDisableModule={() => {
            setActiveActorDoc((prev) => {
              const pilotInfo = getPilotSpellInfo(prev);
              if (!pilotInfo) return prev;
              return disableModuleForSlot(prev, pilotInfo, activeSlotForDialog);
            });
          }}
          onImportFromCompendium={() => {}}
          onCreateNewItem={() => {}}
          onClearOtherHandModule={() => {}}
        />
      )}

      <Dialog
        open={supportPickerOpen}
        onClose={() => setSupportPickerOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <PrecisionManufacturingIcon color="success" fontSize="small" />
          {t("Support Modules")}
        </DialogTitle>
        <DialogContent sx={{ pb: 1 }}>
          {equippedSupportModules.length === 0 ? (
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {t("No support modules installed on this vehicle.")}
            </Typography>
          ) : (
            <>
              <Typography
                variant="caption"
                gutterBottom
                sx={{
                  color: "text.secondary",
                  display: "block",
                }}
              >
                {t("Enable or disable support modules:")}
              </Typography>
              <List dense>
                {equippedSupportModules.map((module) => (
                  <ListItem key={module.originalIndex} disablePadding>
                    <ListItemButton
                      onClick={() => {
                        setActiveActorDoc((prev) => {
                          const pilotInfo = getPilotSpellInfo(prev);
                          if (!pilotInfo) return prev;
                          return toggleSupportModuleAction(
                            prev,
                            pilotInfo,
                            module.originalIndex,
                          );
                        });
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <Checkbox
                          edge="start"
                          checked={activeSupportModuleKeys.has(
                            module.key ?? module.name,
                          )}
                          disableRipple
                          size="small"
                          color="success"
                        />
                      </ListItemIcon>
                      <ListItemText
                        primary={module.customName || t(module.name)}
                        secondary={
                          <Box
                            sx={{
                              color: "text.secondary",
                              fontSize: "0.75rem",
                            }}
                          >
                            {module.isComplex && (
                              <Typography
                                variant="caption"
                                sx={{ fontWeight: 700, mr: 0.5 }}
                              >
                                {t("Complex")} -{" "}
                              </Typography>
                            )}
                            <NotesMarkdown
                              sx={{
                                display: "inline",
                                "& p": { display: "inline", m: 0 },
                              }}
                            >
                              {module.name === "pilot_custom_support"
                                ? module.description
                                : t(module.description || "")}
                            </NotesMarkdown>
                          </Box>
                        }
                        slotProps={{
                          primary: {
                            variant: "body2",
                            sx: {
                              fontWeight: activeSupportModuleKeys.has(
                                module.key ?? module.name,
                              )
                                ? 700
                                : 400,
                            },
                          },
                          secondary: {
                            component: "div",
                          },
                        }}
                      />
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSupportPickerOpen(false)} size="small">
            {t("Close")}
          </Button>
        </DialogActions>
      </Dialog>

      <VehicleEnterDialog
        open={vehiclePickerOpen}
        onClose={() => setVehiclePickerOpen(false)}
        title={t("Enter Vehicle")}
        vehicles={(() => {
          if (!activeActorDoc) return [];
          const pilotInfo = getPilotSpellInfo(
            activeActorDoc as unknown as TypePlayer,
          );
          if (!pilotInfo) return [];
          return Array.isArray(pilotInfo.spell.vehicles)
            ? pilotInfo.spell.vehicles
            : Array.isArray(pilotInfo.spell.currentVehicles)
              ? pilotInfo.spell.currentVehicles
              : [];
        })()}
        onEnter={(vehicleIndex: number) => {
          setActiveActorDoc((prev) => {
            const pilotInfo = getPilotSpellInfo(prev);
            if (!pilotInfo) return prev;
            return enterVehicleAction(prev, pilotInfo, vehicleIndex);
          });
        }}
      />
    </Box>
  );
};
