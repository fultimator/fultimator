import { z } from "zod";
import { PlayerPersistedSchema } from "./actorSchemas/pc";
import { NpcPersistedSchema } from "./actorSchemas/npc";

export const JSON_SCHEMA_TARGETS = [
  { file: "wiki/schemas/pc.schema.json", schema: PlayerPersistedSchema },
  { file: "wiki/schemas/npc.schema.json", schema: NpcPersistedSchema },
] as const;

export const toJsonSchema = (schema: z.ZodType) =>
  z.toJSONSchema(schema, {
    io: "input",
    reused: "ref",
    unrepresentable: "any",
  });
