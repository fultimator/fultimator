import type { ItemFieldConfig, GroupLabels, FieldConfig } from "../fieldConfig";
import type { Ritual } from "../../../schema/itemSchemas/ritual";
import { SHARED_LABEL_KEYS } from "./sharedLabelKeys";
import { metaFieldConfig } from "../metaFieldConfig";
import { behaviorsTabField, DEFAULT_ITEM_TABS } from "../shared/behaviorFields";

export type RitualFormState = Ritual & {
  "meta.book"?: string;
  "meta.page"?: number;
  "meta.bookName"?: string;
  "meta.isOfficial"?: boolean;
};

const G = { core: "core", parameters: "parameters" } as const;

export { DEFAULT_ITEM_TABS as ritualTabs };

export const ritualGroupLabels: GroupLabels = {
  core: "section.core",
  parameters: "Potency",
};

export const ritualFieldConfig: ItemFieldConfig<RitualFormState> = [
  {
    key: "fuid",
    kind: "editable",
    label: SHARED_LABEL_KEYS.fuid,
    component: "fuid",
    defaultValue: undefined,
    group: G.core,
    order: 0,
    gridSize: 12,
  },
  {
    key: "name",
    kind: "editable",
    label: SHARED_LABEL_KEYS.name,
    component: "text",
    defaultValue: "",
    group: G.core,
    order: 1,
    gridSize: 12,
    componentProps: { maxLength: 100, autoFocus: true },
    validationHints: { required: true },
  },
  {
    key: "description",
    kind: "editable",
    label: SHARED_LABEL_KEYS.description,
    component: "textarea",
    defaultValue: "",
    group: G.core,
    order: 2,
    gridSize: 12,
    componentProps: { maxLength: 2000 },
  },
  {
    key: "power",
    kind: "editable",
    label: "Potency",
    component: "select",
    defaultValue: "minor",
    group: G.parameters,
    order: 10,
    gridSize: { xs: 12, sm: 6 },
    componentProps: {
      options: [
        { value: "minor", label: "Minor" },
        { value: "medium", label: "Medium" },
        { value: "major", label: "Major" },
        { value: "extreme", label: "Extreme" },
      ],
    },
  },
  {
    key: "area",
    kind: "editable",
    label: "Area",
    component: "select",
    defaultValue: "individual",
    group: G.parameters,
    order: 11,
    gridSize: { xs: 12, sm: 6 },
    componentProps: {
      options: [
        { value: "individual", label: "Individual" },
        { value: "small", label: "Small" },
        { value: "large", label: "Large" },
        { value: "huge", label: "Huge" },
      ],
    },
  },
  {
    key: "ingredient",
    kind: "editable",
    label: "Using special ingredient",
    component: "checkbox",
    defaultValue: false,
    group: G.parameters,
    order: 12,
    gridSize: { xs: 12, sm: 6 },
  },
  {
    key: "fastRitual",
    kind: "editable",
    label: "Fast Ritual",
    component: "checkbox",
    defaultValue: false,
    group: G.parameters,
    order: 13,
    gridSize: { xs: 12, sm: 6 },
  },
  {
    key: "itemHeld",
    kind: "editable",
    label: "Override DL",
    component: "checkbox",
    defaultValue: false,
    group: G.parameters,
    order: 14,
    gridSize: { xs: 12, sm: 6 },
  },
  {
    key: "dlReduction",
    kind: "editable",
    label: "DL Reduction",
    component: "number",
    defaultValue: 2,
    group: G.parameters,
    order: 15,
    gridSize: { xs: 12, sm: 6 },
    dependencies: (s) => Boolean(s.itemHeld),
  },
  ...(metaFieldConfig as unknown as ItemFieldConfig<RitualFormState>),
  behaviorsTabField as unknown as FieldConfig<RitualFormState>,
];
