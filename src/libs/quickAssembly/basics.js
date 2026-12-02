const attack = (key, attr1, attr2, damage, effect = null) => ({
  key,
  name:
    key === "strong" ? "role_basic_strong_attack" : "role_basic_normal_attack",
  attr1,
  attr2,
  damage,
  effect,
});

export const QA_ROLE_BASIC_ATTACKS = {
  brute: [
    attack("normal", "dexterity", "might", 5, "role_basic_brute_normal_effect"),
    attack("strong", "might", "might", 10),
  ],
  hunter: [
    attack(
      "normal",
      "dexterity",
      "insight",
      10,
      "role_basic_hunter_normal_effect",
    ),
  ],
  mage: [attack("normal", "insight", "willpower", 5)],
  saboteur: [
    attack(
      "normal",
      "dexterity",
      "insight",
      5,
      "role_basic_saboteur_normal_effect",
    ),
  ],
  sentinel: [
    attack(
      "normal",
      "dexterity",
      "might",
      5,
      "role_basic_sentinel_normal_effect",
    ),
    attack("strong", "dexterity", "might", 10),
  ],
  support: [attack("normal", "insight", "willpower", 5)],
};

export const BASIC_SPELLS_SLOT = "basic-spells";
export const BASIC_SPELLS_MP_SLOT = "basic-spells-mp";
export const BASIC_SPELLS_MP_BONUS = 10;

const SPELL_ROLES = new Set(["mage", "support"]);

export function getRoleBasicAttacks(role) {
  return QA_ROLE_BASIC_ATTACKS[role] ?? [];
}

export function roleHasBasicSpells(role) {
  return SPELL_ROLES.has(role);
}

export function basicAttackSlot(role, key) {
  return `basic-${role}-${key}`;
}

export function buildBasicAttack(template, role, t) {
  return {
    itemType: "basic",
    name: t(template.name),
    fuid: "",
    range: "melee",
    accuracy: {
      attr1: template.attr1,
      attr2: template.attr2,
      value: 0,
      defense: "def",
    },
    damage: { value: template.damage, type: "physical", hrZero: false },
    effect: template.effect ? t(template.effect) : "",
    _qaAdded: true,
    _qaSlot: basicAttackSlot(role, template.key),
  };
}

const isRoleNpc = (npc) => !!npc?.role && npc.role !== "custom";

export function isFreeBasicAttack(npc, attack) {
  if (!isRoleNpc(npc) || typeof attack?._qaSlot !== "string") return false;
  return attack._qaSlot.startsWith(`basic-${npc.role}-`);
}

export function hasBasicSpellsMp(npc) {
  return (
    isRoleNpc(npc) &&
    roleHasBasicSpells(npc.role) &&
    !!npc.qaSelections?.[BASIC_SPELLS_MP_SLOT]
  );
}

export function basicSpellCap(npc) {
  if (!isRoleNpc(npc) || !roleHasBasicSpells(npc.role)) return 0;
  return hasBasicSpellsMp(npc) ? 1 : 2;
}

export function countBasicSpells(npc) {
  return (npc?.spells ?? []).filter((s) => s?._qaSlot === BASIC_SPELLS_SLOT)
    .length;
}

export function freeBasicSpellCount(npc) {
  return Math.min(countBasicSpells(npc), basicSpellCap(npc));
}

export function freeBasicMp(npc) {
  return hasBasicSpellsMp(npc) ? BASIC_SPELLS_MP_BONUS : 0;
}
