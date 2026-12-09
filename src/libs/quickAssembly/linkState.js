import { roleHasBasicSpells, BASIC_SPELLS_SLOT } from "./basics";
import { getAllGrants, getRankGrants } from "./levelGrants";
import {
  isCustomizationSlot,
  isCustomizationSlotApplicable,
} from "./customization";

export const QA_LINKED = "linked";
export const QA_ORPHANED = "orphaned";

export function isQaItem(item) {
  return !!item && (item._qaAdded === true || typeof item._qaSlot === "string");
}

function isSlotApplicable(npc, slot) {
  const role = npc.role;
  if (typeof slot !== "string") return true;

  if (slot === BASIC_SPELLS_SLOT) return roleHasBasicSpells(role);
  if (slot.startsWith("basic-")) return slot.startsWith(`basic-${role}-`);

  if (slot.startsWith("level-")) {
    const level = Number(slot.slice("level-".length));
    return getAllGrants(role, npc.lvl).some(
      (g) => g.level === level && !g.locked,
    );
  }

  if (slot.startsWith("rank-")) {
    const kind = slot.slice("rank-".length);
    return getRankGrants(npc.rank).some((g) => g.kind === kind);
  }

  if (isCustomizationSlot(slot))
    return isCustomizationSlotApplicable(npc, slot);

  if (slot.startsWith("neg-")) {
    return (npc.qaNegativeSkills ?? []).some((n) =>
      slot.startsWith(`neg-${n.id}-`),
    );
  }

  return true;
}

export function getQaLinkState(npc, item) {
  if (!isQaItem(item)) return null;
  if (!npc?.role || npc.role === "custom") return QA_ORPHANED;
  return isSlotApplicable(npc, item._qaSlot) ? QA_LINKED : QA_ORPHANED;
}
