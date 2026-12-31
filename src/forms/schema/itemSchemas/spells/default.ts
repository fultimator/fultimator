import { z } from "zod";
import { MetaSchema } from "../../meta";
import {
  AccuracySchema,
  CostSchema,
  DamageSchema,
  PlayerSpellSheetFieldsSchema,
} from "./shared";
import { BehaviorSchema } from "../../shared/behaviorSchemas";

export const PlayerSpellDefaultSchema = z.object({
  ...PlayerSpellSheetFieldsSchema.shape,
  id: z.string().optional(),
  class: z.string().optional(),
  name: z.string().min(1),
  fuid: z.string().optional(),
  meta: MetaSchema.optional(),
  showInPlayerSheet: z.boolean().optional(),
  description: z.string(),
  isOffensive: z.boolean(),
  cost: CostSchema,
  maxTargets: z.number().int(),
  targetDescription: z.string(),
  duration: z.string(),
  accuracy: AccuracySchema,
  damage: DamageSchema,
  spellType: z.literal("default"),
  behaviors: z.array(BehaviorSchema).optional(),
});
