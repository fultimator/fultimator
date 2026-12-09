import { resolveActorEffects } from "./actorEffectsResolver";
import { qaPaidEffectAmount } from "./quickAssembly/effects";
import { getFreeImmunities } from "../forms/rendering/config/actorConfigs/npcSpeciesEffects";
import { appliedRuleGrantCount } from "./quickAssembly/ruleGrants";
import { freeBasicSpellCount, isFreeBasicAttack } from "./quickAssembly/basics";
const SPECIES_BENEFITS = {
  Construct: {
    affinities: [
      { type: "poison", value: "im" },
      { type: "earth", value: "rs" },
    ],
    immunities: ["poisoned"],
  },
  Elemental: {
    affinities: [{ type: "poison", value: "im" }],
    immunities: ["poisoned"],
  },
  Undead: {
    affinities: [
      { type: "dark", value: "im" },
      { type: "poison", value: "im" },
    ],
    immunities: ["poisoned"],
  },
  Plant: {
    immunities: ["dazed", "shaken", "enraged"],
  },
};

export function ensureSpeciesGrants(npc) {
  if (npc.speciesGrants) {
    return npc;
  }

  const benefits = SPECIES_BENEFITS[npc.species] || {};
  const speciesGrants = {};

  if (benefits.affinities?.length) {
    const affinities = {};
    benefits.affinities.forEach((grant) => {
      if (npc.affinities?.[grant.type] === grant.value) {
        affinities[grant.type] = grant.value;
      }
    });
    if (Object.keys(affinities).length > 0) {
      speciesGrants.affinities = affinities;
    }
  }

  if (benefits.immunities?.length) {
    const immunities = {};
    benefits.immunities.forEach((status) => {
      if (npc.immunities?.[status] === true) {
        immunities[status] = true;
      }
    });
    if (Object.keys(immunities).length > 0) {
      speciesGrants.immunities = immunities;
    }
  }

  return Object.keys(speciesGrants).length > 0
    ? { ...npc, speciesGrants }
    : npc;
}

export function calcHP(npc) {
  if (!npc || !npc.attributes) return 0;
  const might = npc.attributes.might?.base ?? 8;
  const lvl = Number(npc.lvl) || 1;
  let hp = 2 * lvl + 5 * might;

  // Skill Extra HP
  const hpBonus = npc.resources?.hp?.bonus ?? npc.extra?.hp ?? 0;
  if (hpBonus) {
    hp += parseInt(hpBonus);
  }
  hp += resolveActorEffects(npc).maxResource.hp;

  // Rank
  if (npc.rank === "champion1") {
    hp = hp * 1;
  }

  if (npc.rank === "elite" || npc.rank === "champion2") {
    hp = hp * 2;
  }

  if (npc.rank === "champion3") {
    hp = hp * 3;
  }

  if (npc.rank === "champion4") {
    hp = hp * 4;
  }

  if (npc.rank === "champion5") {
    hp = hp * 5;
  }

  if (npc.rank === "champion6") {
    hp = hp * 6;
  }

  if (npc.rank === "companion") {
    const sl = npc.companionlvl || 1;
    const lvl = npc.companionpclvl || 5;
    const extraHP =
      npc.resources?.hp?.bonus ?? (npc.extra?.hp ? parseInt(npc.extra.hp) : 0);
    hp = sl * might + Math.floor(lvl / 2) + extraHP;
  }

  if (npc.rank === "groupvehicle") {
    hp = hp * 1;
  }

  return hp;
}

export function calcMP(npc) {
  if (!npc || !npc.attributes) return 0;
  const willpower =
    npc.attributes.willpower?.base ??
    (typeof npc.attributes.willpower === "number"
      ? npc.attributes.willpower
      : undefined) ??
    npc.attributes.will?.base ??
    (typeof npc.attributes.will === "number"
      ? npc.attributes.will
      : undefined) ??
    8;
  const lvl = Number(npc.lvl) || 1;
  let mp = lvl + 5 * willpower;
  // Skill Extra MP
  const mpBonus = npc.resources?.mp?.bonus ?? npc.extra?.mp ?? 0;
  if (mpBonus) {
    mp += parseInt(mpBonus);
  }
  mp += resolveActorEffects(npc).maxResource.mp;
  // Rank
  if (
    npc.rank === "champion1" ||
    npc.rank === "champion2" ||
    npc.rank === "champion3" ||
    npc.rank === "champion4" ||
    npc.rank === "champion5" ||
    npc.rank === "champion6"
  ) {
    mp = mp * 2;
  }

  return mp;
}

