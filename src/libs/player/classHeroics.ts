export function getClassHeroics<T = Record<string, unknown>>(cls: {
  heroic?: unknown;
}): T[] {
  const heroic = cls?.heroic;
  if (Array.isArray(heroic)) return heroic as T[];
  if (heroic && typeof heroic === "object") return [heroic as T];
  return [];
}

export function getClassHeroic(cls: { heroic?: unknown }): {
  name: string;
  description: string;
  [key: string]: unknown;
} {
  return (
    getClassHeroics<{
      name: string;
      description: string;
      [key: string]: unknown;
    }>(cls)[0] ?? { name: "", description: "" }
  );
}
