import { DAMAGE_TYPES } from "./constants";
import { deriveIsOfficial } from "../../forms/rendering/config/metaFieldConfig";
import { slugFuid } from "../../utils/compendiumRefs";

const statusEffectOption = (status) => ({
  key: `status-${status}`,
  labelKey: "role_basic_inflict_status",
  status,
});

const SABOTEUR_EXTRA_VULN_STATUSES = new Set(["enraged", "poisoned"]);

const attack = (key, attrs, damage, opts = {}) => {
  const accuracyOptions = Array.isArray(attrs[0]) ? attrs : [attrs];
  const [attr1, attr2] = accuracyOptions[0];
  return {
    key,
    name:
      key === "strong"
        ? "role_basic_strong_attack"
        : "role_basic_normal_attack",
    attr1,
    attr2,
    accuracyOptions,
    ranges: opts.ranges ?? ["melee", "ranged"],
    damage,
    multi: opts.multi ?? null,
    effectOptions: opts.effectOptions ?? null,
  };
};

export const QA_ROLE_BASIC_ATTACKS = {
  brute: [
    attack("normal", ["dexterity", "might"], 5, {
      multi: 2,
    }),
    attack("strong", ["might", "might"], 10, {
      ranges: ["melee"],
    }),
  ],
  hunter: [
    attack(
      "normal",
      [
        ["dexterity", "insight"],
        ["dexterity", "might"],
      ],
      10,
      {
        effectOptions: [
          { key: "drain", labelKey: "role_basic_hunter_drain" },
          { key: "conditional", labelKey: "role_basic_hunter_conditional" },
        ],
      },
    ),
  ],
  mage: [
    attack(
      "normal",
      [
        ["dexterity", "insight"],
        ["insight", "willpower"],
      ],
      5,
    ),
  ],
  saboteur: [
    attack(
      "normal",
      [
        ["dexterity", "insight"],
        ["dexterity", "willpower"],
      ],
      5,
      {
        effectOptions: [
          { key: "lose-mp", labelKey: "role_basic_saboteur_mp" },
          { key: "lose-ip", labelKey: "role_basic_saboteur_ip" },
          ...["dazed", "enraged", "poisoned", "shaken", "slow", "weak"].map(
            (status) => ({
              ...statusEffectOption(status),
              extraVuln: SABOTEUR_EXTRA_VULN_STATUSES.has(status),
            }),
          ),
        ],
      },
    ),
  ],
  sentinel: [
    attack("normal", ["dexterity", "might"], 5, {
      effectOptions: ["dazed", "shaken", "slow", "weak"].map(
        statusEffectOption,
      ),
    }),
    attack("strong", ["dexterity", "might"], 10),
  ],
  support: [
    attack(
      "normal",
      [
        ["dexterity", "willpower"],
        ["insight", "willpower"],
      ],
      5,
    ),
  ],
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

export function basicAttackFuid(role, key) {
  return `${role}-${key}-attack`;
}

export function findBasicAttackMatch(packItems, role, template) {
  const wanted = basicAttackFuid(role, template.key);
  const match = (packItems ?? []).find(
    (i) => i?.type === "npc-attack" && slugFuid(i.data?.fuid) === wanted,
  );
  return match?.data ?? null;
}

const QA_ROLE_BASIC_PAGES = {
  brute: 32,
  hunter: 36,
  mage: 40,
  saboteur: 44,
  sentinel: 48,
  support: 52,
};

export function basicAttackReference(role, t) {
  const page = QA_ROLE_BASIC_PAGES[role];
  if (!page) return "";
  return t("role_qa_ref", [t("bestiary", undefined, true), page], true);
}

export function basicAttackDefaultEffect(template, t) {
  return template?.multi ? `${t("Multi")} (${template.multi})` : "";
}

function basicAttackMeta(role) {
  const page = QA_ROLE_BASIC_PAGES[role];
  if (!page) return undefined;
  return { book: "bestiary", page, isOfficial: deriveIsOfficial("bestiary") };
}

export function basicAttackExtraVulns(npc, t) {
  if (!isRoleNpc(npc)) return 0;
  return getRoleBasicAttacks(npc.role).reduce((sum, template) => {
    if (!template.effectOptions?.some((opt) => opt.extraVuln)) return sum;
    const slot = basicAttackSlot(npc.role, template.key);
    const attack = (npc.attacks ?? []).find((atk) => atk?._qaSlot === slot);
    const matched = matchBasicAttackEffectOption(template, attack, t);
    return sum + (matched?.extraVuln ? 1 : 0);
  }, 0);
}

export function formatBasicAttackEffect(option, t) {
  if (!option) return "";
  return option.status
    ? t(option.labelKey, [t(option.status)])
    : t(option.labelKey);
}

export function matchBasicAttackEffectOption(template, attack, t) {
  if (!template?.effectOptions?.length || !attack?.effect) return null;
  return (
    template.effectOptions.find(
      (opt) => formatBasicAttackEffect(opt, t) === attack.effect,
    ) ?? null
  );
}

export function buildBasicAttack(template, role, t, choices = {}) {
  const range = template.ranges?.includes(choices.range)
    ? choices.range
    : (template.ranges?.[0] ?? "melee");
  const accuracyOptions = template.accuracyOptions ?? [
    [template.attr1, template.attr2],
  ];
  const matchedAccuracy = Array.isArray(choices.accuracy)
    ? accuracyOptions.find(
        ([a1, a2]) => a1 === choices.accuracy[0] && a2 === choices.accuracy[1],
      )
    : null;
  const [attr1, attr2] = matchedAccuracy ?? [template.attr1, template.attr2];
  const damageType = DAMAGE_TYPES.includes(choices.damageType)
    ? choices.damageType
    : "physical";
  const matchedEffectOpt = choices.effectKey
    ? template.effectOptions?.find((opt) => opt.key === choices.effectKey)
    : null;
  const effect =
    typeof choices.effect === "string"
      ? choices.effect
      : matchedEffectOpt
        ? formatBasicAttackEffect(matchedEffectOpt, t)
        : basicAttackDefaultEffect(template, t);

  const meta = basicAttackMeta(role);
  const description = basicAttackReference(role, t);
  const item = {
    itemType: "basic",
    name: t(template.name),
    fuid: basicAttackFuid(role, template.key),
    range,
    category: range === "ranged" ? "Ranged Attack" : "Melee Attack",
    accuracy: {
      attr1,
      attr2,
      value: 0,
      defense: "def",
    },
    damage: { value: template.damage, type: damageType, hrZero: false },
    ...(description ? { description } : {}),
    effect,
    _qaAdded: true,
    _qaSlot: basicAttackSlot(role, template.key),
  };
  return meta ? { ...item, meta } : item;
}

export function updateBasicAttack(npc, slot, patch) {
  return {
    ...npc,
    attacks: (npc?.attacks ?? []).map((atk) => {
      if (atk?._qaSlot !== slot) return atk;
      const next = { ...atk };
      if (patch.range !== undefined) {
        next.range = patch.range;
        next.category =
          patch.range === "ranged" ? "Ranged Attack" : "Melee Attack";
      }
      if (patch.damageType !== undefined) {
        next.damage = { ...next.damage, type: patch.damageType };
      }
      if (patch.accuracy !== undefined) {
        next.accuracy = {
          ...next.accuracy,
          attr1: patch.accuracy[0],
          attr2: patch.accuracy[1],
        };
      }
      if (patch.effect !== undefined) {
        next.effect = patch.effect;
      }
      return next;
    }),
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
