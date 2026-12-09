import {
  TypeNpc,
  NpcAttributes,
  NpcResources,
  NpcDerived,
  NpcFeatures,
} from "../../types/Npcs";
import { Affinities, Elements } from "../../types/Misc";
import { normalizeDefensiveItem } from "../../libs/equipmentDefensiveNormalization";
import { calcHP, calcMP, ensureSpeciesGrants } from "../../libs/npcs";
import { ensureId, backfillIds } from "./itemIds";
import {
  QA_ROLE_VULNERABILITIES,
  getRoleDefaults,
  isQuickAssemblyRole,
} from "../quickAssembly/roles";
import { renameWillAttrValueDeep } from "./renameWillAttrValue";
type NpcTransform = (npc: TypeNpc) => TypeNpc;

interface VersionedTransform {
  version: number;
  label: string;
  fn: NpcTransform;
}

function applyVersionedTransforms(
  npc: TypeNpc,
  transforms: VersionedTransform[],
): TypeNpc {
  return transforms.reduce((n, t) => {
    if (n.schemaVersion !== undefined && n.schemaVersion >= t.version) return n;
    return { ...t.fn(n), schemaVersion: t.version };
  }, npc);
}

function normalizeElementType(type: unknown): Elements {
  const raw = String(type ?? "physical")
    .toLowerCase()
    .trim();
  if (raw === "wind") return "air" as Elements;
  if (raw === "lightning") return "bolt" as Elements;
  return (raw || "physical") as Elements;
}

function firstSpecialText(special: unknown): string {
  if (Array.isArray(special)) {
    const first = special.find(
      (entry) => typeof entry === "string" && entry.trim(),
    );
    return typeof first === "string" ? first.trim() : "";
  }
  return typeof special === "string" ? special.trim() : "";
}

// Pre-save transforms
const PRE_SAVE_TRANSFORMS: NpcTransform[] = [
  // No transforms yet - placeholder for future cleanup passes.
];

export function applyNpcPreSaveTransforms(npc: TypeNpc): TypeNpc {
  return PRE_SAVE_TRANSFORMS.reduce((n, fn) => fn(n), npc);
}

// Post-load transforms
// Each versioned transform brings the NPC up to its declared schema version.
// Add new transforms here as the schema evolves; order by ascending version.

function fixSheildTypo(npc: TypeNpc): TypeNpc {
  const raw = npc as TypeNpc & { sheild?: TypeNpc["shield"] };
  if (!("sheild" in raw)) return npc;
  const { sheild, ...rest } = raw;
  return sheild !== undefined ? { ...rest, shield: sheild } : rest;
}

function addMissingFireAffinity(npc: TypeNpc): TypeNpc {
  if (npc.affinities?.fire !== undefined) return npc;
  return {
    ...npc,
    affinities: { ...npc.affinities, fire: Affinities.None },
  };
}

function normalizeArmorAndShieldFields(npc: TypeNpc): TypeNpc {
  const normalizeArmor = (armor: TypeNpc["armor"]) => {
    if (!armor) return armor;
    const result = { ...armor };
    if ("martial" in result && result.isMartial === undefined) {
      result.isMartial = result.martial;
    }
    delete result.martial;
    if ("cost" in result && result.value === undefined) {
      result.value = result.cost;
    }
    delete result.cost;
    if (result.quality === undefined) {
      result.quality = "";
    }
    // Strip undefined values
    return Object.fromEntries(
      Object.entries(result).filter(([, v]) => v !== undefined),
    ) as typeof result;
  };
  return {
    ...npc,
    armor: normalizeArmor(npc.armor),
    shield: normalizeArmor(npc.shield),
  };
}

function defaultSpCost(npc: TypeNpc): TypeNpc {
  return {
    ...npc,
    actions: npc.actions?.map((a) => ({ ...a, spCost: a.spCost ?? 0 })),
    special: npc.special?.map((s) => ({ ...s, spCost: s.spCost ?? 0 })),
  };
}

function defaultQuickAssemblyRole(npc: TypeNpc): TypeNpc {
  if (npc.role) return npc;
  return { ...npc, role: "custom" };
}

