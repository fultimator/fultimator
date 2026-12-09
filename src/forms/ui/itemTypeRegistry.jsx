import { accessoryFieldConfig } from "../rendering/config/itemConfigs/accessory";
import { armorFieldConfig } from "../rendering/config/itemConfigs/armor";
import { consumableFieldConfig } from "../rendering/config/itemConfigs/consumable";
import { customWeaponFieldConfig } from "../rendering/config/itemConfigs/customWeapon";
import { otherOptionalFieldConfig } from "../rendering/config/itemConfigs/otherOptional";
import { campActivityFieldConfig } from "../rendering/config/itemConfigs/campActivity";
import { zeroPowerOptionalFieldConfig } from "../rendering/config/itemConfigs/zeroPowerOptional";
import { quirkOptionalFieldConfig } from "../rendering/config/itemConfigs/quirkOptional";
import { heroicFieldConfig } from "../rendering/config/itemConfigs/heroic";
import { shieldFieldConfig } from "../rendering/config/itemConfigs/shield";
import { weaponFieldConfig } from "../rendering/config/itemConfigs/weapon";
import {
  buildAccessoryFormState,
  buildAccessorySavePayload,
  validateAccessoryPersisted,
} from "../schema/itemSchemas/accessory";
import {
  buildConsumableFormState,
  buildConsumableSavePayload,
  normalizeConsumable,
  validateConsumable,
} from "../schema/itemSchemas/consumable";
import {
  buildArmorFormState,
  buildArmorSavePayload,
  applyArmorZenitSideEffect,
  applyArmorSlotTierChange,
  getArmorSlotCostInfo,
  validateArmorPersisted,
} from "../schema/itemSchemas/armor";
import {
  buildHeroicFormState,
  buildHeroicSavePayload,
  validateHeroic,
  normalizeHeroic,
} from "../schema/itemSchemas/heroic";
import {
  buildShieldFormState,
  buildShieldSavePayload,
  validateShieldPersisted,
} from "../schema/itemSchemas/shield";
import {
  buildWeaponFormState,
  buildWeaponSavePayload,
  validateWeaponPersisted,
} from "../schema/itemSchemas/weapon";
import {
  buildCustomWeaponFormState,
  buildCustomWeaponSavePayload,
  applyCustomWeaponZenitSideEffect,
  applyCustomWeaponSlotTierChange,
  getCustomWeaponSlotCostInfo,
  validateCustomWeaponPersisted,
} from "../schema/itemSchemas/customWeapon";
import {
  buildOtherOptionalFormState,
  buildOtherOptionalSavePayload,
  validateOtherOptional,
  normalizeOtherOptional,
} from "../schema/itemSchemas/otherOptional";
import {
  buildCampActivityFormState,
  buildCampActivitySavePayload,
  validateCampActivity,
  normalizeCampActivity,
} from "../schema/itemSchemas/campActivity";
import {
  buildZeroPowerOptionalFormState,
  buildZeroPowerOptionalSavePayload,
  validateZeroPowerOptional,
  normalizeZeroPowerOptional,
} from "../schema/itemSchemas/zeroPowerOptional";
import {
  buildQuirkOptionalFormState,
  buildQuirkOptionalSavePayload,
  validateQuirkOptional,
  normalizeQuirkOptional,
} from "../schema/itemSchemas/quirkOptional";
import { normalizeDefensiveItem } from "../../libs/equipmentDefensiveNormalization";
import {
  normalizeWeaponLike,
  normalizeCustomWeaponLike,
} from "../../libs/weaponNormalization";
import allQualities from "../../libs/qualities";
import groupBy from "../../libs/groupby";
import {
  AccessoryPreviewCard,
  ArmorPreviewCard,
  ConsumablePreviewCard,
  CustomWeaponPreviewCard,
  HeroicPreviewCard,
  ShieldPreviewCard,
  WeaponPreviewCard,
  OtherOptionalPreviewCard,
  CampActivityPreviewCard,
  ZeroPowerOptionalPreviewCard,
  QuirkOptionalPreviewCard,
} from "./itemPreviewCards";

