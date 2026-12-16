export interface ThemeCustomization {
  primaryColor: string | null;
  secondaryColor: string | null;
  ternaryColor: string | null;
  quaternaryColor: string | null;
  accentColor: string | null;
  canvasColor: string | null;
  paperColor: string | null;
  textSecondaryColor: string | null;
  errorColor: string | null;
  successColor: string | null;

  panelRadius: number | null;
  controlRadius: number | null;

  bevelBordersEnabled: boolean | null;
  bevelBorderStyle: "solid" | "dashed" | "dotted" | "double" | "bevel" | null;
  bevelBorderColor: string | null;
  bevelBorderShadowColor: string | null;
  bevelBorderWidth: number | null;
  dividerColor: string | null;
  tableGridBorders: boolean | null;

  gradientsEnabled: boolean | null;
  gradientDirection: number | null;
  gradientLayers: number | null;
  gradientOpacity: number | null;

  frameEffectsEnabled: boolean | null;
  frameEffectStyle: "glow" | "metallic" | null;
  frameEffectColor: string | null;
  frameEffectIntensity: number | null;

  textEffectsEnabled: boolean | null;
  textPrimaryColor: string | null;
  headingColor: string | null;
  textEffectColor: string | null;
  textEffectType: "shadow" | "glow" | "outline" | null;
  textEffectIntensity: number | null;

  surfaceColor: string | null;
  surfaceDepth: string | null;
  vignetteStrength: number | null;
  backdropOpacity: number | null;
  buttonUppercase: boolean | null;
  buttonLetterSpacing: number | null;
  appBarGradient: boolean | null;
  metallicScrollbars: boolean | null;
}

export const PALETTE_COLOR_REFS = [
  "primary",
  "secondary",
  "ternary",
  "quaternary",
  "accent",
] as const;

export type PaletteColorRef = (typeof PALETTE_COLOR_REFS)[number];

export interface ResolvedPaletteColors {
  primary: string;
  secondary: string;
  ternary: string;
  quaternary: string;
  accent?: string;
}

export function isPaletteColorRef(v: unknown): v is PaletteColorRef {
  return (
    typeof v === "string" &&
    (PALETTE_COLOR_REFS as readonly string[]).includes(v)
  );
}

const CSS_VAR_REF_RE =
  /^var\(--theme-(primary|secondary|ternary|quaternary|accent)\)$/;

export function normalizeColorRef(v: unknown): string | null {
  if (v === null) return null;
  if (typeof v !== "string") return null;
  if (HEX_COLOR_RE.test(v)) return v;
  if (isPaletteColorRef(v)) return v;
  const varMatch = CSS_VAR_REF_RE.exec(v.trim());
  if (varMatch) return varMatch[1];
  return null;
}

export function resolveCustomizationColor(
  value: string | null | undefined,
  palette: ResolvedPaletteColors,
): string | null {
  if (!value) return null;
  if (isPaletteColorRef(value)) {
    return value === "accent"
      ? (palette.accent ?? palette.secondary)
      : palette[value];
  }
  const varMatch = CSS_VAR_REF_RE.exec(value.trim());
  if (varMatch) {
    const ref = varMatch[1] as PaletteColorRef;
    return ref === "accent"
      ? (palette.accent ?? palette.secondary)
      : palette[ref];
  }
  return value;
}

export const STYLE_EFFECT_COLOR_FIELDS: (keyof ThemeCustomization)[] = [
  "bevelBorderColor",
  "bevelBorderShadowColor",
  "dividerColor",
  "frameEffectColor",
  "textPrimaryColor",
  "textSecondaryColor",
  "headingColor",
  "textEffectColor",
  "surfaceColor",
  "surfaceDepth",
  "canvasColor",
  "paperColor",
  "errorColor",
  "successColor",
];