function defaultImmunities(npc: TypeNpc): TypeNpc {
  return {
    ...npc,
    immunities: {
      slow: false,
      dazed: false,
      weak: false,
      shaken: false,
      enraged: false,
      poisoned: false,
      ...npc.immunities,
    },
  };
}

function normalizeSpellFields(npc: TypeNpc): TypeNpc {
  if (!npc.spells?.length) return npc;
  return {
    ...npc,
    spells: npc.spells.map((spell) => {
      const s = { ...spell };

      // target + targetDesc -> targetDescription
      if (s.targetDescription === undefined) {
        const legacy = s as unknown as Record<string, string | undefined>;
        s.targetDescription = legacy.targetDesc ?? legacy.target ?? "";
      }
      delete (s as unknown as Record<string, unknown>).target;
      delete (s as unknown as Record<string, unknown>).targetDesc;

      {
        const raw = s as unknown as Record<string, unknown>;
        if (raw.cost === undefined) {
          let amount = 0;
          if (raw.mp !== undefined) {
            const match = String(raw.mp).match(/\d+/);
            amount = match ? parseInt(match[0], 10) : 0;
          }
          raw.cost = { resource: "mp", amount, perTarget: true };
        }
        delete raw.mp;
      }

      if (s.damage === undefined)
        s.damage = 0 as unknown as {
          value: number;
          type: Elements;
          hrZero: boolean;
        };
      if (typeof s.damage === "object" && s.damage !== null) {
        const dmg = s.damage as unknown as Record<string, unknown>;
        s.damage = {
          ...dmg,
          type: normalizeElementType(dmg.type),
          hrZero: dmg.hrZero === true,
        } as unknown as typeof s.damage;
      }
      if (s.maxTargets === undefined) s.maxTargets = 0;
      if (s.description === undefined) s.description = "";

      return s;
    }),
  };
}

function unifyNpcSpellSchema(npc: TypeNpc): TypeNpc {
  if (!npc.spells?.length) return npc;
  return {
    ...npc,
    spells: npc.spells.map((spell) => {
      const s = { ...spell } as Record<string, unknown>;

      // type -> isOffensive; drop type
      if (s.isOffensive === undefined) {
        s.isOffensive = s.type === "offensive";
      }
      delete s.type;

      // damage + damagetype -> damage object; drop damagetype
      const flatDamage = typeof s.damage === "number" ? s.damage : 0;
      const damageType =
        typeof s.damagetype === "string"
          ? normalizeElementType(s.damagetype)
          : "physical";
      s.damage = {
        value: flatDamage,
        type: damageType as Elements,
        hrZero:
          (s.damage as Record<string, unknown> | undefined)?.hrZero === true,
      };
      delete s.damagetype;

      if (s.range === undefined) s.range = "ranged";
      if (s.itemType === undefined) s.itemType = "spell";
      if (s.spellType === undefined) s.spellType = "npc";
      if (s.description === undefined) s.description = "";
      if (s.effect === undefined || String(s.effect).trim() === "") {
        const specialText = firstSpecialText(s.special);
        if (specialText) s.effect = specialText;
      }
      delete s.special;

      // attr1 + attr2 -> accuracy object
      if (s.accuracy === undefined) {
        s.accuracy = {
          attr1: (s.attr1 as string) ?? "insight",
          attr2: (s.attr2 as string) ?? "will",
          value: 0,
          defense: "mdef",
        };
      }
      delete s.attr1;
      delete s.attr2;

      return s as unknown as typeof spell;
    }),
  };
}