export function calcInit(npc) {
  if (!npc || !npc.attributes) return 0;
  const dexterity = npc.attributes.dexterity?.base ?? 8;
  const insight = npc.attributes.insight?.base ?? 8;
  let init = (dexterity + insight) / 2;

  // Skill Extra Init
  const initBonus = npc.derived?.init?.bonus ?? npc.extra?.extrainit ?? 0;
  let flatinit = Number(initBonus);
  if (!isNaN(flatinit)) {
    init += flatinit;
  }

  if (npc.features?.init?.enabled ?? npc.extra?.init) {
    init += 4;
  }

  // Rank
  if (npc.rank === "champion1") {
    init = init + 1;
  }
  if (npc.rank === "elite" || npc.rank === "champion2") {
    init = init + 2;
  }
  if (npc.rank === "champion3") {
    init = init + 3;
  }
  if (npc.rank === "champion4") {
    init = init + 4;
  }
  if (npc.rank === "champion5") {
    init = init + 5;
  }
  if (npc.rank === "champion6") {
    init = init + 6;
  }
  if (npc.rank === "groupvehicle") {
    init = 0;
  }

  // Armor
  if (npc.armor?.init) {
    init += npc.armor?.init;
  }

  return init;
}

const LEGACY_DEFENSE_KEYS = {
  def: ["def", "defOverride"],
  mdef: ["mDef", "mDefOverride"],
};

export function getNpcDefense(npc, key) {
  const d = npc?.derived?.[key];
  if (d) {
    return {
      bonus: Number(d.bonus) || 0,
      override: d.override === undefined ? undefined : Number(d.override) || 0,
    };
  }
  const [valueKey, overrideKey] = LEGACY_DEFENSE_KEYS[key];
  const extra = npc?.extra ?? {};
  if (extra[overrideKey]) {
    return { bonus: 0, override: Number(extra[valueKey]) || 0 };
  }
  return { bonus: Number(extra[valueKey]) || 0, override: undefined };
}

export function withNpcDefense(npc, key, changes) {
  const merged = { ...getNpcDefense(npc, key), ...changes };
  const defense = { bonus: merged.bonus ?? 0 };
  if (merged.override !== undefined) defense.override = merged.override;

  const next = { ...npc, derived: { ...npc.derived, [key]: defense } };
  if (npc.extra) {
    const [valueKey, overrideKey] = LEGACY_DEFENSE_KEYS[key];
    const { [valueKey]: _value, [overrideKey]: _override, ...rest } = npc.extra;
    if (Object.keys(rest).length > 0) next.extra = rest;
    else delete next.extra;
  }
  return next;
}

function calcDefense(npc, key) {
  const { bonus, override } = getNpcDefense(npc, key);
  if (override !== undefined) return override;
  return (npc.armor?.[key] || 0) + (npc.shield?.[key] || 0) + bonus;
}

export function calcDef(npc) {
  return calcDefense(npc, "def");
}

export function calcMDef(npc) {
  return calcDefense(npc, "mdef");
}

function isMartialArmor(armor) {
  return !!(armor?.martial ?? armor?.isMartial);
}

export function formatNpcDef(npc) {
  const flat =
    getNpcDefense(npc, "def").override !== undefined ||
    isMartialArmor(npc.armor);
  return `${flat ? "" : "+"}${calcDef(npc)}`;
}

export function formatNpcMDef(npc) {
  const flat = getNpcDefense(npc, "mdef").override !== undefined;
  return `${flat ? "" : "+"}${calcMDef(npc)}`;
}

