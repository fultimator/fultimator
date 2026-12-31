import type {
  GroupLabels,
  ItemFieldConfig,
  FieldConfig,
} from "../../fieldConfig";
import { metaFieldConfig } from "../../metaFieldConfig";
import type { PlayerSpellFormState } from "./types";
import { SPELL_TYPE_OPTIONS } from "./options";
import { defaultFields, defaultVisibilityFields } from "./default";
import { arcanistFields } from "./arcanist";
import { tinkererFields } from "./tinkerer";
import { pilotVehicleFields } from "./pilotVehicle";
import { giftFields } from "./gift";
import { danceFields } from "./dance";
import { therioformFields } from "./therioform";
import { magichantFields } from "./magichant";
import { symbolFields } from "./symbol";
import { invocationFields } from "./invocation";
import { wellspringFields } from "./wellspring";
import { cookingFields } from "./cooking";
import { magiseedFields } from "./magiseed";
import { SHARED_LABEL_KEYS, prefixedLabel } from "../sharedLabelKeys";
import {
  behaviorsTabField,
  behaviorGroupLabels,
  DEFAULT_ITEM_TABS,
} from "../../shared/behaviorFields";

export type { PlayerSpellFormState, PlayerSpellUiType } from "./types";
export { DEFAULT_ITEM_TABS as playerSpellTabs };
const SPELL_LABEL_PREFIX = "spell";

const SPELL_TYPES_WITHOUT_DESCRIPTION = new Set([
  "magiseed",
  "wellspring",
  "pilot-vehicle",
  "magichant",
  "magichant-key",
  "therioform",
]);

export const playerSpellGroupLabels: GroupLabels = {
  core: "section.core",
  accuracy: "section.accuracy",
  damage: "section.damage",
  details: "section.details",
  description: "section.body",
  effect: "section.effect",
  arcanist: "section.details",
  visibility: "Options",
  meta: "section.meta",
  ...behaviorGroupLabels,
};

export const playerSpellFieldConfig: ItemFieldConfig<PlayerSpellFormState> = [
  {
    key: "spellType",
    kind: "editable",
    label: prefixedLabel(SPELL_LABEL_PREFIX, SHARED_LABEL_KEYS.type),
    component: "select",
    defaultValue: "default",
    group: "core",
    order: 0,
    gridSize: { xs: 12, sm: 5 },
    componentProps: { options: SPELL_TYPE_OPTIONS },
  },
  {
    key: "fuid",
    kind: "editable",
    label: prefixedLabel(SPELL_LABEL_PREFIX, SHARED_LABEL_KEYS.fuid),
    component: "fuid",
    defaultValue: undefined,
    group: "core",
    order: 3,
    gridSize: 12,
  },
  {
    key: "name",
    kind: "editable",
    label: prefixedLabel(SPELL_LABEL_PREFIX, SHARED_LABEL_KEYS.name),
    component: "text",
    defaultValue: "",
    group: "core",
    order: 4,
    gridSize: "grow",
    validationHints: { required: true },
  },
  ...defaultFields,
  {
    key: "description",
    kind: "editable",
    label: prefixedLabel(SPELL_LABEL_PREFIX, SHARED_LABEL_KEYS.description),
    component: "textarea",
    defaultValue: "",
    group: "description",
    order: 60,
    fullWidth: true,
    dependencies: (s) => !SPELL_TYPES_WITHOUT_DESCRIPTION.has(s.spellType),
  },
  ...defaultVisibilityFields,
  ...arcanistFields,
  ...tinkererFields,
  ...pilotVehicleFields,
  ...giftFields,
  ...danceFields,
  ...therioformFields,
  ...magichantFields,
  ...symbolFields,
  ...invocationFields,
  ...wellspringFields,
  ...cookingFields,
  ...magiseedFields,
  ...(metaFieldConfig as unknown as ItemFieldConfig<PlayerSpellFormState>),
  behaviorsTabField as unknown as FieldConfig<PlayerSpellFormState>,
];