function unifyNpcAttackSchema(npc: TypeNpc): TypeNpc {
  type RawAttack = Record<string, unknown>;

  const categoryDefense = (_category: string): "def" | "mdef" => "def";

  const normalizeRange = (range: unknown): "melee" | "ranged" =>
    range === "ranged" || range === "distance" ? "ranged" : "melee";

  const normalizeWeaponCategory = (category: string | undefined): string =>
    category === "spear_category" ? "Spear" : (category ?? "");

  const migrateAttack = (a: RawAttack): RawAttack => {
    if (
      a.accuracy !== undefined &&
      a.damage !== undefined &&
      typeof a.damage === "object"
    ) {
      const next: RawAttack = {
        ...a,
        itemType: "attack",
        range: normalizeRange(a.range),
        damage: {
          ...(a.damage as Record<string, unknown>),
          type: normalizeElementType(
            (a.damage as Record<string, unknown>).type,
          ),
          hrZero: (a.damage as Record<string, unknown>).hrZero === true,
        },
        effect:
          typeof a.effect === "string" && a.effect.trim()
            ? a.effect
            : firstSpecialText(a.special),
      };
      delete next.special;
      return next;
    }
    const next: RawAttack = { ...a };
    next.itemType = "attack";
    next.range = normalizeRange(a.range);
    next.effect =
      typeof a.effect === "string" && a.effect.trim()
        ? a.effect
        : firstSpecialText(a.special);
    next.accuracy = {
      attr1: (a.attr1 as string) ?? "dexterity",
      attr2: (a.attr2 as string) ?? "might",
      value: 0,
      defense: "def",
    };
    next.damage = {
      value: 0,
      type: normalizeElementType((a.type as string) ?? "physical"),
      hrZero: false,
    };
    delete next.attr1;
    delete next.attr2;
    delete next.type;
    delete next.special;
    return next;
  };

  const migrateWeaponAttack = (wa: RawAttack): RawAttack => {
    if (
      wa.accuracy !== undefined &&
      wa.damage !== undefined &&
      typeof wa.damage === "object"
    ) {
      const category = normalizeWeaponCategory(
        wa.category as string | undefined,
      );
      const next: RawAttack = {
        ...wa,
        itemType: "weaponAttack",
        category,
        range: normalizeRange(wa.range),
        effect:
          typeof wa.effect === "string" && wa.effect.trim()
            ? wa.effect
            : firstSpecialText(wa.special),
        accuracy: {
          ...(wa.accuracy as Record<string, unknown>),
          defense: (wa.accuracy as Record<string, unknown>).defense
            ? ((wa.accuracy as Record<string, unknown>).defense as
                "def" | "mdef")
            : categoryDefense(category),
        },
        damage: {
          ...(wa.damage as Record<string, unknown>),
          type: normalizeElementType(
            (wa.damage as Record<string, unknown>).type,
          ),
          hrZero: (wa.damage as Record<string, unknown>).hrZero === true,
        },
      };
      delete next.special;
      return next;
    }
    const w = (wa.weapon as RawAttack) ?? {};
    const next: RawAttack = { ...wa };
    const category = normalizeWeaponCategory(w.category as string | undefined);
    next.itemType = "weaponAttack";
    next.category = category;
    next.effect =
      typeof wa.effect === "string" && wa.effect.trim()
        ? wa.effect
        : firstSpecialText(wa.special);
    next.accuracy = {
      attr1: (w.att1 as string) ?? "dexterity",
      attr2: (w.att2 as string) ?? "might",
      value: typeof w.prec === "number" ? w.prec : 0,
      defense: categoryDefense(category),
    };
    next.damage = {
      value: typeof w.damage === "number" ? w.damage : 0,
      type: normalizeElementType((w.type as string) ?? "physical"),
      hrZero: false,
    };
    next.range = normalizeRange(w.range ?? wa.range);
    delete next.weapon;
    delete next.type;
    delete next.special;
    return next;
  };

  return {
    ...npc,
    attacks: (npc.attacks ?? []).map((a) =>
      migrateAttack(a as unknown as RawAttack),
    ) as unknown as typeof npc.attacks,
    weaponattacks: (npc.weaponattacks ?? []).map((wa) =>
      migrateWeaponAttack(wa as unknown as RawAttack),
    ) as unknown as typeof npc.weaponattacks,
  };
}

function unifyNpcDefensiveEquipmentSchema(npc: TypeNpc): TypeNpc {
  return {
    ...npc,
    armor: normalizeDefensiveItem(npc.armor),
    shield: normalizeDefensiveItem(npc.shield),
  };
}

