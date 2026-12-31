import { z } from "zod";
import { MetaSchema } from "../meta";
import { BehaviorSchema } from "../shared/behaviorSchemas";

export const RITUAL_POWERS = ["minor", "medium", "major", "extreme"] as const;
export const RITUAL_AREAS = ["individual", "small", "large", "huge"] as const;

export type RitualPower = (typeof RITUAL_POWERS)[number];
export type RitualArea = (typeof RITUAL_AREAS)[number];

const POWER_PM: Record<RitualPower, number> = {
  minor: 20,
  medium: 30,
  major: 40,
  extreme: 50,
};

const POWER_DL: Record<RitualPower, number> = {
  minor: 7,
  medium: 10,
  major: 13,
  extreme: 16,
};

const POWER_CLOCK: Record<RitualPower, number> = {
  minor: 4,
  medium: 6,
  major: 6,
  extreme: 8,
};

const AREA_PM: Record<RitualArea, number> = {
  individual: 1,
  small: 2,
  large: 3,
  huge: 4,
};

export function calculateRitualStats(input: {
  power?: string;
  area?: string;
  ingredient?: boolean;
  itemHeld?: boolean;
  dlReduction?: number;
  fastRitual?: boolean;
}): { pm: number; dl: number; clock: number } {
  const power: RitualPower = (RITUAL_POWERS as readonly string[]).includes(
    String(input.power),
  )
    ? (input.power as RitualPower)
    : "minor";
  const area: RitualArea = (RITUAL_AREAS as readonly string[]).includes(
    String(input.area),
  )
    ? (input.area as RitualArea)
    : "individual";
  const ingredientMod = input.ingredient ? 0.5 : 1;
  const dlReduction = Number(input.dlReduction) || 0;
  const itemHeldMod = input.itemHeld ? dlReduction : 0;
  const pm = POWER_PM[power] * AREA_PM[area] * ingredientMod;
  const dl = POWER_DL[power] - itemHeldMod;
  let clock = POWER_CLOCK[power];
  if (input.fastRitual && clock >= 6) {
    clock -= 2;
  }
  return { pm, dl, clock };
}

export const RitualSchema = z.object({
  id: z.string().optional(),
  fuid: z.string().optional(),
  name: z.string(),
  description: z.string().default(""),
  power: z.enum(RITUAL_POWERS).default("minor"),
  area: z.enum(RITUAL_AREAS).default("individual"),
  ingredient: z.boolean().default(false),
  itemHeld: z.boolean().default(false),
  dlReduction: z.number().default(2),
  fastRitual: z.boolean().default(false),
  pm: z.number().default(20),
  dl: z.number().default(7),
  clock: z.number().default(4),
  notes: z.string().optional(),
  behaviors: z.array(BehaviorSchema).optional(),
  meta: MetaSchema.optional(),
});

export type Ritual = z.infer<typeof RitualSchema>;