export function calcDamage(attack, npc) {
  let number = 5;

  // Level
  number = number + Math.floor(npc.lvl / 20) * 5;

  // Extra Damage
  if (attack.extraDamage) {
    number = number + 5;
  }

  // Equip
  if (attack.weapon) {
    number =
      number - 5 + (attack.weapon.damage?.value ?? attack.weapon.damage ?? 0);
  } else if (attack.damage?.value !== undefined) {
    number = number - 5 + attack.damage.value;
  }

  // Group Vehicle Rules
  if (npc.rank === "groupvehicle") {
    number = number + 5;
  }

  return number;
}

export function calcSpellDamage(spell, npc) {
  const base =
    (typeof spell?.damage === "object" ? spell.damage?.value : spell?.damage) ||
    0;
  if (!npc?.role || npc.role === "custom") return base;
  if (spell?.isOffensive === false || base <= 0) return base;
  return base + Math.floor((Number(npc.lvl) || 0) / 20) * 5;
}

export function calcPrecision(attack, npc) {
  // console.debug(attack, npc);
  let number = 0;

  // Level
  number = number + Math.floor(npc.lvl / 10);

  // Extra Precision
  if (npc.features?.precision?.enabled ?? npc.extra?.precision) {
    number = number + 3;
  }

  // Equip (unified schema: accuracy.value flat on attack)
  if (attack.weapon) {
    number =
      number + (attack.weapon.prec ?? attack.weapon.accuracy?.value ?? 0);
  } else if (attack.accuracy?.value !== undefined) {
    number = number + attack.accuracy.value;
  }

  // Companion
  if (npc.rank === "companion") {
    const sl = npc.companionlvl || 1;
    number = number + sl;
  }
  return number;
}

export function calcMagic(npc) {
  let number = 0;

  // Level
  number = number + Math.floor(npc.lvl / 10);

  // Extra Magic
  if (npc.features?.magic?.enabled ?? npc.extra?.magic) {
    number = number + 3;
  }

  // Companion
  if (npc.rank === "companion") {
    const sl = npc.companionlvl || 1;
    number = number + sl;
  }

  return number;
}

export function calcAvailableSkills(npc) {
  return (
    calcAvailableSkillsFromSpecies(npc) +
    calcAvailableSkillsFromLevel(npc) +
    calcAvailableSkillsFromVulnerabilities(npc) +
    calcAvailableSkillsFromRank(npc) +
    calcAvailableSkillsFromQuickAssembly(npc)
  );
}

export function calcAvailableSkillsFromQuickAssembly(npc) {
  if (!npc?.role || npc.role === "custom") return 0;
  const rank = npc.rank || "soldier";
  const rankPick =
    rank === "soldier" || rank === "elite" || /^champion[1-6]$/.test(rank)
      ? 1
      : 0;
  return rankPick + (npc.qaNegativeSkills?.length ?? 0);
}

const QA_SPECIES_SKILLS = {
  Beast: 2,
  Construct: 0,
  Demon: 1,
  Elemental: 0,
  Humanoid: 3,
  "Variant Humanoid": 3,
  Monster: 2,
  Plant: 1,
  Undead: 0,
};

export function calcAvailableSkillsFromSpecies(npc) {
  if (npc.role && npc.role !== "custom" && npc.species in QA_SPECIES_SKILLS) {
    return QA_SPECIES_SKILLS[npc.species];
  }

  let number = 4;

  if (
    npc.species === "Construct" ||
    npc.species === "Elemental" ||
    npc.species === "Undead"
  ) {
    number = 2;
  }

  if (
    npc.species === "Demon" ||
    npc.species === "Plant" ||
    npc.species === "Humanoid"
  ) {
    number = 3;
  }

  if (npc.species === "Variant Humanoid") {
    number = 4;
  }

  return number;
}

export function calcAvailableSkillsFromLevel(npc) {
  return Math.floor(npc.lvl / 10);
}

function qaBaseline(npc, key) {
  if (!npc?.role || npc.role === "custom") return 0;
  return Number(npc.qaGrants?.[key]) || 0;
}