const ALL_AFFINITY_KEYS = [
  "physical",
  "air",
  "bolt",
  "dark",
  "earth",
  "fire",
  "ice",
  "light",
  "poison",
] as const;

function actorAlignmentV10(npc: TypeNpc): TypeNpc {
  // 1. Fill any affinity keys still missing after v2 (which only guaranteed fire)
  const affinities = { ...npc.affinities };
  for (const key of ALL_AFFINITY_KEYS) {
    if (affinities[key] === undefined) affinities[key] = Affinities.None;
  }

  // 2. Migrate attribute flat numbers to { base } shape
  const rawAttrs = (npc.attributes ?? {}) as unknown as Record<string, unknown>;
  const attributes: NpcAttributes = {
    might: {
      base:
        (rawAttrs.might as { base?: number } | undefined)?.base ??
        (rawAttrs.might as number | undefined) ??
        8,
    },
    insight: {
      base:
        (rawAttrs.insight as { base?: number } | undefined)?.base ??
        (rawAttrs.insight as number | undefined) ??
        8,
    },
    willpower: {
      base:
        (rawAttrs.willpower as { base?: number } | undefined)?.base ??
        (rawAttrs.willpower as number | undefined) ??
        (rawAttrs.will as { base?: number } | undefined)?.base ??
        (rawAttrs.will as number | undefined) ??
        8,
    },
    dexterity: {
      base:
        (rawAttrs.dexterity as { base?: number } | undefined)?.base ??
        (rawAttrs.dexterity as number | undefined) ??
        8,
    },
  };

  // 3. Migrate numeric and boolean NpcExtra fields into resources / derived / features
  const extra =
    (npc.extra as typeof npc.extra & {
      hp?: number;
      mp?: number;
      def?: number;
      mDef?: number;
      defOverride?: boolean;
      mDefOverride?: boolean;
      extrainit?: number;
      init?: boolean;
      precision?: boolean;
      magic?: boolean;
    }) ?? {};

  const resources: NpcResources = {
    hp: {
      current: npc.resources?.hp.current ?? calcHP({ ...npc, attributes }),
      bonus: extra.hp ?? 0,
    },
    mp: {
      current: npc.resources?.mp.current ?? calcMP({ ...npc, attributes }),
      bonus: extra.mp ?? 0,
    },
  };

  const derived: NpcDerived = {
    def: {
      bonus: extra.defOverride ? 0 : (extra.def ?? 0),
      ...(extra.defOverride ? { override: extra.def ?? 0 } : {}),
    },
    mdef: {
      bonus: extra.mDefOverride ? 0 : (extra.mDef ?? 0),
      ...(extra.mDefOverride ? { override: extra.mDef ?? 0 } : {}),
    },
    init: { bonus: extra.extrainit ?? 0 },
  };

  const incomingFeatures: NpcFeatures = {
    ...(extra.init ? { init: { enabled: true } } : {}),
    ...(extra.precision ? { precision: { enabled: true } } : {}),
    ...(extra.magic ? { magic: { enabled: true } } : {}),
  };
  const features =
    Object.keys(incomingFeatures).length > 0
      ? { ...npc.features, ...incomingFeatures }
      : npc.features;

  // 4. Strip all migrated fields from extra; keep only statusImmunity
  const {
    hp: _hp,
    mp: _mp,
    def: _def,
    mDef: _mDef,
    defOverride: _defOv,
    mDefOverride: _mDefOv,
    extrainit: _ei,
    init: _i,
    precision: _p,
    magic: _m,
    ...remainingExtra
  } = extra;

  return {
    ...npc,
    affinities,
    attributes,
    resources,
    derived,
    features,
    extra: Object.keys(remainingExtra).length > 0 ? remainingExtra : undefined,
  };
}

