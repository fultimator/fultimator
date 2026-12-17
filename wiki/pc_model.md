# PC Model

Schema: `src/forms/schema/actorSchemas/pc.ts`

For item schemas (weapons, armor, shields, accessories, custom weapons, spells) see [item_model.md](item_model.md).

JSON Schema: [schemas/pc.schema.json](schemas/pc.schema.json).
Full example: [examples/pc-full.json](../docs/examples/pc-full.json).

---

## Identity

- `id` {string}: Document ID
- `uid` {string}: Owner user ID
- `name` {string}: Display name
- `lvl` {int 1-60}: Level. The sum of the class levels
- `published` {bool?}: Firestore-only. Stripped on export. Not part of the Zod schema
- `schemaVersion` {int?}: Bumped during post-load migration transforms
- `createdAt` {number?}: Epoch milliseconds. Set on first save
- `updatedAt` {number?}: Epoch milliseconds. Bumped on every save
- `publishedAt` {number?}: Epoch milliseconds. Used to seed `createdAt` on documents that predate timestamps

---

## Traits

- `info.pronouns` {string}
- `info.identity` {string}
- `info.theme` {string}
- `info.origin` {string}
- `info.description` {string}
- `info.zenit` {int}: Currency
- `info.fabulapoints` {int}: Fabula Points
- `info.exp` {int}: Experience Points
- `info.imgurl` {string}: Portrait URL
- `info.portraitFitMode` {string?}: `"cover"` (default) or `"contain"`
- `info.mnemoLevelsSpent` {int?}: Levels spent on mnemosphere classes

### Bonds

- `info.bonds[n].name` {string}
- `info.bonds[n].admiration` / `.loyality` / `.affection` {bool}
- `info.bonds[n].inferiority` / `.mistrust` / `.hatred` {bool}

---

## Attributes

Replace `<key>` with: `dexterity` `insight` `might` `willpower`

- `attributes.<key>` {object}: `{ base: int }` - die size stored in `base`

---

## Stats

- `stats.hp` {object}: `{ max: int, current: int }` - Hit Points
- `stats.mp` {object}: `{ max: int, current: int }` - Mind Points
- `stats.ip` {object}: `{ max: int, current: int }` - Inventory Points

The app reads `max` and recalculates it from level, attributes and classes. A missing `max` is calculated on load; `base` is not used.

---

## Statuses

Replace `<key>` with: `slow` `dazed` `weak` `shaken` `enraged` `poisoned` `dexUp` `insUp` `migUp` `wlpUp`

- `statuses.<key>` {bool}: Default `false`. The `*Up` keys raise the matching attribute by one die size

---

## Modifiers

Flat numeric modifiers applied to derived stats.

- `modifiers.hp` / `.mp` / `.ip` {int}
- `modifiers.def` / `.mdef` / `.init` {int}
- `modifiers.meleePrec` / `.rangedPrec` / `.magicPrec` {int}

---

## Affinities

Replace `<key>` with: `physical` `air` `bolt` `dark` `earth` `fire` `ice` `light` `poison`

- `affinities.<key>` {string}: `"rs"` (Resistant) `"vu"` (Vulnerable) `"ab"` (Absorb) `"im"` (Immune) `"no"` (None). A missing key means normal damage; keys are not filled in on import

---

## Immunities

Replace `<key>` with: `slow` `dazed` `enraged` `weak` `shaken` `poisoned`

- `immunities.<key>` {bool}: `true` means immune to that status

---

## Martials

Aggregate martial proficiency flags derived from equipped classes.

- `martials.armor` / `.shields` / `.melee` / `.ranged` {bool}

---

## Rituals

Aggregate ritual discipline access derived from equipped classes.

- `rituals.ritualism` / `.arcanism` / `.chimerism` / `.elementalism` / `.entropism` / `.spiritism` {bool}

---

## Classes - `pc.classes[]`

- `classes[n].name` {string}
- `classes[n].lvl` {int}: Sum of the class skills' `currentLvl`, capped at 10. Recalculated on load unless `settings.automaticClassLevel` is `false`
- `classes[n].fuid` {string?}: Compendium class ID
- `classes[n].isHomebrew` {bool?}: Class was created by the user, not picked from the compendium
- `classes[n].benefits.hpplus` / `.mpplus` / `.ipplus` {int}: Default `0`
- `classes[n].benefits.isCustomBenefit` {bool}: Default `false`
- `classes[n].benefits.martials` {object}: `{ armor, shields, melee, ranged }` booleans
- `classes[n].benefits.rituals` {object}: `{ ritualism }` boolean
- `classes[n].benefits.other` {object[]}: `{ description: string }[]` custom benefit entries
- `classes[n].benefits.custom` {unknown[]}: Custom benefit entries
- `classes[n].benefits.spellClasses` {string[]}: Spell discipline tags e.g. `"default"`

### Skills - `classes[n].skills[m]`

- `classes[n].skills[m].name` {string}
- `classes[n].skills[m].currentLvl` / `.maxLvl` {int}: Default `0`
- `classes[n].skills[m].description` {string}
- `classes[n].skills[m].specialSkill` {string?}: Key of a special skill override
- `classes[n].skills[m].fuid` {string?}: Compendium item ID
- `classes[n].skills[m].behaviors` {Behavior[]?}: See [native_effects.md](native_effects.md)

### Heroic Skill - `classes[n].heroic`

A single object, not an array. New classes start with `{ name: "", description: "" }`.

