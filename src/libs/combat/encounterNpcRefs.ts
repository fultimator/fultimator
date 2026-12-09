import { applyNpcPostLoadTransforms } from "../actor/npcTransforms";
import type { TypeNpc } from "../../types/Npcs";
import { buildCombatStats, type LegacyCombatStats } from "./npcCombatStats";

export type NpcEntryKind = "reference" | "damaged" | "snapshot" | "unknown";

type AnyRecord = Record<string, unknown>;

export interface LegacyBackup {
  npcs: unknown[];
  savedAt: number;
}

export interface ResolveOptions {
  mapSnapshot?: (npc: AnyRecord) => AnyRecord;
  getLibrary?: () => Promise<unknown[]>;
}

export interface ResolveResult {
  entries: AnyRecord[];
  unresolved: unknown[];
  restoredBackups: unknown[];
  restoredCount: number;
}

export interface EncounterNpcUpgrade {
  selectedNPCs: AnyRecord[];
  unresolvedNpcRefs: unknown[];
  legacyBackup: LegacyBackup | undefined;
  restoredCount: number;
}

const isRecord = (value: unknown): value is AnyRecord =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const hasItems = (value: unknown) => Array.isArray(value) && value.length > 0;

const IDENTITY_KEYS = [
  "name",
  "attributes",
  "lvl",
  "schemaVersion",
  "sourceDocId",
] as const;

const EMPTY_LIST_KEYS = [
  "attacks",
  "spells",
  "special",
  "actions",
  "weaponattacks",
] as const;

export function npcEntryId(entry: unknown): string | null {
  if (!isRecord(entry)) return null;
  const { id } = entry;
  if (typeof id === "string" && id !== "") return id;
  if (typeof id === "number" && Number.isFinite(id)) return String(id);
  return null;
}

export function classifyNpcEntry(entry: unknown): NpcEntryKind {
  if (!isRecord(entry)) return "unknown";
  const id = npcEntryId(entry);
  const hasIdentity = IDENTITY_KEYS.some((key) => entry[key] !== undefined);
  if (id !== null && !hasIdentity) return "reference";
  if (
    id !== null &&
    !entry.name &&
    !entry.sourceDocId &&
    entry.lvl === 1 &&
    !EMPTY_LIST_KEYS.some((key) => hasItems(entry[key]))
  ) {
    return "damaged";
  }
  if (
    entry.name !== undefined ||
    entry.attributes !== undefined ||
    entry.sourceDocId !== undefined
  ) {
    return "snapshot";
  }
  return "unknown";
}

export function restoreNpcEntry(
  libraryNpc: AnyRecord,
  entry: AnyRecord,
  fallbackIndex = 0,
): AnyRecord {
  const transformed = applyNpcPostLoadTransforms(
    libraryNpc as unknown as TypeNpc,
  );
  const libraryId = npcEntryId(libraryNpc) ?? npcEntryId(entry) ?? "";
  const combatId =
    typeof entry.combatId === "string" && entry.combatId !== ""
      ? entry.combatId
      : `${libraryId}-${fallbackIndex}-legacy`;
  return {
    ...transformed,
    id: libraryId,
    sourceDocId: libraryId,
    sourceCollection: "npc-personal",
    combatId,
    combatStats: buildCombatStats(
      transformed,
      entry.combatStats as LegacyCombatStats | undefined,
    ),
  };
}

const backupKey = (entry: unknown) =>
  isRecord(entry) && typeof entry.combatId === "string"
    ? entry.combatId
    : JSON.stringify(entry);

export function mergeLegacyBackup(
  existing: unknown,
  added: unknown[],
): LegacyBackup | undefined {
  const current =
    isRecord(existing) && Array.isArray(existing.npcs)
      ? (existing as unknown as LegacyBackup)
      : undefined;
  if (added.length === 0) return current;
  const npcs = [...(current?.npcs ?? [])];
  const seen = new Set(npcs.map(backupKey));
  for (const entry of added) {
    const key = backupKey(entry);
    if (seen.has(key)) continue;
    seen.add(key);
    npcs.push(entry);
  }
  return { npcs, savedAt: current?.savedAt ?? Date.now() };
}