function renameWindToAir(npc: TypeNpc): TypeNpc {
  const affinities = {
    ...(npc.affinities as unknown as Record<string, unknown>),
  };
  if ("wind" in affinities) {
    if (affinities["air"] === undefined || affinities["air"] === "no") {
      affinities["air"] = affinities["wind"];
    }
    delete affinities["wind"];
  }

  const fixDamage = (damage: { type?: unknown } | undefined) =>
    damage ? { ...damage, type: normalizeElementType(damage.type) } : damage;

  const attacks = (npc.attacks ?? []).map((a) => ({
    ...a,
    damage: fixDamage(a.damage),
  }));
  const weaponattacks = (npc.weaponattacks ?? []).map((a) => ({
    ...a,
    damage: fixDamage(a.damage),
  }));
  const spells = (npc.spells ?? []).map((s) => ({
    ...s,
    damage: fixDamage(s.damage),
  }));

  return {
    ...npc,
    affinities: affinities as unknown as TypeNpc["affinities"],
    attacks: attacks as TypeNpc["attacks"],
    weaponattacks: weaponattacks as TypeNpc["weaponattacks"],
    spells: spells as TypeNpc["spells"],
  };
}

function renameWillToWillpower(npc: TypeNpc): TypeNpc {
  const attributes = {
    ...(npc.attributes as unknown as Record<string, unknown>),
  };
  if ("will" in attributes) {
    if (attributes["willpower"] === undefined) {
      attributes["willpower"] = attributes["will"];
    }
    delete attributes["will"];
  }

  return {
    ...npc,
    attributes: attributes as unknown as TypeNpc["attributes"],
  };
}

function renameWillAccuracyValue(npc: TypeNpc): TypeNpc {
  return renameWillAttrValueDeep(npc);
}

/**
 * Backfills a stable `id` on any attack/weaponattack/spell/armor/shield that
 * doesn't have one yet. Runs on every load (not just once) so items added
 * after this was introduced also get an id.
 */
export function backfillNpcItemIds(npc: TypeNpc): TypeNpc {
  type WithOptionalId = Record<string, unknown> & { id?: string };
  return {
    ...npc,
    attacks: backfillIds(
      npc.attacks as unknown as WithOptionalId[],
    ) as unknown as typeof npc.attacks,
    weaponattacks: backfillIds(
      npc.weaponattacks as unknown as WithOptionalId[],
    ) as unknown as typeof npc.weaponattacks,
    spells: backfillIds(
      npc.spells as unknown as WithOptionalId[],
    ) as unknown as typeof npc.spells,
    actions: backfillIds(
      npc.actions as unknown as WithOptionalId[],
    ) as unknown as typeof npc.actions,
    special: backfillIds(
      npc.special as unknown as WithOptionalId[],
    ) as unknown as typeof npc.special,
    notes: backfillIds(
      npc.notes as unknown as WithOptionalId[],
    ) as unknown as typeof npc.notes,
    raregear: backfillIds(
      npc.raregear as unknown as WithOptionalId[],
    ) as unknown as typeof npc.raregear,
    armor: npc.armor
      ? (ensureId(
          npc.armor as unknown as WithOptionalId,
        ) as unknown as typeof npc.armor)
      : npc.armor,
    shield: npc.shield
      ? (ensureId(
          npc.shield as unknown as WithOptionalId,
        ) as unknown as typeof npc.shield)
      : npc.shield,
  };
}

function normalizeLegacyNumericNpcFields(npc: TypeNpc): TypeNpc {
  const toNumberIfNumericString = (value: unknown): unknown => {
    if (typeof value === "string" && value.trim() !== "") {
      const n = Number(value);
      if (!Number.isNaN(n)) return n;
    }
    return value;
  };
  const toNumber = (value: unknown): number =>
    Number(toNumberIfNumericString(value));

  const normalizeSpCost = <T extends { spCost?: unknown }>(entry: T): T => ({
    ...entry,
    spCost: toNumberIfNumericString(entry.spCost),
  });

  return {
    ...npc,
    lvl: (toNumber(npc.lvl) || 1) as TypeNpc["lvl"],
    phases: toNumberIfNumericString(npc.phases) as TypeNpc["phases"],
    companionlvl: toNumberIfNumericString(
      npc.companionlvl,
    ) as TypeNpc["companionlvl"],
    companionpclvl: toNumberIfNumericString(
      npc.companionpclvl,
    ) as TypeNpc["companionpclvl"],
    actions: (npc.actions ?? []).map((a) => normalizeSpCost(a)),
    special: (npc.special ?? []).map((s) => normalizeSpCost(s)),
    resources: npc.resources
      ? {
          hp: {
            current: toNumber(npc.resources.hp.current),
            bonus: toNumber(npc.resources.hp.bonus),
          },
          mp: {
            current: toNumber(npc.resources.mp.current),
            bonus: toNumber(npc.resources.mp.bonus),
          },
        }
      : npc.resources,
  };
}

