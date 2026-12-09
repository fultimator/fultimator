import { describe, expect, it } from "vitest";
import {
  applyPostLoadTransforms,
  applyPreSaveTransforms,
  applyNpcPostLoadTransforms,
  applyNpcPreSaveTransforms,
  PLAYER_CURRENT_SCHEMA_VERSION,
  NPC_CURRENT_SCHEMA_VERSION,
} from "../../../libs/actor";
import { validatePlayerPersisted } from "../../schema/actorSchemas/pc";
import { validateNpcPersisted } from "../../schema/actorSchemas/npc";
import { SAMPLE_PC } from "../../../routes/debug-menu/pc-fixtures";
import { SAMPLE_NPC } from "../../../routes/debug-menu/npc-fixtures";
import { remapImportedIds } from "../../../utility/dbExportImport";
import { upgradeEncounterNpcs } from "../../../libs/combat/encounterNpcRefs";

const LEGACY_KEYS = [
  "isMartial",
  "defbonus",
  "mdefbonus",
  "damagedRangedModifier",
  "secondSelectedCategory",
  "secondSelectedRange",
  "secondWeaponName",
];

const hasKeyDeep = (value: unknown, keys: string[]): string | null => {
  if (!value || typeof value !== "object") return null;
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (keys.includes(k)) return k;
    const hit = hasKeyDeep(v, keys);
    if (hit) return hit;
  }
  return null;
};

describe("pre-v2.0 end-to-end migration", () => {
  it("migrates SAMPLE_PC to current schema with no legacy keys", () => {
    const post = applyPostLoadTransforms(structuredClone(SAMPLE_PC) as never);
    const saved = applyPreSaveTransforms(post);
    expect(post.schemaVersion).toBe(PLAYER_CURRENT_SCHEMA_VERSION);
    const v = validatePlayerPersisted({ id: "id", uid: "uid", ...saved });
    expect(v.success ? [] : v.error.issues).toEqual([]);
    expect(hasKeyDeep(saved, LEGACY_KEYS)).toBeNull();
  });

  it("migrates SAMPLE_NPC to current schema with no legacy keys", () => {
    const post = applyNpcPostLoadTransforms(
      structuredClone(SAMPLE_NPC) as never,
    );
    const saved = applyNpcPreSaveTransforms(post);
    expect(post.schemaVersion).toBe(NPC_CURRENT_SCHEMA_VERSION);
    const v = validateNpcPersisted({ id: "id", uid: "uid", ...saved });
    expect(v.success ? [] : v.error.issues).toEqual([]);
    expect(hasKeyDeep(saved, LEGACY_KEYS)).toBeNull();
  });

  it("migrates a pre-v2.0 database export with encounters, legacy NPC refs, and v0 actors", async () => {
    const v0Npc = {
      id: 7,
      name: "Old Goblin",
      lvl: 5,
      species: "Beast",
      isElite: true,
      attributes: { might: 8, insight: 8, will: 8, dexterity: 8 },
      extra: { hp: 10, mp: 5, def: 1, mDef: 1, init: true },
      sheild: { name: "Buckler", martial: false, cost: 100, def: 1 },
      attacks: [
        {
          name: "Bite",
          attr1: "might",
          attr2: "dexterity",
          type: "wind",
          range: "melee",
          special: [],
        },
      ],
      spells: [],
      actions: [],
      special: [],
      notes: [],
      rareGear: [{ name: "Tooth" }],
      immunities: { confused: true, slow: true },
    };

    const v0Pc = {
      id: 42,
      name: "Old Hero",
      lvl: 5,
      info: { bonds: [] },
      attributes: { might: 8, insight: 8, will: 8, dexterity: 8 },
      stats: {
        hp: { base: 40, current: 32 },
        mp: { base: 30, current: 20 },
        ip: { base: 6, current: 6 },
      },
      modifiers: {
        hp: 0,
        mp: 0,
        ip: 0,
        def: 0,
        mdef: 0,
        init: 0,
        meleePrec: 0,
        rangedPrec: 0,
        magicPrec: 0,
      },
      classes: [],
      weapons: [
        {
          name: "Sword",
          category: "sword_category",
          att1: "might",
          att2: "dexterity",
          prec: 0,
          damage: 6,
          type: "physical",
          isEquipped: true,
        },
      ],
      armor: [
        {
          name: "Leather",
          def: 0,
          defbonus: 1,
          isMartial: false,
          value: 100,
          isEquipped: true,
        },
      ],
      shields: [],
      accessories: [
        { name: "Charm", isMartial: false, value: 50, isEquipped: true },
      ],
      items: [],
      consumables: [],
      notes: ["hello"],
    };

    const remapped = remapImportedIds({
      npcs: [v0Npc],
      pcs: [v0Pc],
      encounters: [
        {
          id: 99,
          name: "Ambush",
          selectedNPCs: [
            {
              id: 7,
              combatId: "7-1",
              combatStats: {
                currentHp: 15,
                currentMp: 10,
                turns: [true],
                statusEffects: ["slow"],
                combatNotes: "hurt",
              },
            },
          ],
          selectedPCs: [{ ...v0Pc, combatId: "pc-42-1" }],
        },
      ],
    }) as Record<string, Array<Record<string, unknown>>>;

    const npcById = new Map(
      remapped.npcs.map((n) => [String(n.id), n] as const),
    );
    const encounter = remapped.encounters[0];

    const upgrade = await upgradeEncounterNpcs(
      encounter,
      async (id) => npcById.get(id) ?? null,
      { getLibrary: async () => remapped.npcs },
    );

    expect(upgrade.unresolvedNpcRefs).toEqual([]);
    expect(upgrade.restoredCount).toBe(1);
    const restoredNpc = upgrade.selectedNPCs[0];
    expect(restoredNpc.schemaVersion).toBe(NPC_CURRENT_SCHEMA_VERSION);
    expect(restoredNpc.rank).toBe("elite");
    expect((restoredNpc.combatStats as Record<string, unknown>).currentHp).toBe(
      15,
    );

    const npcVal = validateNpcPersisted({ uid: "u", ...restoredNpc });
    expect(npcVal.success ? [] : npcVal.error.issues).toEqual([]);

    const selectedPcs = encounter.selectedPCs as Array<Record<string, unknown>>;
    const migratedPc = applyPreSaveTransforms(
      applyPostLoadTransforms(selectedPcs[0] as never),
    );
    expect(migratedPc.schemaVersion).toBe(PLAYER_CURRENT_SCHEMA_VERSION);
    expect(migratedPc.equipment[0].weapons?.[0]?.hands).toBe(1);
    const pcVal = validatePlayerPersisted({ uid: "u", ...migratedPc });
    expect(pcVal.success ? [] : pcVal.error.issues).toEqual([]);
  });
});
