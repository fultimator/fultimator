export const ATTR_LABEL: Record<string, string> = {
  dex: "DEX",
  ins: "INS",
  mig: "MIG",
  wlp: "WLP",
  dexterity: "DEX",
  insight: "INS",
  might: "MIG",
  willpower: "WLP",
};

export function normalizeDamageType(damageType: string): string {
  const rawDamageType = String(damageType || "physical")
    .toLowerCase()
    .trim();
  if (
    [
      "physical",
      "air",
      "bolt",
      "dark",
      "earth",
      "fire",
      "ice",
      "light",
      "poison",
    ].includes(rawDamageType)
  ) {
    return rawDamageType;
  }
  return "physical";
}

export function formatSpellType(spellType: string | undefined): string {
  const clean = String(spellType || "default")
    .replace(/_/g, " ")
    .trim();
  if (!clean) return "Default";
  return clean.replace(/\b\w/g, (m) => m.toUpperCase());
}

// "def" / "mdef" as the existing translation keys ("DEF", "M.DEF").
export function defenseLabel(defense: string | undefined): string {
  const d = String(defense || "def").toLowerCase();
  return d === "mdef" ? "M.DEF" : d.toUpperCase();
}