export function resolveCustomizationColors(
  customization: ThemeCustomization | null | undefined,
  palette: ResolvedPaletteColors,
): ThemeCustomization | null | undefined {
  if (!customization) return customization;
  const resolved: ThemeCustomization = { ...customization };
  for (const field of STYLE_EFFECT_COLOR_FIELDS) {
    const raw = resolved[field];
    if (typeof raw === "string") {
      (resolved as unknown as Record<string, unknown>)[field] =
        resolveCustomizationColor(raw, palette);
    }
  }
  return resolved;
}

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;
const BORDER_STYLES = ["solid", "dashed", "dotted", "double", "bevel"] as const;
const FRAME_EFFECT_STYLES = ["glow", "metallic"] as const;
const TEXT_EFFECT_TYPES = ["shadow", "glow", "outline"] as const;

function isNullOrHexColor(v: unknown): v is string | null {
  return v === null || (typeof v === "string" && HEX_COLOR_RE.test(v));
}
function isNullOrNumber(v: unknown): v is number | null {
  return v === null || typeof v === "number";
}
function isNullOrBoolean(v: unknown): v is boolean | null {
  return v === null || typeof v === "boolean";
}

/**
 * Validates and sanitizes an unknown value (e.g. from a JSON import) into a
 * safe Partial<ThemeCustomization>.
 */
export function sanitizeImportedCustomization(
  raw: unknown,
): Partial<ThemeCustomization> {
  if (typeof raw !== "object" || raw === null) return {};
  const obj = raw as Record<string, unknown>;
  const result: Partial<ThemeCustomization> = {};

  const hexFields: (keyof ThemeCustomization)[] = [
    "primaryColor",
    "secondaryColor",
    "ternaryColor",
    "quaternaryColor",
    "accentColor",
  ];
  const colorRefFields = STYLE_EFFECT_COLOR_FIELDS;
  const numFields: (keyof ThemeCustomization)[] = [
    "panelRadius",
    "controlRadius",
    "bevelBorderWidth",
    "gradientDirection",
    "gradientLayers",
    "gradientOpacity",
    "frameEffectIntensity",
    "textEffectIntensity",
    "vignetteStrength",
    "backdropOpacity",
    "buttonLetterSpacing",
  ];
  const boolFields: (keyof ThemeCustomization)[] = [
    "bevelBordersEnabled",
    "tableGridBorders",
    "gradientsEnabled",
    "frameEffectsEnabled",
    "textEffectsEnabled",
    "buttonUppercase",
    "appBarGradient",
    "metallicScrollbars",
  ];

  for (const key of hexFields) {
    if (key in obj && isNullOrHexColor(obj[key]))
      (result as Record<string, unknown>)[key] = obj[key];
  }
  for (const key of colorRefFields) {
    if (key in obj) {
      if (obj[key] === null) {
        (result as Record<string, unknown>)[key] = null;
      } else {
        const normalized = normalizeColorRef(obj[key]);
        if (normalized !== null) {
          (result as Record<string, unknown>)[key] = normalized;
        }
      }
    }
  }
  for (const key of numFields) {
    if (key in obj && isNullOrNumber(obj[key]))
      (result as Record<string, unknown>)[key] = obj[key];
  }
  for (const key of boolFields) {
    if (key in obj && isNullOrBoolean(obj[key]))
      (result as Record<string, unknown>)[key] = obj[key];
  }

  if ("bevelBorderStyle" in obj) {
    const v = obj.bevelBorderStyle;
    if (v === null || (BORDER_STYLES as readonly unknown[]).includes(v))
      result.bevelBorderStyle = v as typeof result.bevelBorderStyle;
  }
  if ("frameEffectStyle" in obj) {
    const v = obj.frameEffectStyle;
    if (v === null || (FRAME_EFFECT_STYLES as readonly unknown[]).includes(v))
      result.frameEffectStyle = v as typeof result.frameEffectStyle;
  }
  if ("textEffectType" in obj) {
    const v = obj.textEffectType;
    if (v === null || (TEXT_EFFECT_TYPES as readonly unknown[]).includes(v))
      result.textEffectType = v as typeof result.textEffectType;
  }

  return result;
}