function backfillQuickAssemblyGrants(npc: TypeNpc): TypeNpc {
  const raw = npc as TypeNpc & { qaGrants?: unknown };
  if (!isQuickAssemblyRole(npc.role) || raw.qaGrants) return npc;
  const defaults = getRoleDefaults(npc.role);
  const extra = (npc.extra ?? {}) as Record<string, unknown>;
  const hpBonus = Number(npc.resources?.hp?.bonus ?? extra.hp) || 0;
  const defBonus = Number(npc.derived?.def?.bonus ?? extra.def) || 0;
  const mdefBonus = Number(npc.derived?.mdef?.bonus ?? extra.mDef) || 0;
  return {
    ...npc,
    qaGrants: {
      hp: Math.min(hpBonus, defaults.hp),
      def: Math.min(defBonus, defaults.def),
      mdef: Math.min(mdefBonus, defaults.mDef),
      vulns:
        QA_ROLE_VULNERABILITIES[
          npc.role as keyof typeof QA_ROLE_VULNERABILITIES
        ] ?? 0,
    },
  } as TypeNpc;
}

function stripLegacyNpcFields(npc: TypeNpc): TypeNpc {
  const raw = { ...(npc as unknown as Record<string, unknown>) };

  const legacyRareGear = raw.rareGear;
  delete raw.rareGear;
  if (Array.isArray(legacyRareGear) && legacyRareGear.length > 0) {
    const current = Array.isArray(raw.raregear)
      ? (raw.raregear as { name?: unknown }[])
      : [];
    const names = new Set(current.map((g) => g?.name));
    raw.raregear = [
      ...current,
      ...(legacyRareGear as { name?: unknown }[]).filter(
        (g) => !names.has(g?.name),
      ),
    ];
  }

  if (raw.isElite === true && raw.rank === undefined) raw.rank = "elite";
  delete raw.isElite;

  delete raw.equipment;
  delete raw.dataType;

  if (raw.immunities && typeof raw.immunities === "object") {
    const { confused: _confused, ...immunities } = raw.immunities as Record<
      string,
      unknown
    >;
    raw.immunities = immunities;
  }

  if (raw.extra && typeof raw.extra === "object" && raw.resources) {
    const extra = raw.extra as Record<string, unknown>;
    const existingFeatures =
      raw.features && typeof raw.features === "object"
        ? { ...(raw.features as Record<string, unknown>) }
        : {};
    let featuresChanged = false;
    for (const flag of ["init", "precision", "magic"] as const) {
      if (extra[flag] === true && existingFeatures[flag] === undefined) {
        existingFeatures[flag] = { enabled: true };
        featuresChanged = true;
      }
    }
    if (featuresChanged) raw.features = existingFeatures;

    if (raw.derived) {
      const { statusImmunity } = extra;
      if (statusImmunity !== undefined) raw.extra = { statusImmunity };
      else delete raw.extra;
    }
  }

  const next = raw as unknown as TypeNpc;
  return {
    ...next,
    ...(next.armor ? { armor: normalizeDefensiveItem(next.armor) } : {}),
    ...(next.shield ? { shield: normalizeDefensiveItem(next.shield) } : {}),
  };
}

