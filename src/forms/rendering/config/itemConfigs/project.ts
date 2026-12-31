import type { ItemFieldConfig, GroupLabels, FieldConfig } from "../fieldConfig";
import type { Project } from "../../../schema/itemSchemas/project";
import { SHARED_LABEL_KEYS } from "./sharedLabelKeys";
import { metaFieldConfig } from "../metaFieldConfig";
import { behaviorsTabField, DEFAULT_ITEM_TABS } from "../shared/behaviorFields";

export type ProjectFormState = Project & {
  "meta.book"?: string;
  "meta.page"?: number;
  "meta.bookName"?: string;
  "meta.isOfficial"?: boolean;
};

const G = { core: "core", parameters: "parameters", crew: "crew" } as const;

export { DEFAULT_ITEM_TABS as projectTabs };

export const projectGroupLabels: GroupLabels = {
  core: "section.core",
  parameters: "Potency",
  crew: "Crew",
};

export const projectFieldConfig: ItemFieldConfig<ProjectFormState> = [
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
    gridSize: { xs: 12, sm: 4 },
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
    gridSize: { xs: 12, sm: 4 },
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
    key: "uses",
    kind: "editable",
    label: "Uses",
    component: "select",
    defaultValue: "consumable",
    group: G.parameters,
    order: 12,
    gridSize: { xs: 12, sm: 4 },
    componentProps: {
      options: [
        { value: "consumable", label: "Consumable" },
        { value: "permanent", label: "Permanent" },
      ],
    },
  },
  {
    key: "defect",
    kind: "editable",
    label: "Has terrible flaw",
    component: "checkbox",
    defaultValue: false,
    group: G.parameters,
    order: 13,
    gridSize: 12,
  },
  {
    key: "tinkerers",
    kind: "editable",
    label: "Number of Tinkerers",
    component: "number",
    defaultValue: 1,
    group: G.crew,
    order: 20,
    gridSize: { xs: 12, sm: 4 },
    componentProps: { min: 0, max: 10 },
  },
  {
    key: "helpers",
    kind: "editable",
    label: "Number of Hired Helpers",
    component: "number",
    defaultValue: 0,
    group: G.crew,
    order: 21,
    gridSize: { xs: 12, sm: 4 },
    componentProps: { min: 0, max: 10 },
  },
  {
    key: "visionary",
    kind: "editable",
    label: "Levels in Visionary",
    component: "number",
    defaultValue: 0,
    group: G.crew,
    order: 22,
    gridSize: { xs: 12, sm: 4 },
    componentProps: { min: 0, max: 10 },
  },
  ...(metaFieldConfig as unknown as ItemFieldConfig<ProjectFormState>),
  behaviorsTabField as unknown as FieldConfig<ProjectFormState>,
];