export const DEFAULT_CUSTOMIZATION: ThemeCustomization = {
  primaryColor: null,
  secondaryColor: null,
  ternaryColor: null,
  quaternaryColor: null,
  accentColor: null,
  canvasColor: null,
  paperColor: null,
  textSecondaryColor: null,
  errorColor: null,
  successColor: null,
  panelRadius: null,
  controlRadius: null,
  bevelBordersEnabled: null,
  bevelBorderStyle: null,
  bevelBorderColor: null,
  bevelBorderShadowColor: null,
  bevelBorderWidth: null,
  dividerColor: null,
  tableGridBorders: null,
  gradientsEnabled: null,
  gradientDirection: null,
  gradientLayers: null,
  gradientOpacity: null,
  frameEffectsEnabled: null,
  frameEffectStyle: null,
  frameEffectColor: null,
  frameEffectIntensity: null,
  textEffectsEnabled: null,
  textPrimaryColor: null,
  headingColor: null,
  textEffectColor: null,
  textEffectType: null,
  textEffectIntensity: null,
  surfaceColor: null,
  surfaceDepth: null,
  vignetteStrength: null,
  backdropOpacity: null,
  buttonUppercase: null,
  buttonLetterSpacing: null,
  appBarGradient: null,
  metallicScrollbars: null,
};

export const PROFILE_STYLE_DEFAULTS: Record<
  string,
  { light: Partial<ThemeCustomization>; dark: Partial<ThemeCustomization> }
> = {
  dystopian: {
    light: {
      panelRadius: 4,
      controlRadius: 4,
      bevelBordersEnabled: true,
      bevelBorderStyle: "bevel",
      bevelBorderWidth: 2,
      tableGridBorders: true,
      gradientsEnabled: true,
      gradientDirection: 135,
      frameEffectsEnabled: true,
      frameEffectStyle: "metallic",
      frameEffectIntensity: 100,
      textEffectsEnabled: false,
      metallicScrollbars: true,
    },
    dark: {
      panelRadius: 4,
      controlRadius: 4,
      bevelBordersEnabled: true,
      bevelBorderStyle: "bevel",
      bevelBorderWidth: 2,
      tableGridBorders: true,
      gradientsEnabled: true,
      gradientDirection: 135,
      frameEffectsEnabled: true,
      frameEffectStyle: "metallic",
      frameEffectIntensity: 100,
      textEffectsEnabled: true,
      textEffectType: "shadow",
      textEffectColor: "#000000",
      textEffectIntensity: 100,
      metallicScrollbars: true,
    },
  },
  regalia: {
    light: {
      panelRadius: 8,
      controlRadius: 6,
      bevelBordersEnabled: true,
      gradientsEnabled: true,
      gradientDirection: 180,
    },
    dark: {
      panelRadius: 8,
      controlRadius: 6,
      bevelBordersEnabled: true,
      gradientsEnabled: true,
      gradientDirection: 180,
    },
  },
  noir: {
    light: {
      panelRadius: 0,
      controlRadius: 0,
      gradientsEnabled: false,
    },
    dark: {
      panelRadius: 0,
      controlRadius: 0,
      gradientsEnabled: false,
    },
  },
  flat: {
    light: {
      panelRadius: 0,
      controlRadius: 0,
      gradientsEnabled: false,
    },
    dark: {
      panelRadius: 0,
      controlRadius: 0,
      gradientsEnabled: false,
    },
  },
};

export function applyProfileStyleDefaults(
  profile: string,
  customization?: ThemeCustomization | null,
  mode: "light" | "dark" = "dark",
): ThemeCustomization {
  const defaults = PROFILE_STYLE_DEFAULTS[profile]?.[mode] ?? {};
  const result: ThemeCustomization = { ...DEFAULT_CUSTOMIZATION };
  for (const key of Object.keys(result) as (keyof ThemeCustomization)[]) {
    const userVal = customization?.[key];
    if (userVal !== null && userVal !== undefined) {
      (result as unknown as Record<string, unknown>)[key] = userVal;
    } else if (key in defaults && defaults[key] !== undefined) {
      (result as unknown as Record<string, unknown>)[key] = defaults[key];
    }
  }
  return result;
}
