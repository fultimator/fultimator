import { getDb, notifyAllListeners } from "../platform/idb";

// Canonical export format - matches the original fultimator-desktop schema.
const STORE_TO_KEY: Record<string, string> = {
  "npc-personal": "npcs",
  "player-personal": "pcs",
  encounters: "encounters",
};

// Reverse map derived from STORE_TO_KEY.
const KEY_TO_STORE: Record<string, string> = Object.fromEntries(
  Object.entries(STORE_TO_KEY).map(([store, key]) => [key, store]),
);

/** Download the database as fultimatordb.json using the traditional key names. */
export async function exportDatabase(): Promise<void> {
  const db = await getDb();
  const snapshot: Record<string, unknown[]> = {};
  for (const [store, key] of Object.entries(STORE_TO_KEY)) {
    snapshot[key] = await db.getAll(store);
  }
  const blob = new Blob([JSON.stringify(snapshot)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "fultimatordb.json";
  a.click();
  URL.revokeObjectURL(url);
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Legacy desktop stored timestamps as ISO strings; coerce to epoch ms for sorting.
function coerceTimestamp(value: unknown): unknown {
  if (typeof value !== "string") return value;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? value : parsed;
}

type PlainRecord = Record<string, unknown>;

const isPlainRecord = (value: unknown): value is PlainRecord =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function oldIdOf(record: unknown): string | null {
  if (!isPlainRecord(record)) return null;
  const { id } = record;
  if (typeof id === "string" && id !== "") return id;
  if (typeof id === "number" && Number.isFinite(id)) return String(id);
  return null;
}

function normaliseRecord(
  record: unknown,
  newId: string,
  legacyId: string | null,
): unknown {
  if (!isPlainRecord(record)) return record;
  // Strip Firestore-only fields - local records can never be published,
  // and the original uid would lock the record to a foreign Firebase account.
  const { published: _pub, uid: _uid, ...rest } = record;
  return {
    ...rest,
    id: newId,
    ...(legacyId !== null ? { legacyId } : {}),
    ...("createdAt" in record
      ? { createdAt: coerceTimestamp(record.createdAt) }
      : {}),
    ...("updatedAt" in record
      ? { updatedAt: coerceTimestamp(record.updatedAt) }
      : {}),
  };
}

function rekeyRecords(
  records: unknown[],
  idMap: Map<string, string>,
): unknown[] {
  return records.map((record) => {
    const oldId = oldIdOf(record);
    const keepId =
      isPlainRecord(record) &&
      typeof record.id === "string" &&
      UUID_RE.test(record.id);
    const newId = keepId
      ? ((record as PlainRecord).id as string)
      : crypto.randomUUID();
    if (oldId !== null) idMap.set(oldId, newId);
    return normaliseRecord(record, newId, keepId ? null : oldId);
  });
}

function remapEntryIds(entries: unknown, idMap: Map<string, string>): unknown {
  if (!Array.isArray(entries)) return entries;
  return entries.map((entry) => {
    if (!isPlainRecord(entry)) return entry;
    const next: PlainRecord = { ...entry };
    const entryId = oldIdOf(entry);
    if (entryId !== null && idMap.has(entryId)) next.id = idMap.get(entryId);
    const sourceId = entry.sourceDocId;
    if (
      (typeof sourceId === "string" || typeof sourceId === "number") &&
      idMap.has(String(sourceId))
    ) {
      next.sourceDocId = idMap.get(String(sourceId));
    }
    return next;
  });
}

/** Re-key imported records and keep encounter actor references pointing at them. */
export function remapImportedIds(
  raw: Record<string, unknown[]>,
): Record<string, unknown[]> {
  const npcIds = new Map<string, string>();
  const pcIds = new Map<string, string>();
  const result: Record<string, unknown[]> = {};

  if (Array.isArray(raw.npcs)) result.npcs = rekeyRecords(raw.npcs, npcIds);
  if (Array.isArray(raw.pcs)) result.pcs = rekeyRecords(raw.pcs, pcIds);
  if (Array.isArray(raw.encounters)) {
    const encounterIds = new Map<string, string>();
    result.encounters = rekeyRecords(raw.encounters, encounterIds).map(
      (encounter) => {
        if (!isPlainRecord(encounter)) return encounter;
        const next: PlainRecord = { ...encounter };
        for (const key of ["selectedNPCs", "unresolvedNpcRefs"]) {
          if (key in next) next[key] = remapEntryIds(next[key], npcIds);
        }
        if ("selectedPCs" in next) {
          next.selectedPCs = remapEntryIds(next.selectedPCs, pcIds);
        }
        return next;
      },
    );
  }
  return result;
}

/** Replace the database from an imported fultimatordb.json file. */
export async function importDatabase(file: File): Promise<void> {
  const text = await file.text();
  const raw = JSON.parse(text) as Record<string, unknown[]>;
  const remapped = remapImportedIds(raw);
  const db = await getDb();
  for (const [key, store] of Object.entries(KEY_TO_STORE)) {
    if (!(key in remapped)) continue;
    const records = remapped[key];
    const tx = db.transaction(store, "readwrite");
    await tx.store.clear();
    for (const record of records) await tx.store.put(record);
    await tx.done;
  }
  notifyAllListeners();
}
