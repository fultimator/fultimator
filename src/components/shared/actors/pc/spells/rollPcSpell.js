import { calculateAttribute } from "/src/libs/playerCalculations";
import {
  prepareMagicCheck,
  rollMagicCheck,
  processMagicCheck,
  buildMagicCheckMessage,
} from "/src/components/app-drawer/panels/chat/domain/magic-checks";
import {
  accuracyModifiersFromEffects,
  outgoingDamageBonusFromEffects,
} from "/src/components/app-drawer/panels/chat/domain/effect-modifiers";
import { sendRollMessage } from "/src/hooks/useRollToChat";

const ATTRIBUTE_KEYS = {
  dex: "dexterity",
  ins: "insight",
  mig: "might",
  wlp: "willpower",
};

const ATTRIBUTE_MODIFIERS = {
  dexterity: [["slow", "enraged"], ["dexUp"]],
  insight: [["dazed", "enraged"], ["insUp"]],
  might: [["weak", "poisoned"], ["migUp"]],
  willpower: [["shaken", "poisoned"], ["wlpUp"]],
};

function getAttributeDie(player, attr) {
  const full = ATTRIBUTE_KEYS[attr] ?? attr;
  const [neg, pos] = ATTRIBUTE_MODIFIERS[full] ?? [[], []];
  return calculateAttribute(
    player,
    player?.attributes?.[full]?.base ?? 8,
    neg,
    pos,
    6,
    12,
  );
}

export function rollPcSpell(player, spell) {
  if (!spell.isOffensive) return;
  const acc = spell.accuracy ?? {};
  const dmg = spell.damage ?? {};
  const attr1 = acc.attr1 ?? "ins";
  const attr2 = acc.attr2 ?? "wlp";
  const damageType = dmg.type ?? "physical";
  const magicModifiers = player
    ? accuracyModifiersFromEffects(player, { checkType: "magic" })
    : [];
  const damageOutgoingBonus = player
    ? outgoingDamageBonusFromEffects(player, { range: "spell", damageType })
    : 0;
  const intent = prepareMagicCheck(
    {
      arg: spell.name || "",
      name: spell.name || "",
      attr1,
      attr2,
      accuracyBonus: acc.value ?? 0,
      baseDamage: dmg.value ?? 0,
      damageType,
      accuracyDefense: acc.defense ?? "mdef",
      damageHrZero: dmg.hrZero === true,
      spellType: spell.spellType,
    },
    magicModifiers,
    { damageOutgoingBonus },
  );
  const dieSizes = {
    primary: getAttributeDie(player, attr1),
    secondary: getAttributeDie(player, attr2),
  };
  const rolls = rollMagicCheck(dieSizes);
  const result = processMagicCheck(
    intent,
    rolls,
    dieSizes,
    player?.info?.name || player?.name || "",
  );
  sendRollMessage(buildMagicCheckMessage(result));
}