export function calcAvailableSkillsFromVulnerabilities(npc) {
  let sum = 0;
  Object.entries(npc.affinities ?? {}).forEach((el) => {
    if (el[1] === "vu") {
      sum++;
    }
  });

  const isQuickAssembly = npc.role && npc.role !== "custom";
  if (npc.affinities?.physical === "vu" && !isQuickAssembly) {
    sum++;
  }

  sum -= qaBaseline(npc, "vulns");

  // Undeads are vulnerable to light
  if (npc.species === "Undead" && npc.affinities?.light === "vu") {
    sum = sum - 1;
  }

  // Plants have a free vulnerability
  const isPlantVulnerable = ["fire", "air", "ice", "bolt"].some(
    (el) => npc.affinities?.[el] === "vu",
  );
  if (npc.species === "Plant" && isPlantVulnerable) {
    sum = sum - 1;
  }

  const isHumanoidVulnerable = ["dark", "light", "physical", "poison"].some(
    (el) => npc.affinities?.[el] === "vu",
  );
  const isHumanoid =
    npc.species === "Humanoid" || npc.species === "Variant Humanoid";
  if (isQuickAssembly && isHumanoid && isHumanoidVulnerable) {
    sum = sum - 1;
  }
  if (sum < 0) {
    sum = 0;
  }

  return sum;
}

export function calcAvailableSkillsFromRank(npc) {
  if (npc.rank === "elite") {
    return 1;
  }

  if (npc.rank === "champion1") {
    return 1;
  }

  if (npc.rank === "champion2") {
    return 2;
  }

  if (npc.rank === "champion3") {
    return 3;
  }

  if (npc.rank === "champion4") {
    return 4;
  }

  if (npc.rank === "champion5") {
    return 5;
  }

  if (npc.rank === "champion6") {
    return 6;
  }

  if (npc.rank === "groupvehicle") {
    return 3;
  }

  return 0;
}

export function calcUsedSkills(npc) {
  return (
    calcUsedSkillsFromSpecialAttacks(npc) +
    calcUsedSkillsFromExtraDefs(npc) +
    calcUsedSkillsFromExtraHP(npc) +
    calcUsedSkillsFromExtraMP(npc) +
    calcUsedSkillsFromExtraInit(npc) +
    calcUsedSkillsFromExtraPrecision(npc) +
    calcUsedSkillsFromExtraMagic(npc) +
    calcUsedSkillsFromResistances(npc) +
    calcUsedSkillsFromImmunities(npc) +
    calcUsedSkillsFromAbsorbs(npc) +
    calcUsedSkillsFromSpecial(npc) +
    calcUsedSkillsFromSpells(npc) +
    calcUsedSkillsFromEquip(npc) +
    calcUsedSkillsFromOtherActions(npc) +
    calcUsedSkillsFromStatusImmunity(npc) +
    appliedRuleGrantCount(npc)
  );
}

export function calcUsedSkillsFromStatusImmunity(npc) {
  const slots = parseFloat(npc.extra?.statusImmunity) || 0;
  if (!npc?.role || npc.role === "custom") return slots;
  const free = getFreeImmunities(npc.species || "");
  const picked = Object.entries(npc.immunities ?? {}).filter(
    ([status, on]) => on && !free[status],
  ).length;
  return Math.max(slots, picked / 2);
}

export function calcUsedSkillsFromOtherActions(npc) {
  let sum = 0;

  npc.actions?.forEach((actionItem) => {
    const spCost = actionItem.spCost ?? 1;
    sum += parseFloat(spCost);
  });

  return sum;
}

export function calcUsedSkillsFromSpecialAttacks(npc) {
  let sum = 0;
  npc.attacks?.forEach((attack) => {
    if (isFreeBasicAttack(npc, attack)) return;
    if (attack.effect || attack.special?.length) sum++;
    if (attack.extraDamage) sum++;
  });

  npc.weaponattacks?.forEach((attack) => {
    if (attack.effect || attack.special?.length) sum++;
    if (attack.extraDamage) sum++;
  });

  return sum;
}

