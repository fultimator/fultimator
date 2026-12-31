import { buildScaffoldItem } from "./scaffolds";

export { findCompendiumMatch } from "./scaffolds";
import {
  QA_CUSTOMIZATION_HP_ORIGIN,
  buildQaResourceEffect,
  findQaEffect,
  removeQaEffect,
  setQaEffect,
} from "./effects";

export const CUSTOMIZATION_SLOT = "customization";
const IMMUNITY_KEY_PREFIX = "customization-immunity-";

const rule = (key, page) => ({
  key,
  list: "special",
  ref: { book: "bestiary", page },
});
const action = (key, page) => ({
  key,
  list: "actions",
  ref: { book: "bestiary", page },
});

export const QA_CUSTOMIZATION = {
  brute: {
    alternative: { kind: "hp", amount: 10 },
    options: [
      rule("bad-temper", 32),
      rule("collateral-damage", 32),
      rule("die-hard", 32),
      rule("special-armor", 32),
      rule("vengeful-attack", 32),
    ],
  },
  hunter: {
    alternative: { kind: "roleSkill" },
    options: [
      rule("emergency-camouflage", 36),
      rule("false-sense-of-security", 36),
      rule("lightning-fast", 36),
      rule("special-resistance", 36),
    ],
  },
  mage: {
    alternative: { kind: "immunity" },
    options: [
      rule("collateral-damage", 40),
      rule("overwhelm", 40),
      rule("soulburst", 40),
    ],
  },
  saboteur: {
    alternative: { kind: "roleSkill" },
    options: [
      rule("aura-of-unease", 44),
      rule("entangle", 44),
      rule("exhausting-compromise", 44),
      rule("hindering-specialist", 44),
      rule("syphon-mind", 44),
    ],
  },
  sentinel: {
    alternative: { kind: "roleSkill" },
    options: [
      rule("intercept", 48),
      rule("threaten", 48),
      rule("vulnerability-block", 48),
      rule("unwavering-support", 48),
    ],
  },
  support: {
    alternative: { kind: "roleSkill" },
    options: [
      action("advise", 52),
      action("inspire", 52),
      rule("vulnerability-block", 52),
    ],
  },
};

export function getCustomization(role) {
  return QA_CUSTOMIZATION[role] ?? null;
}

export function hasCustomization(rank) {
  return !rank || rank === "soldier" || rank === "elite";
}

export function isCustomizationSlot(slot) {
  return typeof slot === "string" && slot.startsWith(CUSTOMIZATION_SLOT);
}

export function isCustomizationSlotApplicable(npc, slot) {
  if (!hasCustomization(npc?.rank)) return false;
  if (slot === CUSTOMIZATION_SLOT) return true;
  return (getCustomization(npc?.role)?.options ?? []).some(
    (o) => optionSlot(o.key) === slot,
  );
}

export function customizationHasText(npc) {
  return ["special", "actions"]
    .flatMap((list) => npc?.[list] ?? [])
    .some(
      (item) =>
        isCustomizationSlot(item?._qaSlot) && (item.effect ?? "").trim() !== "",
    );
}

export function optionSlot(key) {
  return `${CUSTOMIZATION_SLOT}-${key}`;
}

export function customizationImmunityType(npc) {
  const key = Object.keys(npc?.qaSelections ?? {}).find(
    (k) => k.startsWith(IMMUNITY_KEY_PREFIX) && npc.qaSelections[k],
  );
  return key ? key.slice(IMMUNITY_KEY_PREFIX.length) : null;
}

function slotItems(npc, slot) {
  return ["special", "actions"].flatMap((list) =>
    (npc?.[list] ?? []).filter((item) => item?._qaSlot === slot),
  );
}

export function getCustomizationPick(npc) {
  if (findQaEffect(npc, QA_CUSTOMIZATION_HP_ORIGIN)) return { kind: "hp" };
  const type = customizationImmunityType(npc);
  if (type) return { kind: "immunity", type };
  if (slotItems(npc, CUSTOMIZATION_SLOT).length > 0) {
    return { kind: "roleSkill" };
  }
  const option = (getCustomization(npc?.role)?.options ?? []).find(
    (o) => slotItems(npc, optionSlot(o.key)).length > 0,
  );
  if (option) return { kind: "option", key: option.key };
  const anyOption = ["special", "actions"]
    .flatMap((list) => npc?.[list] ?? [])
    .find(
      (item) =>
        isCustomizationSlot(item?._qaSlot) &&
        item._qaSlot !== CUSTOMIZATION_SLOT,
    );
  return anyOption ? { kind: "option", key: null } : null;
}

export function clearCustomization(npc) {
  let next = removeQaEffect(npc, QA_CUSTOMIZATION_HP_ORIGIN);
  const type = customizationImmunityType(next);
  if (
    type ||
    Object.keys(next.qaSelections ?? {}).some((k) =>
      k.startsWith(IMMUNITY_KEY_PREFIX),
    )
  ) {
    const qaSelections = { ...next.qaSelections };
    for (const key of Object.keys(qaSelections)) {
      if (key.startsWith(IMMUNITY_KEY_PREFIX)) delete qaSelections[key];
    }
    next = { ...next, qaSelections };
    if (type && next.affinities?.[type] === "im") {
      next = { ...next, affinities: { ...next.affinities, [type]: "no" } };
    }
  }
  for (const list of ["special", "actions"]) {
    if (
      !(next[list] ?? []).some((item) => isCustomizationSlot(item?._qaSlot))
    ) {
      continue;
    }
    next = {
      ...next,
      [list]: next[list].filter((item) => !isCustomizationSlot(item?._qaSlot)),
    };
  }
  return next;
}

export function qaCustomizationHpEffect(amount) {
  return buildQaResourceEffect({
    origin: QA_CUSTOMIZATION_HP_ORIGIN,
    name: "Quick Assembly: Customization HP",
    resource: "hp",
    amount,
  });
}

export function pickCustomizationHp(npc, amount) {
  return setQaEffect(clearCustomization(npc), qaCustomizationHpEffect(amount));
}

export function pickCustomizationImmunity(npc, type) {
  const next = clearCustomization(npc);
  return {
    ...next,
    affinities: { ...next.affinities, [type]: "im" },
    qaSelections: {
      ...next.qaSelections,
      [`${IMMUNITY_KEY_PREFIX}${type}`]: true,
    },
  };
}

export function pickCustomizationOption(npc, option, compendiumMatch) {
  const next = clearCustomization(npc);
  const item = {
    ...buildScaffoldItem(option, compendiumMatch),
    _qaAdded: true,
    _qaSlot: optionSlot(option.key),
  };
  return { ...next, [option.list]: [...(next[option.list] ?? []), item] };
}
