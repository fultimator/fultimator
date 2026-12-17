function toNumber(value: unknown): number | undefined {
  if (typeof value === "number" && !Number.isNaN(value)) return value;
  return undefined;
}

type DefensiveItemKind = "armor" | "shield" | "accessory";

export function normalizeDefensiveItem<T extends object>(
  item: T | undefined,
  kind: DefensiveItemKind = "armor",
): T | undefined {
  if (!item) return item;

  const next: Record<string, unknown> = {
    ...(item as Record<string, unknown>),
  };

  if (kind === "accessory") {
    delete next.martial;
  } else if (next.martial === undefined) {
    next.martial = typeof next.isMartial === "boolean" ? next.isMartial : false;
  }
  delete next.isMartial;

  if (next.cost === undefined && next.value !== undefined) {
    next.cost = next.value;
  }
  delete next.value;

  if (next.quality === undefined) {
    next.quality = "";
  }

  const modifiers =
    next.modifiers && typeof next.modifiers === "object"
      ? ({ ...(next.modifiers as Record<string, unknown>) } as Record<
          string,
          unknown
        >)
      : undefined;

  const modifierAccuracy = modifiers
    ? (toNumber(modifiers.accuracy) ?? toNumber(modifiers.prec))
    : undefined;
  const flatPrec = toNumber(next.precModifier);
  const effectiveAccuracy = modifierAccuracy ?? flatPrec ?? 0;

  if (modifiers) {
    modifiers.accuracy = effectiveAccuracy;
    delete modifiers.prec;
    next.modifiers = modifiers;
  } else if (flatPrec !== undefined) {
    next.modifiers = { accuracy: flatPrec };
  }

  if (flatPrec === undefined) {
    next.precModifier = effectiveAccuracy;
  }

  const def = toNumber(next.def);
  const mdef = toNumber(next.mdef);
  const defBonus = toNumber(next.defbonus) ?? 0;
  const mdefBonus = toNumber(next.mdefbonus) ?? 0;
  if ((def ?? 0) === 0 && defBonus !== 0) {
    next.def = (def ?? 0) + defBonus;
  }
  if ((mdef ?? 0) === 0 && mdefBonus !== 0) {
    next.mdef = (mdef ?? 0) + mdefBonus;
  }
  delete next.defbonus;
  delete next.mdefbonus;

  return next as T;
}

export function normalizeDefensiveList<T extends object>(
  items: T[] = [],
  kind: DefensiveItemKind = "armor",
): T[] {
  return items.map((item) => normalizeDefensiveItem(item, kind) as T);
}
