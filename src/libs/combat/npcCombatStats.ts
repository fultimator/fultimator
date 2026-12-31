import { calcHP, calcMP } from "../npcs";
import type { TypeNpc } from "../../types/Npcs";

export interface LegacyCombatStats {
  currentHp?: number;
  currentMp?: number;
  maxHp?: number;
  maxMp?: number;
  statusEffects?: unknown[];
  turns?: unknown[];
  combatNotes?: string;
  notes?: string;
  ultima?: number;
}

export interface NpcCombatStats {
  notes: string;
  currentHp: number;
  maxHp: number;
  currentMp: number;
  maxMp: number;
  turns: boolean[];
  statusEffects: unknown[];
  combatNotes: string;
  ultima?: number;
}

export function getTurnCount(rank?: string | null): number {
  if (rank === "soldier" || rank === "champion1" || !rank) return 1;
  if (rank === "elite") return 2;
  const match = rank.match(/champion(\d)/);
  return match ? parseInt(match[1], 10) : 1;
}

export function villainUltimaMax(villain?: string | null): number {
  if (villain === "minor") return 5;
  if (villain === "major") return 10;
  if (villain === "supreme") return 15;
  return 5;
}

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

const clampTo = (value: number, max: number) =>
  Math.min(Math.max(value, 0), max);

export function buildCombatStats(
  npc: TypeNpc,
  legacy?: LegacyCombatStats | null,
): NpcCombatStats {
  const { rank, villain } = npc as { rank?: string; villain?: string };
  const maxHp: number = calcHP(npc);
  const maxMp: number = calcMP(npc);
  const turnCount = getTurnCount(rank);

  const stats: NpcCombatStats = {
    notes: "",
    currentHp: maxHp,
    maxHp,
    currentMp: maxMp,
    maxMp,
    turns: new Array(turnCount).fill(false),
    statusEffects: [],
    combatNotes: "",
  };
  if (villain) stats.ultima = villainUltimaMax(villain);

  if (!legacy) return stats;

  if (isFiniteNumber(legacy.currentHp)) {
    stats.currentHp = clampTo(legacy.currentHp, maxHp);
  }
  if (isFiniteNumber(legacy.currentMp)) {
    stats.currentMp = clampTo(legacy.currentMp, maxMp);
  }
  if (Array.isArray(legacy.statusEffects)) {
    stats.statusEffects = [...legacy.statusEffects];
  }
  if (Array.isArray(legacy.turns)) {
    const savedTurns = legacy.turns;
    stats.turns = Array.from({ length: turnCount }, (_, i) =>
      Boolean(savedTurns[i]),
    );
  }
  if (typeof legacy.notes === "string") stats.notes = legacy.notes;
  if (typeof legacy.combatNotes === "string") {
    stats.combatNotes = legacy.combatNotes;
  } else if (typeof legacy.notes === "string") {
    stats.combatNotes = legacy.notes;
  }
  if (villain && isFiniteNumber(legacy.ultima)) stats.ultima = legacy.ultima;

  return stats;
}
