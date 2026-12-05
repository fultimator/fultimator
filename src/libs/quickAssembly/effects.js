export const QA_ROLE_HP_ORIGIN = "qa:role-hp";
export const QA_BASIC_SPELLS_MP_ORIGIN = "qa:basic-spells-mp";
export const QA_SPECIES_HP_ORIGIN = "qa:species-hp";
export const QA_CUSTOMIZATION_HP_ORIGIN = "qa:customization-hp";

export function buildQaResourceEffect({ origin, name, resource, amount }) {
  return {
    id: origin,
    name,
    origin,
    behaviors: [
      {
        id: `${origin}:max-${resource}`,
        name,
        trigger: { kind: "passive" },
        changes: [
          { key: `maxResource.${resource}`, mode: 2, value: String(amount) },
        ],
      },
    ],
  };
}

export function isQaEffect(effect) {
  return typeof effect?.origin === "string" && effect.origin.startsWith("qa:");
}

export function findQaEffect(npc, origin) {
  return (npc?.effects ?? []).find((e) => e.origin === origin) ?? null;
}

export function removeQaEffect(npc, origin) {
  if (!findQaEffect(npc, origin)) return npc;
  const effects = npc.effects.filter((e) => e.origin !== origin);
  const next = { ...npc, effects };
  if (effects.length === 0) delete next.effects;
  return next;
}

export function setQaEffect(npc, effect) {
  const rest = (npc.effects ?? []).filter((e) => e.origin !== effect.origin);
  return { ...npc, effects: [...rest, effect] };
}

export function qaEffectAmount(npc, origin, resource) {
  const effect = findQaEffect(npc, origin);
  if (!effect || effect.disabled) return 0;
  const key = `maxResource.${resource}`;
  return (effect.behaviors ?? [])
    .flatMap((b) => b.changes ?? [])
    .filter((c) => c.key === key && c.mode === 2)
    .reduce((sum, c) => sum + (Number(c.value) || 0), 0);
}

export function qaPaidEffectAmount(npc, resource) {
  return (npc?.effects ?? [])
    .filter(
      (e) =>
        (e.origin?.startsWith("qa:species-") ||
          e.origin?.startsWith("qa:customization-")) &&
        !e.disabled,
    )
    .flatMap((e) => e.behaviors ?? [])
    .flatMap((b) => b.changes ?? [])
    .filter((c) => c.key === `maxResource.${resource}` && c.mode === 2)
    .reduce((sum, c) => sum + (Number(c.value) || 0), 0);
}

export function qaSpeciesHpEffect(amount) {
  return buildQaResourceEffect({
    origin: QA_SPECIES_HP_ORIGIN,
    name: "Quick Assembly: Species HP",
    resource: "hp",
    amount,
  });
}

export function qaRoleHpEffect(amount) {
  return buildQaResourceEffect({
    origin: QA_ROLE_HP_ORIGIN,
    name: "Quick Assembly: Role HP",
    resource: "hp",
    amount,
  });
}

export function qaBasicSpellsMpEffect(amount) {
  return buildQaResourceEffect({
    origin: QA_BASIC_SPELLS_MP_ORIGIN,
    name: "Quick Assembly: Basic Spells MP",
    resource: "mp",
    amount,
  });
}

function addResourceBonus(npc, resource, amount) {
  if (npc.resources?.[resource]) {
    const current = Number(npc.resources[resource].bonus) || 0;
    return {
      ...npc,
      resources: {
        ...npc.resources,
        [resource]: { ...npc.resources[resource], bonus: current + amount },
      },
    };
  }
  const current = Number(npc.extra?.[resource]) || 0;
  return { ...npc, extra: { ...npc.extra, [resource]: current + amount } };
}

export function foldQaEffectsIntoBonuses(npc) {
  let next = npc;
  for (const [origin, resource] of [
    [QA_ROLE_HP_ORIGIN, "hp"],
    [QA_BASIC_SPELLS_MP_ORIGIN, "mp"],
    [QA_SPECIES_HP_ORIGIN, "hp"],
    [QA_CUSTOMIZATION_HP_ORIGIN, "hp"],
  ]) {
    const amount = qaEffectAmount(next, origin, resource);
    if (amount) next = addResourceBonus(next, resource, amount);
    next = removeQaEffect(next, origin);
  }
  return next;
}