- `classes[n].heroic.name` {string}
- `classes[n].heroic.quote` {string}
- `classes[n].heroic.description` {string}
- `classes[n].heroic.specialSkill` {string?}: Key of a special skill override
- `classes[n].heroic.meta` {object?}: `{ book, page?, bookName?, isOfficial }` - source book reference
- `classes[n].heroic.fuid` {string?}: Compendium item ID
- `classes[n].heroic.behaviors` {Behavior[]?}: See [native_effects.md](native_effects.md)
- `classes[n].heroic.resource` {object?}: Resource tracker, stored only when enabled

### Spells - `classes[n].spells[m]`

A union of 18 subtypes discriminated by `spellType`. See [item_model.md](item_model.md#pc-spells) for the full per-discipline schemas.

- `classes[n].spells[m].spellType` {string}: Discipline discriminant (18 values)
- `classes[n].spells[m].name` {string}
- `classes[n].spells[m].id` {string?}
- `classes[n].spells[m].itemType` {string?}: `"spell"`. Written by migration v7
- `classes[n].spells[m].range` {string?}: Default `"ranged"`. Written by migration v7
- `classes[n].spells[m].special` {string[]?}: Default `[]`. Written by migration v7
- `classes[n].spells[m].isMagisphere` {bool?}: Spell comes from a magisphere

---

## Equipment Container

Active inventory lives in `equipment[0]`. The array wrapper is a legacy artifact.

- `equipment[0].weapons` {Weapon[]}
- `equipment[0].customWeapons` {CustomWeapon[]}
- `equipment[0].shields` {Shield[]}
- `equipment[0].accessories` {Accessory[]}
- `equipment[0].armor` {Armor[]}
- `equipment[0].mnemospheres` {object[]?}
- `equipment[0].hoplospheres` {object[]?}
- `equipment[0].mnemoReceptacle` {string[]?}: Integrated technosphere slot IDs

See [item_model.md](item_model.md) for item field definitions.

---

## Equipped Slots

Active slot bindings. Each value is a slot reference or `null`.

Slots: `mainHand` `offHand` `armor` `accessory`

- `equippedSlots.<slot>` {SlotRef | null}

**SlotRef:** `{ source: "weapons" | "customWeapons" | "shields" | "armor" | "accessories", name: string, index?: int }`

### Vehicle Slots

Same structure as `equippedSlots` plus a `support` array. Slot references use `{ vehicleName, moduleName }`.

---

## Inventory - `pc.items[]`

- `items[n].fuid` {string?}: Compendium item ID
- `items[n].name` {string}
- `items[n].description` {string}
- `items[n].value` {int}
- `items[n].quantity` {int}

---

## Consumables - `pc.consumables[]`

- `consumables[n].fuid` {string?}: Compendium item ID
- `consumables[n].name` {string}
- `consumables[n].description` {string}
- `consumables[n].ipCost` {int}

---

## Notes - `pc.notes[]`

- `notes[n].fuid` {string?}: Compendium item ID
- `notes[n].name` {string}
- `notes[n].description` {string}: Flavor text
- `notes[n].effect` {string?}: Mechanical rules text
- `notes[n].clocks` {object[]?}: `{ name: string, sections: int 2-12, state: bool[] }` progress clocks

---

## Optional Rules

`quirk`, `zeroPower` and `campActivities` are shown only while the matching `settings.optionalRules` flag is on. The saved data stays if the flag is turned off. `others` has no flag.

Clocks on these entries use `clock: { sections: int 2-12 }` for the size and `clockState: bool[]` for the filled sections.

- `quirk` {object?}: `{ name, description, effect, clock?, clockState? }`
- `zeroPower` {object?}: `{ name, zeroTrigger?: { name, description }, zeroEffect?: { name, description }, clock?, clockState? }`
- `campActivities` {object[]?}: `{ name, description, targetDescription, effect }`. `description` is the target kind (default `"choice"`)
- `others` {object[]?}: `{ name, description, effect, clock?, clockState? }`

---

## Settings

- `settings.defaultView` {string?}: `"compact"` / `"normal"`
- `settings.advancement` {bool?}
- `settings.automaticClassLevel` {bool?}
- `settings.autoEquipUnarmed` {bool?}
- `settings.defaultUnarmedStrikeRef` {SlotRef?}
- `settings.optionalRules.quirks` {bool?}
- `settings.optionalRules.campActivities` {bool?}
- `settings.optionalRules.zeroPower` {bool?}
- `settings.optionalRules.technospheres` {bool?}
- `settings.optionalRules.technospheresVariant` {string?}: `"standard"` `"integrated"` `"mnemospheres"` `"hoplospheres"`
- `settings.optionalRules.innateClasses` {string[]?}
- `settings.specialSkillOverrides` {object?}: Map of skill name to `true`
- `settings.expandAllSections` {bool?}: Compact view starts with every section expanded. Default `true`

---

## Runtime Computed Fields

These fields are optional on the persisted document and populated by the engine at runtime. Do not write them manually.

- `resources.hp` / `.mp` {object}: `{ current, bonus }` - live resource pools
- `derived.def` / `.mdef` {object}: `{ bonus, override? }` - computed defense values
- `derived.init` {object}: `{ bonus }` - computed initiative
- `bonuses` {object}: Aggregated flat bonuses split into `incomingRecovery`, `incomingLoss`, `outgoingRecovery`, `accuracy`, `damage`, `incomingDamage`
- `multipliers` {object}: Aggregated multipliers for `incomingRecovery`, `incomingLoss`, `outgoingRecovery`
- `effects` {ActorEffect[]?}: Active effects applied to this actor. Each wraps a `behaviors` array. See [native_effects.md](native_effects.md#actor-effect)

---

## Legacy Compatibility

- `isEquipped` on items is legacy - authoritative equipped state lives in `equippedSlots` / `vehicleSlots`
- On load: root inventory arrays normalize into `equipment[0]`, `currentSL` becomes `currentLvl`, string notes become `{ name, description }`
