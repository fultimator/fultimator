import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { validatePlayerPersisted } from "../schema/actorSchemas/pc";
import { validateNpcPersisted } from "../schema/actorSchemas/npc";

const root = resolve(__dirname, "../../..");
const load = (file: string) =>
  JSON.parse(readFileSync(resolve(root, file), "utf8"));

describe("wiki examples", () => {
  it("wiki/examples/pc-full.json passes validatePlayerPersisted", () => {
    const result = validatePlayerPersisted(load("wiki/examples/pc-full.json"));
    expect(result.success ? [] : result.error.issues).toEqual([]);
  });

  it("wiki/examples/npc-full.json passes validateNpcPersisted", () => {
    const result = validateNpcPersisted(load("wiki/examples/npc-full.json"));
    expect(result.success ? [] : result.error.issues).toEqual([]);
  });

  it("examples carry no legacy fields", () => {
    const legacy = [
      "isMartial",
      "defbonus",
      "mdefbonus",
      "damagedRangedModifier",
      "secondSelectedCategory",
      "secondWeaponName",
    ];
    for (const file of [
      "wiki/examples/pc-full.json",
      "wiki/examples/npc-full.json",
    ]) {
      const text = readFileSync(resolve(root, file), "utf8");
      for (const key of legacy) {
        expect(text, `${file} still has ${key}`).not.toContain(`"${key}"`);
      }
    }
  });
});
