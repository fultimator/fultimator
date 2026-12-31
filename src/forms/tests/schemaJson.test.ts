import { describe, expect, it } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import * as prettier from "prettier";
import { JSON_SCHEMA_TARGETS, toJsonSchema } from "../schema/toJsonSchema";

const root = resolve(__dirname, "../../..");
const update = process.env.UPDATE_SCHEMAS === "1";

describe("wiki JSON Schemas", () => {
  for (const { file, schema } of JSON_SCHEMA_TARGETS) {
    it(`${file} matches its Zod schema`, async () => {
      const path = resolve(root, file);
      const generated = toJsonSchema(schema);
      if (update) {
        const config = (await prettier.resolveConfig(path)) ?? {};
        const text = await prettier.format(JSON.stringify(generated, null, 2), {
          ...config,
          parser: "json",
        });
        writeFileSync(path, text);
        return;
      }
      const committed = JSON.parse(readFileSync(path, "utf8"));
      expect(
        committed,
        `${file} is stale. Run: npm run schema:generate`,
      ).toEqual(JSON.parse(JSON.stringify(generated)));
    });
  }
});
