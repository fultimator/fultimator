import { BASIC_SPELLS_SLOT } from "./basics";
import { findOfficialSpell } from "./speciesGrants";

export const QA_ROLE_SPELLS = {
  mage: {
    fuids: [
      "boulder",
      "breath",
      "cursed-breath",
      "flares",
      "fulgur",
      "glacies",
      "iceberg",
      "ignis",
      "lux",
      "omega",
      "terra",
      "thunderbolt",
      "umbra",
      "ventus",
      "vortex",
    ],
    minLevel: {
      boulder: 30,
      flares: 30,
      iceberg: 30,
      thunderbolt: 30,
      vortex: 30,
    },
  },
  support: {
    fuids: [
      "aura",
      "awaken",
      "barrier",
      "cleanse",
      "divination",
      "elemental-shroud",
      "heal",
      "mirror",
      "quicken",
      "reinforce",
      "soul-shroud",
      "war-cry",
    ],
    championWarn: ["aura", "barrier", "elemental-shroud", "heal"],
  },
};

export const MAGIC_CHECK_FORMULAS = [
  ["insight", "willpower"],
  ["might", "willpower"],
];

const isChampion = (rank) => /^champion[1-6]$/.test(rank ?? "");

const isBasicOffensiveSpell = (spell) =>
  spell?._qaSlot === BASIC_SPELLS_SLOT && !!spell?.isOffensive;

const withMagicCheck = (spell, [attr1, attr2]) => ({
  ...spell,
  accuracy: { ...spell.accuracy, attr1, attr2 },
});

export function hasOffensiveBasicSpell(npc) {
  return (npc?.spells ?? []).some(isBasicOffensiveSpell);
}

export function getBasicSpellsMagicCheck(npc) {
  const spells = (npc?.spells ?? []).filter(isBasicOffensiveSpell);
  if (spells.length === 0) return null;
  const formula = MAGIC_CHECK_FORMULAS.find(([attr1, attr2]) =>
    spells.every(
      (s) => s.accuracy?.attr1 === attr1 && s.accuracy?.attr2 === attr2,
    ),
  );
  return formula ? formula[0] : null;
}

export function setBasicSpellsMagicCheck(npc, attr1) {
  const formula = MAGIC_CHECK_FORMULAS.find(([a1]) => a1 === attr1);
  if (!formula) return npc;
  return {
    ...npc,
    spells: (npc?.spells ?? []).map((s) =>
      isBasicOffensiveSpell(s) ? withMagicCheck(s, formula) : s,
    ),
  };
}

export function getRoleSpellOptions(npc) {
  const list = QA_ROLE_SPELLS[npc?.role];
  if (!list) return [];
  const level = Number(npc.lvl) || 0;
  return list.fuids
    .map((fuid) => {
      const spell = findOfficialSpell(fuid);
      if (!spell) return null;
      const minLevel = list.minLevel?.[fuid] ?? 0;
      return {
        fuid,
        name: spell.name,
        minLevel,
        locked: level < minLevel,
        championWarn:
          isChampion(npc.rank) && (list.championWarn ?? []).includes(fuid),
      };
    })
    .filter(Boolean);
}

export function isRoleSpellFuid(role, fuid) {
  return (QA_ROLE_SPELLS[role]?.fuids ?? []).includes(fuid);
}

export function hasBasicSpell(npc, fuid) {
  return (npc?.spells ?? []).some(
    (s) => s?.fuid === fuid && s?._qaSlot === BASIC_SPELLS_SLOT,
  );
}

export function toggleBasicSpell(npc, fuid) {
  if (hasBasicSpell(npc, fuid)) {
    return {
      ...npc,
      spells: (npc.spells ?? []).filter(
        (s) => !(s?.fuid === fuid && s?._qaSlot === BASIC_SPELLS_SLOT),
      ),
    };
  }
  const spell = findOfficialSpell(fuid);
  if (!spell) return npc;
  const current = getBasicSpellsMagicCheck(npc);
  const formula = spell.isOffensive
    ? MAGIC_CHECK_FORMULAS.find(([attr1]) => attr1 === current)
    : null;
  const added = {
    ...(formula ? withMagicCheck(spell, formula) : spell),
    _qaAdded: true,
    _qaSlot: BASIC_SPELLS_SLOT,
  };
  return { ...npc, spells: [...(npc.spells ?? []), added] };
}
