function clampUnit(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function toPercent(unit: number): string {
  return `${Math.round(clampUnit(unit) * 10000) / 100}%`;
}

export function alpha(color: string, opacity: number): string {
  return `color-mix(in srgb, ${color} ${toPercent(opacity)}, transparent)`;
}

export function lighten(color: string, coefficient: number): string {
  return `color-mix(in srgb, ${color} ${toPercent(1 - clampUnit(coefficient))}, #ffffff)`;
}

export function darken(color: string, coefficient: number): string {
  return `color-mix(in srgb, ${color} ${toPercent(1 - clampUnit(coefficient))}, #000000)`;
}
