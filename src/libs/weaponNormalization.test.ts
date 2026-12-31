import { describe, expect, it } from "vitest";
import { normalizeCustomWeaponLike as normalize } from "./weaponNormalization";

const normalizeCustomWeaponLike = (item: Record<string, unknown>) =>
  normalize(item) as Record<string, unknown>;

const base = {
  name: "Shifter",
  category: "weapon_category_sword",
  range: "melee",
  secondAccuracy: {
    attr1: "dexterity",
    attr2: "might",
    value: 0,
    defense: "def",
  },
  secondDamage: { value: 5, type: "physical", hrZero: false },
};

describe("normalizeCustomWeaponLike second-form names", () => {
  it("keeps the canonical second* fields instead of resetting them to the primary form", () => {
    const out = normalizeCustomWeaponLike({
      ...base,
      secondName: "Bow Form",
      secondCategory: "weapon_category_bow",
      secondRange: "ranged",
    });
    expect(out.secondName).toBe("Bow Form");
    expect(out.secondCategory).toBe("weapon_category_bow");
    expect(out.secondRange).toBe("ranged");
  });

  it("reads legacy secondSelected* / secondWeaponName and writes canonical names", () => {
    const out = normalizeCustomWeaponLike({
      ...base,
      secondWeaponName: "Bow Form",
      secondSelectedCategory: "weapon_category_bow",
      secondSelectedRange: "ranged",
    });
    expect(out.secondName).toBe("Bow Form");
    expect(out.secondCategory).toBe("weapon_category_bow");
    expect(out.secondRange).toBe("ranged");
    expect(out).not.toHaveProperty("secondWeaponName");
    expect(out).not.toHaveProperty("secondSelectedCategory");
    expect(out).not.toHaveProperty("secondSelectedRange");
  });

  it("prefers canonical names when both are present", () => {
    const out = normalizeCustomWeaponLike({
      ...base,
      secondName: "New",
      secondWeaponName: "Old",
    });
    expect(out.secondName).toBe("New");
  });
});
