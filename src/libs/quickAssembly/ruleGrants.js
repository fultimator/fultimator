import { basicAttackSlot } from "./basics";

export const QA_RULE_GRANT_LEVELS = {
  mage: [{ level: 10, effect: "normalMdef" }],
  hunter: [{ level: 30, effect: "ignoreResCrisis" }],
  saboteur: [{ level: 30, effect: "ignoreResNotCrisis" }],
};

export function ruleGrantFlagSlot(level) {
  return `level-${level}`;
}

export function findBasicNormalAttack(npc) {
  const slot = basicAttackSlot(npc?.role, "normal");
  return (npc?.attacks ?? []).find((a) => a?._qaSlot === slot) ?? null;
}

export function isRuleGrantApplied(npc, { effect, level }) {
  if (effect === "normalMdef") {
    return findBasicNormalAttack(npc)?.accuracy?.defense === "mdef";
  }
  return !!npc?.qaSelections?.[ruleGrantFlagSlot(level)];
}

export function appliedRuleGrantCount(npc) {
  if (!npc?.role || npc.role === "custom") return 0;
  const lvl = Number(npc.lvl) || 0;
  return (QA_RULE_GRANT_LEVELS[npc.role] ?? []).filter(
    (grant) => grant.level <= lvl && isRuleGrantApplied(npc, grant),
  ).length;
}

export function setRuleGrantApplied(npc, { effect, level }, on) {
  if (effect === "normalMdef") {
    const slot = basicAttackSlot(npc.role, "normal");
    return {
      ...npc,
      attacks: (npc.attacks ?? []).map((a) =>
        a?._qaSlot === slot
          ? { ...a, accuracy: { ...a.accuracy, defense: on ? "mdef" : "def" } }
          : a,
      ),
    };
  }
  return {
    ...npc,
    qaSelections: { ...npc.qaSelections, [ruleGrantFlagSlot(level)]: on },
  };
}