const weaponQualities = allQualities.filter((q) =>
  q.filter?.includes("weapon"),
);
const qualityGroups = Object.entries(groupBy(weaponQualities, "category")).map(
  ([category, qs]) => ({
    header: category,
    options: qs.map((q) => ({
      value: q.name,
      label: `${q.name} (${q.cost}z)`,
    })),
  }),
);

export const ITEM_TYPE_REGISTRY = {
  heroic: {
    buildState: (item) => buildHeroicFormState(item),
    buildSavePayload: (formState) => buildHeroicSavePayload(formState),
    normalizeUpload: (raw) => normalizeHeroic(raw),
    validate: validateHeroic,
    fieldConfig: heroicFieldConfig,
    groups: [
      { key: "core", label: "Core", cols: 2 },
      { key: "body", label: "Body", cols: 1 },
      { key: "resource", label: "Resource Points", cols: 2 },
      { key: "meta", label: "Meta", cols: 2 },
    ],
    PreviewCard: HeroicPreviewCard,
  },

  accessory: {
    buildState: (item) => buildAccessoryFormState(item),
    buildSavePayload: (formState) => buildAccessorySavePayload(formState),
    normalizeUpload: (raw) => normalizeDefensiveItem(raw, "accessory"),
    validate: validateAccessoryPersisted,
    fieldConfig: accessoryFieldConfig,
    groups: [
      { key: "core", label: "Accessory", cols: 2 },
      { key: "quality", label: "Quality", cols: 2 },
      { key: "modifiers", label: "Modifiers", cols: 2 },
    ],
    PreviewCard: AccessoryPreviewCard,
  },

  consumable: {
    buildState: (item) => buildConsumableFormState(item),
    buildSavePayload: (formState) => buildConsumableSavePayload(formState),
    normalizeUpload: (raw) => {
      try {
        return normalizeConsumable(raw);
      } catch {
        return null;
      }
    },
    validate: validateConsumable,
    fieldConfig: consumableFieldConfig,
    groups: [{ key: "core", label: "Consumable", cols: 2 }],
    PreviewCard: ConsumablePreviewCard,
  },

  armor: {
    buildState: (item, ctx) => buildArmorFormState(item, ctx),
    buildSavePayload: (formState, originalItem) =>
      buildArmorSavePayload(formState, originalItem),
    onAfterSave: (formState, originalItem, ctx) =>
      applyArmorZenitSideEffect(formState, originalItem, ctx),
    normalizeUpload: (raw) => {
      const data = normalizeDefensiveItem(raw);
      return data?.base?.category === "Armor" ? data : null;
    },
    validate: validateArmorPersisted,
    fieldConfig: armorFieldConfig,
    groups: (formState) => [
      { key: "core", label: "Armor", cols: 2 },
      formState.isSlotsVariant
        ? { key: "slots", label: "Technospheres", cols: 1 }
        : { key: "quality", label: "Quality", cols: 2 },
      { key: "modifiers", label: "Modifiers", cols: 2 },
    ],
    getSlotCostInfo: (formState, originalItem, ctx) =>
      getArmorSlotCostInfo(formState, originalItem, ctx),
    getSlotOnChange: (_formState, setFormState, ctx) => (key, next) => {
      if (key !== "slots") return setFormState(next);
      setFormState(applyArmorSlotTierChange(next, next.slots, ctx));
    },
    PreviewCard: ArmorPreviewCard,
  },

  shield: {
    buildState: (item) => buildShieldFormState(item),
    buildSavePayload: (formState, originalItem) =>
      buildShieldSavePayload(formState, originalItem),
    normalizeUpload: (raw) => {
      const data = normalizeDefensiveItem(raw);
      return data?.base?.category === "Shield" ? data : null;
    },
    validate: validateShieldPersisted,
    fieldConfig: shieldFieldConfig,
    groups: [
      { key: "core", label: "Shield", cols: 2 },
      { key: "quality", label: "Quality", cols: 2 },
      { key: "modifiers", label: "Modifiers", cols: 2 },
    ],
    PreviewCard: ShieldPreviewCard,
  },

  weapon: {
    buildState: (item) => buildWeaponFormState(item),
    buildSavePayload: (formState, originalItem) =>
      buildWeaponSavePayload(formState, originalItem),
    normalizeUpload: (raw) => normalizeWeaponLike(raw),
    validate: validateWeaponPersisted,
    fieldConfig: weaponFieldConfig,
    groups: [
      { key: "core", label: "Weapon", cols: 2 },
      { key: "accuracy", label: "Accuracy", cols: 2 },
      { key: "damage", label: "Damage", cols: 2 },
      { key: "quality", label: "Quality", cols: 2 },
      { key: "rareBonus", label: "Rare Bonus", cols: 2 },
      { key: "rare", label: "Rare", cols: 2 },
      { key: "modifiers", label: "Modifiers", cols: 2 },
    ],
    PreviewCard: WeaponPreviewCard,
  },

  customWeapon: {
    buildState: (item, ctx) => buildCustomWeaponFormState(item, ctx),
    buildSavePayload: (formState, originalItem) =>
      buildCustomWeaponSavePayload(formState, originalItem),
    onAfterSave: (formState, originalItem, ctx) =>
      applyCustomWeaponZenitSideEffect(formState, originalItem, ctx),
    normalizeUpload: (raw) => {
      if (raw?.dataType !== "weapon") return null;
      try {
        return normalizeCustomWeaponLike(raw);
      } catch {
        return null;
      }
    },
    validate: validateCustomWeaponPersisted,
    fieldConfig: customWeaponFieldConfig,
    groups: (formState) => [
      {
        key: "core",
        label: "Custom Weapon",
        cols: 2,
        extraProps: {
          selectedCategory: formState.selectedCategory,
          rareAccuracyBonus: formState.rareAccuracyBonus,
          isSecondForm: false,
        },
      },
      { key: "accuracy", label: "Accuracy", cols: 2 },
      { key: "damage", label: "Damage", cols: 2 },
      formState.isSlotsVariant
        ? {
            key: "slots",
            label: "Slots",
            cols: 1,
            extraProps: (fs, ctx) => ({
              isWeapon: true,
              isIntegrated: fs.isIntegrated,
              slots: fs.slots,
              player: ctx?.player,
              onAddToBank: ctx?.setPlayer
                ? (item, type) => {
                    const bankKey =
                      type === "mnemospheres" ? "mnemospheres" : "hoplospheres";
                    const genId = () =>
                      Math.random().toString(36).slice(2) +
                      Date.now().toString(36);
                    ctx.setPlayer((prev) => {
                      const prevEq0 = prev?.equipment?.[0] ?? {};
                      const eq0New = {
                        ...prevEq0,
                        [bankKey]: [
                          ...(prevEq0[bankKey] ?? []),
                          { ...item, id: item.id ?? genId() },
                        ],
                      };
                      const equipment = prev?.equipment
                        ? [eq0New, ...prev.equipment.slice(1)]
                        : [eq0New];
                      return { ...prev, equipment };
                    });
                  }
                : undefined,
            }),
          }
        : {
            key: "quality",
            label: "Quality",
            cols: 2,
            extraProps: { groups: qualityGroups },
          },
      {
        key: "rare",
        label: "Modifiers",
        cols: 2,
        accordionGroup: "modifiers_accordion",
        accordionDefaultExpanded: (s) =>
          (s.precModifier ?? 0) !== 0 ||
          (s.damageModifier ?? 0) !== 0 ||
          (s.defModifier ?? 0) !== 0 ||
          (s.mDefModifier ?? 0) !== 0 ||
          s.overrideDamageType ||
          s.rareAccuracyBonus ||
          s.rareDamageBonus,
      },
      {
        key: "modifiers",
        label: "Modifiers",
        cols: 2,
        accordionGroup: "modifiers_accordion",
      },
      ...(formState.hasTransforming
        ? [
            {
              key: "secondary",
              label: "weapon_customization_transforming_form",
              cols: 2,
              extraProps: {
                selectedCategory: formState.secondSelectedCategory,
                rareAccuracyBonus: formState.rareAccuracyBonus,
                isSecondForm: true,
              },
            },
            {
              key: "secondaryModifiers",
              label: "weapon_customization_transforming_form_modifiers",
              cols: 2,
              accordionGroup: "secondary_modifiers_accordion",
              accordionDefaultExpanded: (s) =>
                (s.secondPrecModifier ?? 0) !== 0 ||
                (s.secondDamageModifier ?? 0) !== 0 ||
                (s.secondDefModifier ?? 0) !== 0 ||
                (s.secondMDefModifier ?? 0) !== 0,
            },
          ]
        : []),
    ],
    getSlotCostInfo: (formState, originalItem, ctx) =>
      getCustomWeaponSlotCostInfo(formState, originalItem, ctx),
    getSlotOnChange: (_formState, setFormState, ctx) => (key, next) => {
      if (key !== "slots") return setFormState(next);
      setFormState(applyCustomWeaponSlotTierChange(next, next.slots, ctx));
    },
    getQualityOnChange: (formState, setFormState) => (next) => {
      if (
        next.selectedQuality !== formState.selectedQuality &&
        next.selectedQuality
      ) {
        const q = weaponQualities.find(
          (qu) => qu.name === next.selectedQuality,
        );
        if (q) {
          setFormState({
            ...next,
            qualityName: q.name,
            quality: q.quality,
            qualityCost: q.cost,
          });
          return;
        }
      }
      setFormState(next);
    },
    PreviewCard: CustomWeaponPreviewCard,
  },

  otherOptional: {
    buildState: (item) => buildOtherOptionalFormState(item),
    buildSavePayload: (formState) => buildOtherOptionalSavePayload(formState),
    normalizeUpload: (raw) => normalizeOtherOptional(raw),
    validate: validateOtherOptional,
    fieldConfig: otherOptionalFieldConfig,
    groups: [
      { key: "core", label: "Optional", cols: 1 },
      { key: "clock", label: "Clock", cols: 2 },
    ],
    PreviewCard: OtherOptionalPreviewCard,
  },

  campActivity: {
    buildState: (item) => buildCampActivityFormState(item),
    buildSavePayload: (formState) => buildCampActivitySavePayload(formState),
    normalizeUpload: (raw) => normalizeCampActivity(raw),
    validate: validateCampActivity,
    fieldConfig: campActivityFieldConfig,
    groups: [{ key: "core", label: "Camp Activity", cols: 1 }],
    PreviewCard: CampActivityPreviewCard,
  },

  zeroPowerOptional: {
    buildState: (item) => buildZeroPowerOptionalFormState(item),
    buildSavePayload: (formState) =>
      buildZeroPowerOptionalSavePayload(formState),
    normalizeUpload: (raw) => normalizeZeroPowerOptional(raw),
    validate: validateZeroPowerOptional,
    fieldConfig: zeroPowerOptionalFieldConfig,
    groups: [
      { key: "core", label: "Zero Power", cols: 2 },
      { key: "trigger", label: "Trigger", cols: 1 },
      { key: "effect", label: "Effect", cols: 1 },
    ],
    PreviewCard: ZeroPowerOptionalPreviewCard,
  },

  quirkOptional: {
    buildState: (item) => buildQuirkOptionalFormState(item),
    buildSavePayload: (formState) => buildQuirkOptionalSavePayload(formState),
    normalizeUpload: (raw) => normalizeQuirkOptional(raw),
    validate: validateQuirkOptional,
    fieldConfig: quirkOptionalFieldConfig,
    groups: [{ key: "core", label: "Quirk", cols: 1 }],
    PreviewCard: QuirkOptionalPreviewCard,
  },
};