export async function resolveNpcEntries(
  raw: unknown,
  getNpc: (id: string) => Promise<unknown>,
  options: ResolveOptions = {},
): Promise<ResolveResult> {
  const list = Array.isArray(raw) ? raw : [];
  const kinds = list.map(classifyNpcEntry);
  const mapSnapshot =
    options.mapSnapshot ??
    ((npc: AnyRecord) =>
      applyNpcPostLoadTransforms(
        npc as unknown as TypeNpc,
      ) as unknown as AnyRecord);

  const ids: string[] = [];
  list.forEach((entry, index) => {
    if (kinds[index] !== "reference" && kinds[index] !== "damaged") return;
    const id = npcEntryId(entry);
    if (id !== null && !ids.includes(id)) ids.push(id);
  });

  const found = new Map<string, AnyRecord>();
  await Promise.all(
    ids.map(async (id) => {
      try {
        const npc = await getNpc(id);
        if (isRecord(npc)) found.set(id, { ...npc, id: npcEntryId(npc) ?? id });
      } catch {
        return;
      }
    }),
  );

  const missing = ids.filter((id) => !found.has(id));
  if (missing.length > 0 && options.getLibrary) {
    const library = await options.getLibrary().catch((): unknown[] => []);
    for (const id of missing) {
      const matches = library.filter(
        (record): record is AnyRecord =>
          isRecord(record) &&
          record.legacyId !== undefined &&
          record.legacyId !== null &&
          String(record.legacyId) === id,
      );
      if (matches.length === 1) {
        const [match] = matches;
        found.set(id, { ...match, id: npcEntryId(match) ?? id });
      }
    }
  }

  const entries: AnyRecord[] = [];
  const unresolved: unknown[] = [];
  const restoredBackups: unknown[] = [];

  list.forEach((entry, index) => {
    const kind = kinds[index];
    if (kind === "snapshot") {
      entries.push(mapSnapshot(entry as AnyRecord));
      return;
    }
    if (kind === "unknown") {
      unresolved.push(entry);
      return;
    }
    const id = npcEntryId(entry);
    const hit = id === null ? undefined : found.get(id);
    if (!hit) {
      unresolved.push(entry);
      return;
    }
    entries.push(restoreNpcEntry(hit, entry as AnyRecord, index));
    restoredBackups.push(entry);
  });

  return {
    entries,
    unresolved,
    restoredBackups,
    restoredCount: restoredBackups.length,
  };
}

export async function upgradeEncounterNpcs(
  encounter: AnyRecord,
  getNpc: (id: string) => Promise<unknown>,
  options: ResolveOptions = {},
): Promise<EncounterNpcUpgrade> {
  const selected = Array.isArray(encounter.selectedNPCs)
    ? encounter.selectedNPCs
    : [];
  const previouslyUnresolved = Array.isArray(encounter.unresolvedNpcRefs)
    ? encounter.unresolvedNpcRefs
    : [];
  const result = await resolveNpcEntries(
    [...selected, ...previouslyUnresolved],
    getNpc,
    options,
  );
  return {
    selectedNPCs: result.entries,
    unresolvedNpcRefs: result.unresolved,
    legacyBackup: mergeLegacyBackup(
      encounter.legacyBackup,
      result.restoredBackups,
    ),
    restoredCount: result.restoredCount,
  };
}

export function withLegacyNpcFields<T extends AnyRecord>(
  doc: T,
  unresolvedNpcRefs: unknown[],
  legacyBackup: LegacyBackup | undefined,
): T {
  const next: AnyRecord = { ...doc };
  if (unresolvedNpcRefs.length > 0) next.unresolvedNpcRefs = unresolvedNpcRefs;
  else delete next.unresolvedNpcRefs;
  if (legacyBackup) next.legacyBackup = legacyBackup;
  else delete next.legacyBackup;
  return next as T;
}
