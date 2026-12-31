import { z } from "zod";
import { MetaSchema } from "../meta";
import { BehaviorSchema } from "../shared/behaviorSchemas";

export const PROJECT_POWERS = ["minor", "medium", "major", "extreme"] as const;
export const PROJECT_AREAS = ["individual", "small", "large", "huge"] as const;
export const PROJECT_USES = ["consumable", "permanent"] as const;

export type ProjectPower = (typeof PROJECT_POWERS)[number];
export type ProjectArea = (typeof PROJECT_AREAS)[number];
export type ProjectUses = (typeof PROJECT_USES)[number];

const POWER_COSTS: Record<ProjectPower, number> = {
  minor: 100,
  medium: 200,
  major: 400,
  extreme: 800,
};

const AREA_COSTS: Record<ProjectArea, number> = {
  individual: 1,
  small: 2,
  large: 3,
  huge: 4,
};

const USES_COSTS: Record<ProjectUses, number> = {
  consumable: 1,
  permanent: 5,
};

export function calculateProjectStats(input: {
  power?: string;
  area?: string;
  uses?: string;
  defect?: boolean;
  tinkerers?: number;
  helpers?: number;
  visionary?: number;
}): {
  cost: number;
  progress: number;
  progressPerDay: number;
  days: number;
} {
  const power: ProjectPower = (PROJECT_POWERS as readonly string[]).includes(
    String(input.power),
  )
    ? (input.power as ProjectPower)
    : "minor";
  const area: ProjectArea = (PROJECT_AREAS as readonly string[]).includes(
    String(input.area),
  )
    ? (input.area as ProjectArea)
    : "individual";
  const uses: ProjectUses = (PROJECT_USES as readonly string[]).includes(
    String(input.uses),
  )
    ? (input.uses as ProjectUses)
    : "consumable";
  const defectMod = input.defect ? 0.75 : 1;
  const cost =
    POWER_COSTS[power] * AREA_COSTS[area] * USES_COSTS[uses] * defectMod;
  const progress = Math.ceil(cost / 100 > 1 ? cost / 100 : 1);
  const tinkerers = Number(input.tinkerers) || 0;
  const helpers = Number(input.helpers) || 0;
  const visionary = Number(input.visionary) || 0;
  const progressPerDay = tinkerers * 2 + helpers + visionary;
  const days = progressPerDay > 0 ? Math.ceil(progress / progressPerDay) : 0;

  return { cost, progress, progressPerDay, days };
}

export const ProjectSchema = z.object({
  id: z.string().optional(),
  fuid: z.string().optional(),
  name: z.string(),
  description: z.string().default(""),
  power: z.enum(PROJECT_POWERS).default("minor"),
  area: z.enum(PROJECT_AREAS).default("individual"),
  uses: z.enum(PROJECT_USES).default("consumable"),
  defect: z.boolean().default(false),
  tinkerers: z.number().default(1),
  helpers: z.number().default(0),
  visionary: z.number().default(0),
  cost: z.number().default(100),
  progress: z.number().default(1),
  days: z.number().default(1),
  progressPerDay: z.number().default(2),
  notes: z.string().optional(),
  behaviors: z.array(BehaviorSchema).optional(),
  meta: MetaSchema.optional(),
});

export type Project = z.infer<typeof ProjectSchema>;
