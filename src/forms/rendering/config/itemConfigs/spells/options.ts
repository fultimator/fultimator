import { availableMagichantKeys } from "../../../../../libs/player/spellOptionData";

export const SPELL_TYPE_OPTIONS = [
  { value: "default", label: "Standard Spell" },
  { value: "gift", label: "Gift" },
  { value: "dance", label: "Dance" },
  { value: "therioform", label: "Therioform" },
  { value: "magichant-key", label: "Key (Chanter)" },
  { value: "magichant", label: "Tone (Chanter)" },
  { value: "symbol", label: "Symbol" },
  { value: "invocation", label: "Invocation" },
  { value: "wellspring", label: "Wellspring" },
  { value: "arcanist", label: "Arcanum" },
  { value: "arcanist-rework", label: "Arcanum (Rework)" },
  { value: "tinkerer-alchemy", label: "Alchemy" },
  { value: "tinkerer-infusion", label: "Infusion" },
  { value: "cooking", label: "Delicacy" },
  { value: "magiseed", label: "Magiseed" },
  { value: "pilot-vehicle", label: "Pilot Vehicle" },
];

export const STANDARD_SPELL_CLASSES = [
  "Chimerist",
  "Tinkerer",
  "Elementalist",
  "Entropist",
  "Spiritist",
];

export const SPELL_CLASS_OPTIONS = [
  ...STANDARD_SPELL_CLASSES.map((c) => ({ value: c, label: c })),
  { value: "", label: "Custom" },
];

export const ATTR_OPTIONS = [
  { value: "dexterity", label: "DEX" },
  { value: "insight", label: "INS" },
  { value: "might", label: "MIG" },
  { value: "willpower", label: "WLP" },
];

export const DURATION_OPTIONS = [
  { value: "Scene", label: "Scene" },
  { value: "Instantaneous", label: "Instantaneous" },
  { value: "Special", label: "Special" },
];

export const TARGET_OPTIONS = [
  { value: "Self", label: "Self" },
  { value: "One creature", label: "One creature" },
  { value: "Up to two creatures", label: "Up to two creatures" },
  { value: "Up to three creatures", label: "Up to three creatures" },
  { value: "Up to four creatures", label: "Up to four creatures" },
  { value: "Up to five creatures", label: "Up to five creatures" },
  { value: "One equipped weapon", label: "One equipped weapon" },
  { value: "Special", label: "Special" },
];

export const TARGET_MAX_TARGETS: Record<string, number> = {
  Self: 1,
  "One creature": 1,
  "Up to two creatures": 2,
  "Up to three creatures": 3,
  "Up to four creatures": 4,
  "Up to five creatures": 5,
  "One equipped weapon": 1,
};

export function deriveMaxTargetsFromTarget(
  target: string | null | undefined,
): number | undefined {
  if (!target) return undefined;
  return TARGET_MAX_TARGETS[target];
}

export const WELLSPRING_OPTIONS = [
  "Air",
  "Earth",
  "Fire",
  "Lightning",
  "Water",
  "Ice",
  "Dark",
  "Light",
  "Poison",
  "Physical",
].map((w) => ({ value: w, label: w }));

export const INV_TYPE_OPTIONS = ["Blast", "Hex", "Utility"].map((t) => ({
  value: t,
  label: t,
}));

const mkKeyOptions = (key: string) =>
  Array.from(
    new Set(
      (availableMagichantKeys as Array<Record<string, string>>)
        .map((k) => k[key])
        .filter(Boolean),
    ),
  ).map((v) => ({ value: v, label: v }));

export const MAGICHANT_KEY_TYPES = mkKeyOptions("type").map((opt) => ({
  value: opt.value,
  label: opt.value.charAt(0).toUpperCase() + opt.value.slice(1),
}));
export const MAGICHANT_KEY_STATUSES = mkKeyOptions("status");
export const MAGICHANT_KEY_ATTRIBUTES = mkKeyOptions("attribute");
export const MAGICHANT_KEY_RECOVERIES = mkKeyOptions("recovery");