const POST_LOAD_TRANSFORMS: VersionedTransform[] = [
  {
    version: 1,
    label: "Fix sheild typo",
    fn: fixSheildTypo,
  },
  {
    version: 2,
    label: "Add missing fire affinity",
    fn: addMissingFireAffinity,
  },
  {
    version: 3,
    label:
      "Normalize armor and shield fields (martial to isMartial, cost to value, add quality default)",
    fn: normalizeArmorAndShieldFields,
  },
  {
    version: 4,
    label: "Default spCost to 0 on actions and special",
    fn: defaultSpCost,
  },
  {
    version: 5,
    label: "Default missing immunities keys to false",
    fn: defaultImmunities,
  },
  {
    version: 6,
    label:
      "Normalize spell fields: targetDescription, cost (mp), damage, maxTargets, description",
    fn: normalizeSpellFields,
  },
  {
    version: 7,
    label:
      "Unify NPC spell schema: isOffensive, damage object, range, itemType, spellType",
    fn: unifyNpcSpellSchema,
  },
  {
    version: 8,
    label:
      "Unify NPC attack schema: accuracy/damage objects, flatten attr1/attr2 and weapon fields",
    fn: unifyNpcAttackSchema,
  },
  {
    version: 9,
    label:
      "Unify NPC armor/shield schema: normalize martial, cost/value, and precision modifier parity",
    fn: unifyNpcDefensiveEquipmentSchema,
  },
  {
    version: 10,
    label:
      "Actor alignment v10: shared interfaces; attributes { base } shape; resources/derived layout; NpcExtra numeric/boolean fields migrated",
    fn: actorAlignmentV10,
  },
  {
    version: 11,
    label:
      "Normalize legacy numeric string fields (phases, spCost, resource pools)",
    fn: normalizeLegacyNumericNpcFields,
  },
  {
    version: 12,
    label:
      "Quick Assembly: default role to 'custom' for pre-existing NPCs (freeform)",
    fn: defaultQuickAssemblyRole,
  },
  {
    version: 13,
    label:
      "Species Grants: auto-detect and populate speciesGrants (affinities & immunities) from species defaults",
    fn: ensureSpeciesGrants,
  },
  {
    version: 14,
    label: "Rename attributes.will to attributes.willpower",
    fn: renameWillToWillpower,
  },
  {
    version: 15,
    label: "Rename attr1/attr2/att1/att2 value 'will' to 'willpower'",
    fn: renameWillAccuracyValue,
  },
  {
    version: 16,
    label:
      "Quick Assembly: record role baseline (HP, DEF, M.DEF, vulnerabilities) as free SP grants",
    fn: backfillQuickAssemblyGrants,
  },
  {
    version: 17,
    label:
      "Strip legacy fields: rareGear, isElite, equipment, dataType, immunities.confused, migrated extra keys, armor/shield aliases",
    fn: stripLegacyNpcFields,
  },
];

export const NPC_CURRENT_SCHEMA_VERSION =
  POST_LOAD_TRANSFORMS.length > 0
    ? POST_LOAD_TRANSFORMS[POST_LOAD_TRANSFORMS.length - 1].version
    : 0;

export function applyNpcPostLoadTransforms(npc: TypeNpc): TypeNpc {
  let result = applyVersionedTransforms(npc, POST_LOAD_TRANSFORMS);
  if ((result.schemaVersion ?? 0) < NPC_CURRENT_SCHEMA_VERSION) {
    result = { ...result, schemaVersion: NPC_CURRENT_SCHEMA_VERSION };
  }
  result = backfillNpcItemIds(result);
  return renameWindToAir(result);
}

// Migration detection

/** Returns the labels of transforms that would be applied to this NPC. */
export function getPendingNpcMigrations(npc: TypeNpc): string[] {
  const current = npc.schemaVersion ?? 0;
  return POST_LOAD_TRANSFORMS.filter((t) => t.version > current).map(
    (t) => t.label,
  );
}

/** Returns true if the NPC would be changed by applyNpcPostLoadTransforms. */
export function npcNeedsMigration(npc: TypeNpc): boolean {
  return (npc.schemaVersion ?? 0) < NPC_CURRENT_SCHEMA_VERSION;
}