export function calcUsedSkillsFromExtraDefs(npc) {
  const def = getNpcDefense(npc, "def");
  const mdef = getNpcDefense(npc, "mdef");
  const defCost =
    def.override === undefined
      ? Math.max(0, def.bonus - qaBaseline(npc, "def"))
      : 0;
  const mDefCost =
    mdef.override === undefined
      ? Math.max(0, mdef.bonus - qaBaseline(npc, "mdef"))
      : 0;
  return (defCost + mDefCost) / 3;
}

export function calcUsedSkillsFromExtraHP(npc) {
  const bonus = Number(npc.resources?.hp?.bonus ?? npc.extra?.hp) || 0;
  return (
    (Math.max(0, bonus - qaBaseline(npc, "hp")) +
      qaPaidEffectAmount(npc, "hp")) /
    10
  );
}

export function calcUsedSkillsFromExtraMP(npc) {
  const bonus = Number(npc.resources?.mp?.bonus ?? npc.extra?.mp) || 0;
  return bonus / 10 / 2;
}

export function calcUsedSkillsFromExtraInit(npc) {
  return (npc.features?.init?.enabled ?? npc.extra?.init) ? 1 : 0;
}

export function calcUsedSkillsFromExtraPrecision(npc) {
  return (npc.features?.precision?.enabled ?? npc.extra?.precision) ? 1 : 0;
}

export function calcUsedSkillsFromExtraMagic(npc) {
  return (npc.features?.magic?.enabled ?? npc.extra?.magic) ? 1 : 0;
}

export function calcUsedSkillsFromResistances(npc) {
  let sum = 0;
  Object.entries(npc.affinities ?? {}).forEach((el) => {
    if (el[1] === "rs") {
      // Don't count earth for Construct
      if (npc.species === "Construct" && el[0] === "earth") {
        return;
      }

      sum++;
    }
  });

  // Demons have two free resistances
  if (npc.species === "Demon") {
    sum = sum - 2;
  }

  if (sum < 0) {
    sum = 0;
  }
  //return Math.ceil(sum / 2);
  return sum / 2;
}

export function calcUsedSkillsFromImmunities(npc) {
  let sum = 0;
  Object.entries(npc.affinities ?? {}).forEach((el) => {
    if (el[1] === "im") {
      // Don't count poison for Construct, Elemental, Non Mortto
      if (
        (npc.species === "Construct" ||
          npc.species === "Elemental" ||
          npc.species === "Undead") &&
        el[0] === "poison"
      ) {
        return;
      }

      // Don't count dark for Non Mortto
      if (npc.species === "Undead" && el[0] === "dark") {
        return;
      }

      sum++;
    }
  });

  // Elementals have a free immunity
  if (npc.species === "Elemental") {
    sum = sum - 1;
  }

  if (sum < 0) {
    sum = 0;
  }

  return Math.ceil(sum);
}

export function calcUsedSkillsFromAbsorbs(npc) {
  let sum = 0;
  Object.entries(npc.affinities ?? {}).forEach((el) => {
    if (el[1] === "ab") {
      sum++;
    }
  });

  if (sum < 0) {
    sum = 0;
  }

  return Math.ceil(sum) * 2;
}

export function calcUsedSkillsFromSpecial(npc) {
  let sum = 0;

  npc.special?.forEach((specialItem) => {
    const spCost = specialItem.spCost ?? 1;
    sum += parseFloat(spCost);
  });

  return sum;
}

export function calcUsedSkillsFromSpells(npc) {
  const count = (npc.spells?.length ?? 0) - freeBasicSpellCount(npc);
  return Math.max(0, count) / 2;
}

export function calcUsedSkillsFromEquip(npc) {
  let equip = false;

  if (npc.weaponattacks?.length > 0) {
    equip = true;
  }

  if (npc.armor && (npc.armor.cost ?? 0) !== 0) {
    equip = true;
  }

  if (npc.shield && (npc.shield.cost ?? 0) !== 0) {
    equip = true;
  }

  const isQuickAssembly = npc.role && npc.role !== "custom";
  if (
    !isQuickAssembly &&
    (npc.species === "Humanoid" || npc.species === "Variant Humanoid")
  ) {
    equip = false;
  }

  return equip ? 1 : 0;
}
