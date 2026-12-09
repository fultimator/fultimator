import { slugFuid } from "../../utils/compendiumRefs";
import { t } from "../../translation/translate";
import { deriveIsOfficial } from "../../forms/rendering/config/metaFieldConfig";

export const QA_SPECIES_SCAFFOLDS = {
  flying: {
    key: "flying",
    list: "special",
    pattern: /\b(fly(ing)?|flight)\b/i,
    ref: { book: "core", page: 307 },
  },
  thorns: {
    key: "thorns",
    list: "special",
    pattern: /\bthorns\b/i,
    ref: { book: "bestiary", page: 73 },
  },
};

export function scaffoldNameKey(scaffold) {
  return `role_qa_skill_${scaffold.key.replace(/-/g, "_")}`;
}

export function scaffoldName(scaffold) {
  return t(scaffoldNameKey(scaffold), undefined, true);
}

function scaffoldNames(scaffold) {
  const key = scaffoldNameKey(scaffold);
  return [t(key, undefined, true), t(key, undefined, true, ["en"])]
    .filter((name) => name && name !== key)
    .map((name) => name.trim().toLowerCase());
}

export function scaffoldReference(scaffold) {
  if (!scaffold.ref) return "";
  const book = t(scaffold.ref.book, undefined, true);
  return t("role_qa_ref", [book, scaffold.ref.page], true);
}

export function findCompendiumMatch(packItems, scaffold) {
  const type = scaffold.list === "actions" ? "npc-action" : "npc-special";
  const candidates = (packItems ?? []).filter((i) => i?.type === type);
  const wanted = slugFuid(scaffold.key);
  const byFuid = candidates.find((i) => slugFuid(i.data?.fuid) === wanted);
  if (byFuid) return byFuid.data;
  const names = scaffoldNames(scaffold);
  const byName = candidates.find((i) =>
    names.includes((i.data?.name ?? "").trim().toLowerCase()),
  );
  if (byName) return byName.data;
  if (!scaffold.pattern) return null;
  const loose = candidates.find(
    (i) =>
      scaffold.pattern.test(i.data?.name ?? "") ||
      scaffold.pattern.test(i.data?.fuid ?? ""),
  );
  return loose?.data ?? null;
}

export function scaffoldMeta(scaffold) {
  if (!scaffold.ref) return undefined;
  return {
    book: scaffold.ref.book,
    page: scaffold.ref.page,
    isOfficial: deriveIsOfficial(scaffold.ref.book),
  };
}

export function buildScaffoldItem(scaffold, match) {
  const item = {
    name: match?.name || scaffoldName(scaffold),
    effect: match ? match.effect || "" : scaffoldReference(scaffold),
    spCost: match?.spCost ?? 1,
    fuid: match?.fuid || scaffold.key,
  };
  const meta = match ? match.meta : scaffoldMeta(scaffold);
  return meta ? { ...item, meta } : item;
}
