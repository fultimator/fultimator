import { Components, Theme } from "@mui/material/styles";
import {
  applyProfileStyleDefaults,
  resolveCustomizationColors,
  type ThemeCustomization,
} from "./themeCustomization";

type Mode = "light" | "dark";
type ThemeStyleProfile = "default" | "dystopian" | "flat" | "regalia" | "noir";

const isEffectProfile = (profile: ThemeStyleProfile) =>
  profile === "dystopian" || profile === "regalia";

interface ThemeComponentFactoryOptions {
  mode: Mode;
  primary: string;
  secondary: string;
  ternary: string;
  quaternary: string;
  accent?: string;
  paper: string;
  profile?: ThemeStyleProfile;
  panelRadiusOverride?: number | null;
  controlRadiusOverride?: number | null;
  styleCustomization?: ThemeCustomization | null;
  successColor?: string | null;
  appBarGradient?: boolean | null;
  fuCssVars?: Record<string, string>;
}

interface ProfileTokens {
  panelRadius: number;
  controlRadius: number;
  multilineRadius: number;
  buttonRadius: number | null;

  textColor: string | null;
  accent: string | null;
  highlight: string | null;
  midTone: string | null;
  shadow: string | null;
  surface: string | null;

  bevelBorders: Record<string, string> | null;
  frameFx: Record<string, string> | null;

  panelSurface: string;
  arcGradient: string | null;
  vignetteGradient: string | null;

  menuShadow: string;
  paperBg: string;
  paperBorder: string;
  paperShadow: string;
  cardBg: string;
  outlinedBg: string;
  tabsBg: string;

  profileOutlinedBg: string;
  profileContainedBg: string;
  profileButtonTextColor: string;
}

function hexToRgb(hex: string) {
  const clean = hex.replace("#", "");
  const normalized =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const n = parseInt(normalized, 16);
  return {
    r: (n >> 16) & 255,
    g: (n >> 8) & 255,
    b: n & 255,
  };
}

function alpha(hex: string, opacity: number) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

function mix(hexA: string, hexB: string, weight: number) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weight));
  const r = Math.round(a.r + (b.r - a.r) * w);
  const g = Math.round(a.g + (b.g - a.g) * w);
  const bCh = Math.round(a.b + (b.b - a.b) * w);
  const toHex = (n: number) => n.toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(bCh)}`;
}

function getGradientDirection(
  customization: ThemeCustomization | null | undefined,
): number {
  return customization?.gradientDirection ?? 180;
}

function getGradientOpacity(
  customization: ThemeCustomization | null | undefined,
): number {
  const opacity = customization?.gradientOpacity ?? 100;
  return Math.max(0, Math.min(100, opacity)) / 100;
}

function getGradientLayers(
  customization: ThemeCustomization | null | undefined,
): number {
  return customization?.gradientLayers ?? 2;
}

function buildDefaultTokens(
  mode: Mode,
  primary: string,
  secondary: string,
  ternary: string,
  quaternary: string,
  paper: string,
  customization?: ThemeCustomization | null,
): ProfileTokens {
  const isDark = mode === "dark";
  const gradDir = getGradientDirection(customization);
  const surfaceColor =
    customization?.surfaceColor ??
    (isDark ? alpha(paper, 0.9) : alpha(paper, 0.95));
  const surfaceGrad =
    customization?.surfaceColor &&
    customization?.surfaceDepth &&
    customization?.gradientsEnabled !== false
      ? `linear-gradient(${gradDir}deg, ${customization.surfaceColor} 0%, ${mix(customization.surfaceColor, customization.surfaceDepth, 0.48)} 48%, ${customization.surfaceDepth} 100%)`
      : null;

  return {
    panelRadius: 6,
    controlRadius: 6,
    multilineRadius: 6,
    buttonRadius: null,

    textColor: null,
    accent: null,
    highlight: null,
    midTone: null,
    shadow: null,
    surface: null,

    bevelBorders: null,
    frameFx: null,

    panelSurface: surfaceGrad ?? surfaceColor,
    arcGradient: null,
    vignetteGradient: null,

    menuShadow: isDark
      ? "0 6px 18px rgba(6,14,24,0.6)"
      : "0 4px 16px rgba(0,0,0,0.2)",
    paperBg: surfaceColor,
    paperBorder: `1px solid ${alpha(quaternary, isDark ? 0.6 : 0.45)}`,
    paperShadow: isDark
      ? `inset 0 1px 0 ${alpha(secondary, 0.18)}, 0 2px 10px rgba(7,16,28,0.5)`
      : `inset 0 1px 0 ${alpha("#ffffff", 0.75)}, 0 1px 4px ${alpha(primary, 0.14)}`,

    cardBg: isDark
      ? `linear-gradient(${gradDir}deg, ${alpha(ternary, 0.92)} 0%, ${alpha(paper, 0.95)} 100%)`
      : `linear-gradient(${gradDir}deg, ${alpha("#ffffff", 0.9)} 0%, ${alpha(ternary, 0.9)} 100%)`,
    outlinedBg: isDark
      ? `linear-gradient(${gradDir}deg, ${alpha(primary, 0.45)} 0%, ${alpha(ternary, 0.5)} 100%)`
      : `linear-gradient(${gradDir}deg, ${alpha("#ffffff", 0.9)} 0%, ${alpha(ternary, 0.92)} 100%)`,
    tabsBg: isDark
      ? `linear-gradient(${gradDir}deg, ${alpha(primary, 0.5)} 0%, ${alpha(ternary, 0.8)} 100%)`
      : `linear-gradient(${gradDir}deg, ${alpha("#ffffff", 0.9)} 0%, ${alpha(ternary, 0.9)} 100%)`,

    profileOutlinedBg: isDark
      ? `linear-gradient(${gradDir}deg, ${alpha(primary, 0.45)} 0%, ${alpha(ternary, 0.5)} 100%)`
      : `linear-gradient(${gradDir}deg, ${alpha("#ffffff", 0.9)} 0%, ${alpha(ternary, 0.92)} 100%)`,
    profileContainedBg: `linear-gradient(${gradDir}deg, ${secondary} 0%, ${primary} 55%, ${quaternary} 100%)`,
    profileButtonTextColor: isDark ? "#eaf3ff" : primary,
  };
}

function buildFlatTokens(
  mode: Mode,
  primary: string,
  secondary: string,
  ternary: string,
  quaternary: string,
  paper: string,
  customization?: ThemeCustomization | null,
): ProfileTokens {
  const isDark = mode === "dark";
  const surfaceColor =
    customization?.surfaceColor ??
    (isDark ? alpha(paper, 0.9) : alpha(paper, 0.95));

  return {
    panelRadius: 0,
    controlRadius: 0,
    multilineRadius: 0,
    buttonRadius: null,

    textColor: null,
    accent: null,
    highlight: null,
    midTone: null,
    shadow: null,
    surface: null,

    bevelBorders: null,
    frameFx: null,

    panelSurface: surfaceColor,
    arcGradient: null,
    vignetteGradient: null,

    menuShadow: "none",
    paperBg: surfaceColor,
    paperBorder: `1px solid ${alpha(quaternary, isDark ? 0.6 : 0.45)}`,
    paperShadow: "none",

    cardBg:
      customization?.surfaceColor ??
      (isDark ? alpha(paper, 0.96) : alpha(paper, 0.98)),
    outlinedBg:
      customization?.surfaceColor ??
      (isDark ? alpha(paper, 0.85) : alpha(paper, 0.98)),
    tabsBg:
      customization?.surfaceColor ??
      (isDark ? alpha(paper, 0.9) : alpha(paper, 0.98)),

    profileOutlinedBg:
      customization?.surfaceColor ??
      (isDark ? alpha(paper, 0.85) : alpha(paper, 0.98)),
    profileContainedBg: primary,
    profileButtonTextColor: isDark ? "#eaf3ff" : primary,
  };
}

function buildDystopianTokens(
  mode: Mode,
  primary: string,
  secondary: string,
  ternary: string,
  quaternary: string,
  paper: string,
  customization?: ThemeCustomization | null,
): ProfileTokens {
  const isDark = mode === "dark";
  const gradDir = customization?.gradientDirection ?? 135;

  const textColor = isDark ? "#ffffff" : null;
  const highlight = isDark
    ? mix(secondary, "#ffffff", 0.84)
    : mix(secondary, "#ffffff", 0.75);
  const silverEdge = isDark
    ? mix(secondary, "#ffffff", 0.56)
    : mix(quaternary, "#ffffff", 0.25);
  const midTone = mix(primary, secondary, isDark ? 0.42 : 0.35);
  const shadow = mix(quaternary, "#000000", isDark ? 0.82 : 0.55);

  const surfaceTop =
    customization?.surfaceColor ??
    (isDark ? mix(primary, secondary, 0.18) : mix(paper, "#ffffff", 0.4));
  const surfaceBottom =
    customization?.surfaceDepth ??
    (isDark ? mix(quaternary, "#000000", 0.55) : mix(ternary, "#e4e8ee", 0.35));
  const surfaceMid = mix(surfaceTop, surfaceBottom, 0.48);
  const vignetteOpacity = (customization?.vignetteStrength ?? 0) / 100;
  const layers = getGradientLayers(customization);

  const panelGrad =
    customization?.gradientsEnabled === false
      ? surfaceTop
      : `linear-gradient(${gradDir}deg, ${surfaceTop} 0%, ${surfaceMid} 48%, ${surfaceBottom} 100%)`;

  const vignetteGradient =
    vignetteOpacity > 0 &&
    layers >= 2 &&
    customization?.gradientsEnabled !== false
      ? `linear-gradient(rgba(0,0,0,${isDark ? vignetteOpacity : vignetteOpacity * 0.22}) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 80%, rgba(0,0,0,${isDark ? vignetteOpacity : vignetteOpacity * 0.22}) 100%), ${panelGrad}`
      : panelGrad;

  const bevelBorders = {
    borderTop: `2px solid ${highlight}`,
    borderLeft: `2px solid ${highlight}`,
    borderBottom: `2px solid ${silverEdge}`,
    borderRight: `2px solid ${silverEdge}`,
  };

  const frameFx = isDark
    ? {
        boxShadow: [
          "0 0 0 1px rgba(0, 0, 0, 0.96)",
          "inset 0 1px 0 rgba(255, 255, 255, 0.88)",
          "inset 1px 0 0 rgba(255, 255, 255, 0.78)",
          "inset 0 -1px 0 rgba(0, 0, 0, 0.9)",
          "inset -1px 0 0 rgba(0, 0, 0, 0.85)",
          `inset 0 0 0 2px ${alpha(highlight, 0.32)}`,
          "0 4px 14px rgba(0, 0, 0, 0.78)",
        ].join(", "),
      }
    : {
        boxShadow:
          "0 0 0 1px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 2px 8px rgba(0, 0, 0, 0.18)",
      };

  return {
    panelRadius: 4,
    controlRadius: 4,
    multilineRadius: 4,
    buttonRadius: 4,

    textColor,
    accent: isDark ? mix(secondary, "#ffffff", 0.38) : primary,
    highlight,
    midTone,
    shadow,
    surface: surfaceTop,

    bevelBorders,
    frameFx,

    panelSurface: panelGrad,
    arcGradient: isDark
      ? `linear-gradient(${gradDir}deg, ${mix(primary, secondary, 0.35)} 0%, ${primary} 100%)`
      : `linear-gradient(${gradDir}deg, ${mix(paper, "#ffffff", 0.5)} 0%, ${ternary} 100%)`,
    vignetteGradient,

    menuShadow: isDark
      ? "0 8px 20px rgba(0, 0, 0, 0.82)"
      : `0 4px 16px ${alpha(primary, 0.2)}`,
    paperBg: surfaceTop,
    paperBorder: `1px solid ${isDark ? alpha(highlight, 0.72) : alpha(quaternary, 0.45)}`,
    paperShadow: frameFx.boxShadow,

    cardBg: panelGrad,
    outlinedBg: isDark
      ? `linear-gradient(180deg, ${alpha(primary, 0.7)} 0%, ${alpha(quaternary, 0.85)} 100%)`
      : `linear-gradient(180deg, ${alpha("#ffffff", 0.9)} 0%, ${alpha(ternary, 0.85)} 100%)`,
    tabsBg: isDark
      ? `linear-gradient(180deg, ${mix(primary, secondary, 0.25)} 0%, ${quaternary} 100%)`
      : `linear-gradient(180deg, ${alpha("#ffffff", 0.92)} 0%, ${ternary} 100%)`,

    profileOutlinedBg: isDark
      ? `linear-gradient(180deg, ${alpha(primary, 0.75)} 0%, ${alpha(quaternary, 0.9)} 100%)`
      : `linear-gradient(180deg, ${alpha("#ffffff", 0.92)} 0%, ${alpha(ternary, 0.88)} 100%)`,
    profileContainedBg: isDark
      ? `linear-gradient(180deg, ${mix(secondary, "#ffffff", 0.12)} 0%, ${primary} 55%, ${quaternary} 100%)`
      : `linear-gradient(180deg, ${secondary} 0%, ${primary} 60%, ${quaternary} 100%)`,
    profileButtonTextColor: isDark ? "#ffffff" : "#102050",
  };
}

function buildRegaliaTokens(
  mode: Mode,
  primary: string,
  secondary: string,
  ternary: string,
  quaternary: string,
  paper: string,
  customization?: ThemeCustomization | null,
): ProfileTokens {
  const isDark = mode === "dark";
  const gradDir = getGradientDirection(customization);
  const customSurfaceColor = customization?.surfaceColor;

  return {
    panelRadius: 10,
    controlRadius: 999,
    multilineRadius: 10,
    buttonRadius: null,

    textColor: null,
    accent: null,
    highlight: null,
    midTone: null,
    shadow: null,
    surface: null,

    bevelBorders: null,
    frameFx: null,

    panelSurface:
      customSurfaceColor ||
      (isDark
        ? `linear-gradient(${gradDir}deg, ${alpha(secondary, 0.28)} 0%, ${alpha(primary, 0.84)} 55%, ${alpha(paper, 0.96)} 100%)`
        : `linear-gradient(${gradDir}deg, ${alpha(secondary, 0.12)} 0%, ${alpha(ternary, 0.9)} 100%)`),

    arcGradient: null,
    vignetteGradient: null,

    menuShadow: isDark
      ? `0 8px 24px ${alpha(primary, 0.35)}`
      : `0 6px 20px ${alpha(primary, 0.25)}`,

    paperBg:
      customSurfaceColor || (isDark ? alpha(paper, 0.9) : alpha(paper, 0.95)),
    paperBorder: `1px solid ${alpha(quaternary, isDark ? 0.6 : 0.45)}`,
    paperShadow: isDark
      ? `inset 0 1px 0 ${alpha(secondary, 0.18)}, 0 2px 10px rgba(7,16,28,0.5)`
      : `inset 0 1px 0 ${alpha("#ffffff", 0.75)}, 0 1px 4px ${alpha(primary, 0.14)}`,

    cardBg:
      customSurfaceColor ||
      (isDark
        ? `linear-gradient(${gradDir}deg, ${alpha(secondary, 0.28)} 0%, ${alpha(primary, 0.84)} 55%, ${alpha(paper, 0.96)} 100%)`
        : `linear-gradient(${gradDir}deg, ${alpha(secondary, 0.12)} 0%, ${alpha(ternary, 0.9)} 100%)`),

    outlinedBg: isDark
      ? `linear-gradient(${gradDir}deg, ${alpha(secondary, 0.3)} 0%, ${alpha(primary, 0.62)} 100%)`
      : `linear-gradient(${gradDir}deg, ${alpha("#ffffff", 0.9)} 0%, ${alpha(secondary, 0.22)} 100%)`,

    tabsBg: isDark
      ? `linear-gradient(${gradDir}deg, ${alpha(secondary, 0.24)} 0%, ${alpha(primary, 0.72)} 100%)`
      : `linear-gradient(${gradDir}deg, ${alpha("#ffffff", 0.92)} 0%, ${alpha(secondary, 0.22)} 100%)`,

    profileOutlinedBg: isDark
      ? `linear-gradient(${gradDir}deg, ${mix(secondary, "#000000", 0.3)} 0%, ${mix(primary, "#000000", 0.24)} 100%)`
      : `linear-gradient(${gradDir}deg, ${mix("#ffffff", secondary, 0.18)} 0%, ${mix("#ffffff", primary, 0.12)} 100%)`,

    profileContainedBg: isDark
      ? `linear-gradient(${gradDir}deg, ${mix(secondary, "#000000", 0.18)} 0%, ${mix(primary, "#000000", 0.24)} 55%, ${mix(quaternary, "#000000", 0.16)} 100%)`
      : `linear-gradient(${gradDir}deg, ${mix(secondary, "#ffffff", 0.66)} 0%, ${mix(primary, "#ffffff", 0.52)} 55%, ${mix(quaternary, "#ffffff", 0.42)} 100%)`,

    profileButtonTextColor: isDark ? "#f8fbff" : "#11264a",
  };
}

function buildNoirTokens(
  mode: Mode,
  primary: string,
  secondary: string,
  ternary: string,
  quaternary: string,
  paper: string,
  customization?: ThemeCustomization | null,
): ProfileTokens {
  const isDark = mode === "dark";
  const gradDir = getGradientDirection(customization);
  const surfaceColor =
    customization?.surfaceColor ?? (isDark ? "#111111" : "#ffffff");
  const surfaceDepth =
    customization?.surfaceDepth ?? (isDark ? "#0b0b0b" : ternary);
  const customSurfaceColor = customization?.surfaceColor;

  return {
    panelRadius: 4,
    controlRadius: 6,
    multilineRadius: 6,
    buttonRadius: null,

    textColor: null,
    accent: null,
    highlight: null,
    midTone: null,
    shadow: null,
    surface: null,

    bevelBorders: null,
    frameFx: null,

    panelSurface:
      customSurfaceColor ||
      (isDark
        ? `linear-gradient(${gradDir}deg, ${alpha(surfaceColor, 0.95)} 0%, ${alpha(surfaceDepth, 0.98)} 100%)`
        : `linear-gradient(${gradDir}deg, ${alpha(surfaceColor, 0.95)} 0%, ${alpha(surfaceDepth, 0.98)} 100%)`),
    arcGradient: null,
    vignetteGradient: null,

    menuShadow: isDark
      ? "0 6px 18px rgba(6,14,24,0.6)"
      : `0 4px 16px ${alpha(primary, 0.2)}`,
    paperBg: customSurfaceColor || alpha(paper, isDark ? 0.9 : 0.95),
    paperBorder: `1px solid ${alpha(quaternary, isDark ? 0.6 : 0.45)}`,
    paperShadow: isDark
      ? `inset 0 1px 0 ${alpha("#ffffff", 0.05)}, 0 0 0 1px ${alpha("#000000", 0.35)}`
      : `inset 0 1px 0 ${alpha("#ffffff", 0.75)}, 0 1px 4px ${alpha(primary, 0.14)}`,

    cardBg:
      customSurfaceColor ||
      (isDark
        ? `linear-gradient(${gradDir}deg, ${alpha(surfaceColor, 0.95)} 0%, ${alpha(surfaceDepth, 0.98)} 100%)`
        : `linear-gradient(${gradDir}deg, ${alpha("#ffffff", 0.9)} 0%, ${alpha(ternary, 0.9)} 100%)`),
    outlinedBg:
      customSurfaceColor ||
      (isDark
        ? `linear-gradient(${gradDir}deg, ${alpha(surfaceColor, 0.9)} 0%, ${alpha(surfaceDepth, 0.9)} 100%)`
        : `linear-gradient(${gradDir}deg, ${alpha("#ffffff", 0.9)} 0%, ${alpha(ternary, 0.92)} 100%)`),
    tabsBg:
      customSurfaceColor ||
      (isDark
        ? `linear-gradient(${gradDir}deg, ${alpha("#121212", 0.96)} 0%, ${alpha(surfaceDepth, 0.98)} 100%)`
        : `linear-gradient(${gradDir}deg, ${alpha("#ffffff", 0.9)} 0%, ${alpha(ternary, 0.9)} 100%)`),

    profileOutlinedBg:
      customSurfaceColor ||
      (isDark
        ? `linear-gradient(${gradDir}deg, ${alpha(surfaceColor, 0.9)} 0%, ${alpha(surfaceDepth, 0.9)} 100%)`
        : `linear-gradient(${gradDir}deg, ${alpha("#ffffff", 0.9)} 0%, ${alpha(ternary, 0.92)} 100%)`),
    profileContainedBg: isDark
      ? customSurfaceColor ||
        `linear-gradient(${gradDir}deg, ${alpha(surfaceColor, 0.9)} 0%, ${alpha(surfaceDepth, 0.9)} 100%)`
      : `linear-gradient(${gradDir}deg, ${secondary} 0%, ${primary} 55%, ${quaternary} 100%)`,
    profileButtonTextColor: isDark ? "#eaf3ff" : primary,
  };
}

function buildProfileTokens(
  profile: ThemeStyleProfile,
  mode: Mode,
  primary: string,
  secondary: string,
  ternary: string,
  quaternary: string,
  paper: string,
  customization?: ThemeCustomization | null,
): ProfileTokens {
  switch (profile) {
    case "flat":
      return buildFlatTokens(
        mode,
        primary,
        secondary,
        ternary,
        quaternary,
        paper,
        customization,
      );
    case "dystopian":
      return buildDystopianTokens(
        mode,
        primary,
        secondary,
        ternary,
        quaternary,
        paper,
        customization,
      );
    case "regalia":
      return buildRegaliaTokens(
        mode,
        primary,
        secondary,
        ternary,
        quaternary,
        paper,
        customization,
      );
    case "noir":
      return buildNoirTokens(
        mode,
        primary,
        secondary,
        ternary,
        quaternary,
        paper,
        customization,
      );
    case "default":
    default:
      return buildDefaultTokens(
        mode,
        primary,
        secondary,
        ternary,
        quaternary,
        paper,
        customization,
      );
  }
}

function applyStyleEffectCustomizations(
  tokens: ProfileTokens,
  customization: ThemeCustomization | null | undefined,
): ProfileTokens {
  if (!customization) return tokens;

  const modified = { ...tokens };

  if (customization.bevelBordersEnabled === false) modified.bevelBorders = null;
  if (customization.frameEffectsEnabled === false) modified.frameFx = null;
  if (customization.textEffectsEnabled === false) modified.textColor = null;

  if (customization.gradientsEnabled === false) {
    modified.cardBg = "transparent";
    modified.outlinedBg = "transparent";
    modified.tabsBg = "transparent";
    modified.panelSurface = "transparent";
    modified.profileOutlinedBg = "transparent";
    modified.profileContainedBg = "transparent";
    modified.arcGradient = null;
    modified.vignetteGradient = null;
  }

  return modified;
}

function isEffectEnabled(
  granular: boolean | null | undefined,
  legacy: boolean | null | undefined,
): boolean {
  if (granular !== null && granular !== undefined) return granular !== false;
  if (legacy !== null && legacy !== undefined) return legacy !== false;
  return true;
}

function getEffectIntensity(
  customIntensity: number | null | undefined,
  globalIntensity: number | null | undefined,
): number {
  if (customIntensity !== null && customIntensity !== undefined) {
    return Math.max(0, Math.min(100, customIntensity)) / 100;
  }
  if (globalIntensity !== null && globalIntensity !== undefined) {
    return Math.max(0, Math.min(100, globalIntensity)) / 100;
  }
  return 1;
}

function buildBevelBorders(
  baseTokens: Record<string, string> | null,
  customization: ThemeCustomization | null | undefined,
  fallbackColor: string,
): Record<string, string> | null {
  const hasCustomBorder =
    customization?.bevelBorderStyle ||
    customization?.bevelBorderColor ||
    customization?.bevelBorderShadowColor ||
    customization?.bevelBorderWidth;

  if (!hasCustomBorder) return baseTokens;

  const borderWidth = (customization?.bevelBorderWidth ?? 2) + "px";
  const borderStyle = customization?.bevelBorderStyle ?? "solid";
  const finalColor =
    customization?.bevelBorderColor ||
    (baseTokens
      ? extractColorFromBorder(baseTokens.borderTop || fallbackColor)
      : fallbackColor);

  if (borderStyle === "bevel") {
    const shadowColor =
      customization?.bevelBorderShadowColor ||
      (baseTokens?.borderBottom
        ? extractColorFromBorder(baseTokens.borderBottom)
        : mix(finalColor, "#000000", 0.55));
    return {
      borderTop: `${borderWidth} solid ${finalColor}`,
      borderLeft: `${borderWidth} solid ${finalColor}`,
      borderBottom: `${borderWidth} solid ${shadowColor}`,
      borderRight: `${borderWidth} solid ${shadowColor}`,
    };
  }

  const value = `${borderWidth} ${borderStyle} ${finalColor}`;
  return {
    borderTop: value,
    borderLeft: value,
    borderBottom: value,
    borderRight: value,
  };
}

function extractColorFromBorder(borderStr: string): string {
  const parts = borderStr.split(" ");
  const lastPart = parts[parts.length - 1];
  return lastPart && (lastPart.startsWith("#") || lastPart.startsWith("rgb"))
    ? lastPart
    : "#000000";
}

function buildFrameEffect(
  baseTokens: Record<string, string> | null,
  customization: ThemeCustomization | null | undefined,
  intensity: number,
): Record<string, string> | null {
  const effectColor = customization?.frameEffectColor;
  const effectStyle = customization?.frameEffectStyle ?? "glow";
  const effectIntensity = Math.max(0, Math.min(1, intensity));

  if (effectStyle === "metallic") {
    const base = effectColor || "#e4e8ef";
    const rimLight = mix(base, "#ffffff", 0.45);
    const rimMid = mix(base, "#606670", 0.45);
    const rimDark = mix(base, "#000000", 0.72);
    return {
      boxShadow: [
        `0 0 0 1px rgba(0,0,0,${(0.95 * effectIntensity).toFixed(2)})`,
        `inset 0 1px 0 ${alpha(rimLight, 0.95 * effectIntensity)}`,
        `inset 1px 0 0 ${alpha(rimLight, 0.85 * effectIntensity)}`,
        `inset 0 -1px 0 ${alpha(rimDark, 0.92 * effectIntensity)}`,
        `inset -1px 0 0 ${alpha(rimDark, 0.88 * effectIntensity)}`,
        `inset 0 0 0 2px ${alpha(rimMid, 0.55 * effectIntensity)}`,
        `0 4px 12px rgba(0,0,0,${(0.75 * effectIntensity).toFixed(2)})`,
      ].join(", "),
    };
  }

  if (effectColor) {
    return {
      boxShadow: `0 0 0 1px ${alpha(effectColor, 0.7 * effectIntensity)}, 0 0 6px ${alpha(effectColor, 0.35 * effectIntensity)}, 0 4px 12px rgba(0,0,0,${(0.65 * effectIntensity).toFixed(2)})`,
    };
  }

  if (!baseTokens?.boxShadow) return null;
  return { boxShadow: baseTokens.boxShadow };
}

function buildTextEffect(
  customization: ThemeCustomization | null | undefined,
  intensity: number,
): string {
  const effectColor = customization?.textEffectColor;
  const effectType = customization?.textEffectType ?? "shadow";
  const effectIntensity = Math.max(0, Math.min(1, intensity));

  if (!effectColor || effectIntensity === 0) return "none";

  switch (effectType) {
    case "glow":
      return `0 0 ${Math.round(4 * effectIntensity)}px ${effectColor}`;
    case "outline":
      return `0 0 ${Math.round(2 * effectIntensity)}px ${effectColor}`;
    case "shadow":
    default:
      return `${Math.round(1 * effectIntensity)}px ${Math.round(1 * effectIntensity)}px 0 ${effectColor}`;
  }
}

// Relative luminance (0-1), used to detect near-black primaries in dark mode.
function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

// Near-black primary in dark mode: use white-alpha so selected states stay visible.
function selectionBg(primary: string, isDark: boolean): string {
  if (isDark && relativeLuminance(primary) < 0.02)
    return alpha("#ffffff", 0.14);
  return alpha(primary, isDark ? 0.8 : 0.2);
}

function selectionHoverBg(
  quaternary: string,
  primary: string,
  isDark: boolean,
): string {
  if (isDark && relativeLuminance(primary) < 0.02)
    return alpha("#ffffff", 0.22);
  return alpha(quaternary, isDark ? 0.9 : 0.24);
}

function tableRowSelectionBg(primary: string, isDark: boolean): string {
  if (isDark && relativeLuminance(primary) < 0.02)
    return alpha("#ffffff", 0.12);
  return alpha(primary, isDark ? 0.16 : 0.1);
}

function applyGradientOpacity(
  background: string,
  opacity: number,
  isDark: boolean,
): string {
  if (opacity === 1) return background;
  const overlayColor = isDark ? "0,0,0" : "255,255,255";
  const overlayOpacity = 1 - opacity;
  return `linear-gradient(rgba(${overlayColor},${overlayOpacity})), ${background}`;
}

export function getThemePanelRadius({
  mode,
  primary,
  secondary,
  ternary,
  quaternary,
  paper,
  profile = "default",
  panelRadiusOverride,
  styleCustomization,
}: Pick<
  ThemeComponentFactoryOptions,
  | "mode"
  | "primary"
  | "secondary"
  | "ternary"
  | "quaternary"
  | "paper"
  | "profile"
  | "panelRadiusOverride"
  | "styleCustomization"
>): number {
  const tokens = buildProfileTokens(
    profile,
    mode,
    primary,
    secondary,
    ternary,
    quaternary,
    paper,
    styleCustomization,
  );
  if (panelRadiusOverride !== null && panelRadiusOverride !== undefined)
    return panelRadiusOverride;
  return tokens.panelRadius;
}

export function createThemeComponents({
  mode,
  primary,
  secondary,
  ternary,
  quaternary,
  accent: accentProp,
  paper,
  profile = "default",
  panelRadiusOverride,
  controlRadiusOverride,
  styleCustomization: rawStyleCustomization,
  successColor: successColorProp,
  appBarGradient: appBarGradientProp,
  fuCssVars,
}: ThemeComponentFactoryOptions): Components<Theme> {
  const isDark = mode === "dark";
  const resolvedAccent = accentProp ?? secondary;
  const hasExplicitAccent = Boolean(accentProp && accentProp !== secondary);
  const mergedCustomization = applyProfileStyleDefaults(
    profile,
    rawStyleCustomization,
    mode,
  );
  const styleCustomization = resolveCustomizationColors(mergedCustomization, {
    primary,
    secondary,
    ternary,
    quaternary,
    accent: resolvedAccent,
  });

  let tokens = buildProfileTokens(
    profile,
    mode,
    primary,
    secondary,
    ternary,
    quaternary,
    paper,
    styleCustomization,
  );
  tokens = applyStyleEffectCustomizations(tokens, styleCustomization);

  const defaultColorTokens = buildDefaultTokens(
    mode,
    primary,
    secondary,
    ternary,
    quaternary,
    paper,
    styleCustomization,
  );

  const hasCustomSurfaceColor =
    styleCustomization?.surfaceColor !== null &&
    styleCustomization?.surfaceColor !== undefined;
  const hasCustomSurfaceDepth =
    styleCustomization?.surfaceDepth !== null &&
    styleCustomization?.surfaceDepth !== undefined;
  const hasCustomSurfaceEffectColor =
    hasCustomSurfaceColor || hasCustomSurfaceDepth;
  const isDystopian = profile === "dystopian";
  const allowProfileSurfaceColorStyling =
    hasCustomSurfaceEffectColor || isDystopian;

  const hasCustomVignetteStrength =
    styleCustomization?.vignetteStrength !== null &&
    styleCustomization?.vignetteStrength !== undefined;

  if (!hasCustomSurfaceEffectColor && !isDystopian) {
    tokens = {
      ...tokens,
      panelSurface: defaultColorTokens.panelSurface,
      arcGradient: defaultColorTokens.arcGradient,
      vignetteGradient: hasCustomVignetteStrength
        ? tokens.vignetteGradient
        : defaultColorTokens.vignetteGradient,
      menuShadow: defaultColorTokens.menuShadow,
      paperBg: defaultColorTokens.paperBg,
      paperBorder: defaultColorTokens.paperBorder,
      paperShadow: defaultColorTokens.paperShadow,
      cardBg: defaultColorTokens.cardBg,
      outlinedBg: defaultColorTokens.outlinedBg,
      tabsBg: defaultColorTokens.tabsBg,
      profileOutlinedBg: defaultColorTokens.profileOutlinedBg,
      profileContainedBg: defaultColorTokens.profileContainedBg,
      profileButtonTextColor: defaultColorTokens.profileButtonTextColor,
    };
  }

  let panelRadius = tokens.panelRadius;
  let controlRadius = tokens.controlRadius;

  if (panelRadiusOverride !== null && panelRadiusOverride !== undefined)
    panelRadius = panelRadiusOverride;
  if (controlRadiusOverride !== null && controlRadiusOverride !== undefined)
    controlRadius = controlRadiusOverride;

  const multilineRadius = tokens.multilineRadius;

  const enableGradients =
    profile !== "noir" &&
    isEffectEnabled(styleCustomization?.gradientsEnabled, undefined);
  const enableBevelBorders = isEffectEnabled(
    styleCustomization?.bevelBordersEnabled,
    undefined,
  );
  const enableFrameEffects = isEffectEnabled(
    styleCustomization?.frameEffectsEnabled,
    undefined,
  );
  const enableTextEffects = isEffectEnabled(
    styleCustomization?.textEffectsEnabled,
    undefined,
  );
  const hasCustomFrameEffectColor =
    styleCustomization?.frameEffectColor !== null &&
    styleCustomization?.frameEffectColor !== undefined;
  const hasCustomTextEffectColor =
    styleCustomization?.textEffectColor !== null &&
    styleCustomization?.textEffectColor !== undefined;
  const shouldApplyTextEffectColor =
    enableTextEffects && hasCustomTextEffectColor;
  const defaultDialogTitleTextColor =
    isDark || profile !== "noir" ? "#f4faff" : "#0f1e3d";

  const buttonUppercase =
    styleCustomization?.buttonUppercase ??
    (profile === "regalia" || profile === "dystopian");
  const buttonLetterSpacing =
    styleCustomization?.buttonLetterSpacing !== null &&
    styleCustomization?.buttonLetterSpacing !== undefined
      ? `${styleCustomization.buttonLetterSpacing * 0.01}em`
      : profile === "regalia" || profile === "dystopian"
        ? "0.03em"
        : "normal";

  const backdropOpacity =
    styleCustomization?.backdropOpacity !== null &&
    styleCustomization?.backdropOpacity !== undefined
      ? styleCustomization.backdropOpacity / 100
      : isDark
        ? 0.85
        : 0.75;

  const frameEffectIntensity = getEffectIntensity(
    styleCustomization?.frameEffectIntensity,
    undefined,
  );
  const textEffectIntensity = getEffectIntensity(
    styleCustomization?.textEffectIntensity,
    undefined,
  );
  const gradientOpacity = getGradientOpacity(styleCustomization);

  const customBevelBorders = enableBevelBorders
    ? buildBevelBorders(tokens.bevelBorders, styleCustomization, quaternary)
    : null;
  const hasProfileFrameFx =
    tokens.frameFx !== null && tokens.frameFx !== undefined;
  const hasCustomFrameEffectStyle =
    styleCustomization?.frameEffectStyle !== null &&
    styleCustomization?.frameEffectStyle !== undefined;
  const customFrameEffect =
    enableFrameEffects &&
    (hasProfileFrameFx ||
      hasCustomFrameEffectColor ||
      hasCustomFrameEffectStyle)
      ? buildFrameEffect(
          tokens.frameFx,
          styleCustomization,
          frameEffectIntensity,
        )
      : null;
  const customDividerColor = styleCustomization?.dividerColor ?? null;
  const customTextPrimaryColor = styleCustomization?.textPrimaryColor ?? null;
  const customHeadingColor = styleCustomization?.headingColor ?? null;
  const enableMetallicScrollbars = Boolean(
    styleCustomization?.metallicScrollbars,
  );
  const enableTableGridBorders = Boolean(styleCustomization?.tableGridBorders);
  const effectiveFrameStyle = styleCustomization?.frameEffectStyle ?? "glow";
  const isMetallicDark =
    isDark && enableFrameEffects && effectiveFrameStyle === "metallic";
  const metallicLine = mix(secondary, "#ffffff", 0.72);
  const metallicAccent = hasExplicitAccent
    ? resolvedAccent
    : mix(secondary, "#ffffff", 0.35);
  const metallicInputBg = alpha(mix(quaternary, "#000000", 0.48), 0.76);
  const customTextEffect = enableTextEffects
    ? buildTextEffect(styleCustomization, textEffectIntensity)
    : "none";

  return {
    MuiAlert: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          fontSize: "0.85rem",
          lineHeight: 1.4,
          padding: "6px 10px",
          borderRadius: Math.min(controlRadius, 8),
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: tokens.paperBg,
          backgroundImage: !enableGradients
            ? "none"
            : tokens.panelSurface?.includes("gradient")
              ? gradientOpacity < 1
                ? applyGradientOpacity(
                    tokens.panelSurface,
                    gradientOpacity,
                    isDark,
                  )
                : tokens.panelSurface
              : gradientOpacity < 1
                ? applyGradientOpacity(tokens.paperBg, gradientOpacity, isDark)
                : tokens.paperBg,
          backgroundBlendMode: gradientOpacity < 1 ? "overlay" : "normal",
          border: tokens.paperBorder,
          boxShadow: tokens.paperShadow,
          borderRadius: panelRadius,
          ...(customBevelBorders ?? {}),
          ...(customFrameEffect ?? {}),
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          background:
            profile === "dystopian"
              ? !enableGradients
                ? isDark
                  ? alpha(paper, 0.9)
                  : alpha(paper, 0.95)
                : tokens.panelSurface
              : tokens.paperBg,
          ...(profile === "dystopian" && enableGradients && gradientOpacity < 1
            ? {
                backgroundImage: applyGradientOpacity(
                  tokens.panelSurface,
                  gradientOpacity,
                  isDark,
                ),
                backgroundBlendMode: "overlay",
              }
            : {}),
          border: `1px solid ${alpha(quaternary, isDark ? 0.6 : 0.45)}`,
          borderRadius: panelRadius,
          ...(customBevelBorders ?? {}),
          ...(customFrameEffect ?? {}),
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: shouldApplyTextEffectColor
            ? (tokens.textColor ??
              (isDark ? alpha("#ffffff", 0.78) : alpha(quaternary, 0.9)))
            : isDark
              ? alpha("#ffffff", 0.78)
              : alpha(quaternary, 0.9),
          "&.Mui-focused": {
            color: isDark ? "#ffffff" : primary,
          },
          "&.Mui-disabled": {
            color: isDark ? alpha("#ffffff", 0.4) : alpha(quaternary, 0.45),
          },
          ".MuiFormControl-root:has(input[readonly]) &, .MuiFormControl-root:has(textarea[readonly]:not([aria-hidden])) &":
            {
              color: isDark ? alpha("#ffffff", 0.4) : alpha(quaternary, 0.45),
            },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          fontWeight: 700,
        },
        outlined: {
          borderColor: isMetallicDark
            ? alpha(metallicLine, 0.72)
            : isEffectProfile(profile)
              ? alpha(quaternary, isDark ? 0.95 : 0.7)
              : alpha(quaternary, isDark ? 0.9 : 0.6),
          color: isMetallicDark
            ? "#ffffff"
            : shouldApplyTextEffectColor
              ? tokens.profileButtonTextColor
              : "inherit",
          background: !enableGradients
            ? "transparent"
            : tokens.profileOutlinedBg,
          ...(enableGradients && gradientOpacity < 1
            ? {
                backgroundImage: applyGradientOpacity(
                  tokens.profileOutlinedBg,
                  gradientOpacity,
                  isDark,
                ),
                backgroundBlendMode: "screen",
              }
            : {}),
          borderRadius: tokens.buttonRadius ?? controlRadius,
          textTransform: buttonUppercase ? "uppercase" : "none",
          letterSpacing: buttonLetterSpacing,
          textShadow:
            enableTextEffects && customTextEffect !== "none"
              ? customTextEffect
              : "none",
          ...(isMetallicDark
            ? {
                "&.Mui-disabled": {
                  color: alpha("#ffffff", 0.45),
                  borderColor: alpha(metallicLine, 0.28),
                },
              }
            : {}),
          "&:hover": {
            borderColor: isDark ? alpha(secondary, 0.95) : quaternary,
            backgroundColor: isDark
              ? alpha(
                  primary,
                  isEffectProfile(profile)
                    ? 0.7
                    : profile === "flat"
                      ? 0.48
                      : 0.72,
                )
              : alpha(ternary, 0.95),
            color: isDark
              ? "#ffffff"
              : shouldApplyTextEffectColor
                ? tokens.profileButtonTextColor
                : "inherit",
          },
        },
        text: isDark
          ? {
              color: secondary,
              "&:hover": {
                backgroundColor: alpha(secondary, 0.12),
                color: secondary,
              },
            }
          : {},
        contained: {
          color: shouldApplyTextEffectColor
            ? tokens.profileButtonTextColor
            : isDark
              ? "#f4f8ff"
              : "#ffffff",
          border: `1px solid ${alpha(quaternary, isDark ? 0.95 : 0.65)}`,
          background:
            profile === "flat"
              ? primary
              : isEffectProfile(profile)
                ? !enableGradients
                  ? alpha(primary, 0.8)
                  : tokens.profileContainedBg
                : !enableGradients
                  ? alpha(primary, 0.8)
                  : `linear-gradient(${getGradientDirection(styleCustomization)}deg, ${secondary} 0%, ${primary} 55%, ${quaternary} 100%)`,
          ...(profile !== "flat" && enableGradients && gradientOpacity < 1
            ? {
                backgroundImage: isEffectProfile(profile)
                  ? applyGradientOpacity(
                      tokens.profileContainedBg,
                      gradientOpacity,
                      isDark,
                    )
                  : applyGradientOpacity(
                      `linear-gradient(${getGradientDirection(styleCustomization)}deg, ${secondary} 0%, ${primary} 55%, ${quaternary} 100%)`,
                      gradientOpacity,
                      isDark,
                    ),
                backgroundBlendMode: "screen",
              }
            : {}),
          boxShadow:
            profile === "dystopian" &&
            enableFrameEffects &&
            hasCustomFrameEffectColor
              ? "0 1px 3px rgba(0,0,0,0.35)"
              : `inset 0 1px 0 ${alpha("#ffffff", isDark ? 0.24 : 0.45)}`,
          borderRadius: tokens.buttonRadius ?? controlRadius,
          textTransform: buttonUppercase ? "uppercase" : "none",
          letterSpacing: buttonLetterSpacing,
          textShadow:
            enableTextEffects && customTextEffect !== "none"
              ? customTextEffect
              : "none",
          ...(customBevelBorders ?? {}),
          ...(customFrameEffect ?? {}),
          ...(isMetallicDark
            ? {
                "&.Mui-disabled": {
                  color: alpha("#ffffff", 0.5),
                  opacity: 0.72,
                },
              }
            : {}),
          "&:hover": {
            background:
              profile === "flat"
                ? alpha(primary, 0.9)
                : !enableGradients
                  ? alpha(primary, 0.85)
                  : `linear-gradient(180deg, ${alpha(secondary, 0.95)} 0%, ${alpha(primary, 0.92)} 55%, ${alpha(quaternary, 0.92)} 100%)`,
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: isMetallicDark
            ? metallicInputBg
            : isDark
              ? alpha(ternary, 0.65)
              : alpha(ternary, 0.7),
          borderRadius: controlRadius,
          color: isDark ? "#edf2f8" : "#243446",
          "&:hover": { color: isDark ? "#edf2f8" : "#243446" },
          "&.Mui-focused": { color: isDark ? "#edf2f8" : "#243446" },
          "&.Mui-disabled": {
            backgroundColor: isMetallicDark
              ? alpha(mix(quaternary, "#000000", 0.48), 0.55)
              : isDark
                ? alpha(ternary, 0.65)
                : alpha(ternary, 0.7),
            color: isDark ? "#edf2f8" : "#243446",
            WebkitTextFillColor: isDark ? "#edf2f8" : "#243446",
            opacity: 1,
            cursor: "default",
            "& fieldset": {
              borderColor: isMetallicDark
                ? alpha(metallicLine, 0.3)
                : alpha(quaternary, 0.6),
            },
          },
          "&.MuiInputBase-multiline": {
            borderRadius: multilineRadius,
          },
          "& fieldset": {
            borderColor: isMetallicDark
              ? alpha(metallicLine, 0.45)
              : alpha(quaternary, 0.6),
          },
          "&:hover fieldset": {
            borderColor: isMetallicDark
              ? alpha(metallicLine, 0.82)
              : alpha(secondary, isDark ? 0.92 : 0.85),
          },
          "&.Mui-focused fieldset": {
            borderColor: hasExplicitAccent
              ? resolvedAccent
              : isMetallicDark
                ? "#ffffff"
                : alpha(secondary, isDark ? 1 : 0.95),
          },
        },
        input: {
          color: isDark ? "#edf2f8" : "#243446",
          "&:hover": { color: isDark ? "#edf2f8" : "#243446" },
          "&.Mui-focused": { color: isDark ? "#edf2f8" : "#243446" },
          "&.Mui-disabled": {
            WebkitTextFillColor: isDark ? "#edf2f8" : "#243446",
            opacity: 1,
            cursor: "default",
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {},
      },
    },
    MuiInput: {
      styleOverrides: {
        root: {
          color: isDark ? "#edf2f8" : "#243446",
          "&:hover": { color: isDark ? "#edf2f8" : "#243446" },
          "&.Mui-focused": { color: isDark ? "#edf2f8" : "#243446" },
        },
        input: {
          color: isDark ? "#edf2f8" : "#243446",
          "&:hover": { color: isDark ? "#edf2f8" : "#243446" },
          "&.Mui-focused": { color: isDark ? "#edf2f8" : "#243446" },
        },
        underline: {
          "&:before": {
            borderBottomColor: alpha(quaternary, 0.6),
          },
          "&:hover:not(.Mui-disabled):before": {
            borderBottomColor: alpha(secondary, isDark ? 0.92 : 0.85),
          },
          "&.Mui-focused:after": {
            borderBottomColor: alpha(secondary, isDark ? 1 : 0.95),
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        select: {
          color: isDark ? "#edf2f8" : "#243446",
          "&.Mui-disabled": {
            WebkitTextFillColor: isDark ? "#edf2f8" : "#243446",
            opacity: 1,
            cursor: "default",
          },
        },
        icon: {
          "&.Mui-disabled": { opacity: 1 },
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          background: !enableGradients
            ? isDark
              ? alpha(paper, 0.96)
              : alpha(ternary, 0.95)
            : profile === "dystopian"
              ? tokens.panelSurface
              : isDark
                ? alpha(paper, 0.96)
                : alpha(ternary, 0.95),
          border: `1px solid ${alpha(quaternary, isDark ? 0.6 : 0.45)}`,
          boxShadow: tokens.menuShadow,
          borderRadius: panelRadius,
          ...(customBevelBorders ?? {}),
          ...(customFrameEffect ?? {}),
        },
      },
      defaultProps: {
        slotProps: {
          backdrop: {
            sx: {
              backgroundColor: "transparent",
            },
          },
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          borderRadius: controlRadius,
          color: shouldApplyTextEffectColor
            ? (tokens.textColor ?? undefined)
            : undefined,
          textShadow:
            enableTextEffects && customTextEffect !== "none"
              ? customTextEffect
              : "none",
          "&.Mui-selected": {
            backgroundColor: selectionBg(primary, isDark),
            "&:hover": {
              backgroundColor: selectionHoverBg(quaternary, primary, isDark),
            },
          },
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          textShadow:
            enableTextEffects && customTextEffect !== "none"
              ? customTextEffect
              : "none",
          "&.Mui-selected": {
            backgroundColor: selectionBg(primary, isDark),
            "&:hover": {
              backgroundColor: selectionHoverBg(quaternary, primary, isDark),
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        label: {
          textShadow:
            enableTextEffects && customTextEffect !== "none"
              ? customTextEffect
              : "none",
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          "&.Mui-selected": {
            backgroundColor: tableRowSelectionBg(primary, isDark),
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: (() => {
          const useGradient =
            styleCustomization?.appBarGradient ?? appBarGradientProp ?? false;
          const profileSurface =
            isEffectProfile(profile) && allowProfileSurfaceColorStyling;
          const background = profileSurface
            ? profile === "dystopian"
              ? (tokens.arcGradient ?? tokens.tabsBg)
              : `linear-gradient(180deg, ${alpha(secondary, isDark ? 0.82 : 0.9)} 0%, ${alpha(primary, 0.95)} 100%)`
            : useGradient
              ? `linear-gradient(180deg, ${secondary}, ${primary}, ${ternary})`
              : `linear-gradient(180deg, ${alpha(secondary, isDark ? 0.95 : 0.9)}, ${alpha(primary, isDark ? 1 : 0.95)})`;
          return {
            backgroundColor: primary,
            backgroundImage: background,
            borderBottom: `1px solid ${alpha(quaternary, isDark ? 0.8 : 0.5)}`,
            boxShadow: tokens.paperShadow,
            ...(shouldApplyTextEffectColor
              ? { color: defaultDialogTitleTextColor }
              : {}),
          };
        })(),
      },
    },
    MuiListSubheader: {
      styleOverrides: {
        root: {
          backgroundColor: isDark ? alpha(paper, 0.96) : alpha(ternary, 0.95),
          color: shouldApplyTextEffectColor
            ? (tokens.textColor ?? (isDark ? "#eef4fb" : quaternary))
            : isDark
              ? "#eef4fb"
              : quaternary,
          textTransform: "uppercase",
          letterSpacing: "0.03em",
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          height: "100%",
          borderRadius: 0,
          zIndex: 0,
          background: !enableGradients
            ? alpha(primary, 0.6)
            : `linear-gradient(${getGradientDirection(styleCustomization)}deg, ${alpha(secondary, isDark ? 0.5 : 0.35)} 0%, ${alpha(primary, isDark ? 0.55 : 0.35)} 100%)`,
          border: `1px solid ${alpha(quaternary, isDark ? 0.8 : 0.5)}`,
          boxSizing: "border-box",
        },
        root: {
          minHeight: 34,
          borderBottom: `1px solid ${alpha(quaternary, isDark ? 0.7 : 0.45)}`,
          background: !enableGradients
            ? isDark
              ? alpha(paper, 0.9)
              : alpha(paper, 0.95)
            : profile === "dystopian"
              ? (tokens.arcGradient ?? tokens.tabsBg)
              : tokens.tabsBg,
          borderRadius: profile === "flat" ? 0 : panelRadius,
          textShadow:
            enableTextEffects && customTextEffect !== "none"
              ? customTextEffect
              : "none",
          ...(customBevelBorders ?? {}),
          ...(customFrameEffect ?? {}),
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          minHeight: 34,
          paddingTop: 4,
          paddingBottom: 4,
          textTransform: "uppercase",
          letterSpacing: "0.04em",
          fontWeight: 700,
          color: shouldApplyTextEffectColor
            ? (tokens.textColor ??
              (isDark ? alpha(secondary, 0.9) : quaternary))
            : isDark
              ? alpha(secondary, 0.9)
              : quaternary,
          textShadow:
            enableTextEffects && customTextEffect !== "none"
              ? customTextEffect
              : "none",
          zIndex: 1,
          "&.Mui-selected": {
            color: hasExplicitAccent
              ? resolvedAccent
              : isDark
                ? secondary
                : primary,
          },
        },
      },
    },
    ...(hasExplicitAccent
      ? {
          MuiLink: {
            styleOverrides: {
              root: {
                color: resolvedAccent,
                textDecorationColor: alpha(resolvedAccent, 0.5),
                "&:hover": {
                  textDecorationColor: resolvedAccent,
                },
              },
            },
          },
        }
      : {}),
    MuiBottomNavigationAction: {
      styleOverrides: {
        root: {
          color: isDark ? alpha("#ffffff", 0.6) : alpha(quaternary, 0.8),
          "&.Mui-selected": {
            color: hasExplicitAccent
              ? resolvedAccent
              : isDark
                ? secondary
                : primary,
          },
        },
      },
    },
    MuiTypography: {
      styleOverrides: {
        root: {
          textShadow:
            enableTextEffects && customTextEffect !== "none"
              ? customTextEffect
              : "none",
        },
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        ":root": {
          colorScheme: isDark ? "dark" : "light",
          "--theme-primary": primary,
          "--theme-secondary": secondary,
          "--theme-ternary": ternary,
          "--theme-quaternary": quaternary,
          "--theme-accent": resolvedAccent,
          ...(fuCssVars ?? {}),
        },
        "::selection": {
          backgroundColor: isDark
            ? alpha(secondary, 0.52)
            : alpha(primary, 0.24),
          color: isDark ? "#ffffff" : "#111111",
        },
        "::-moz-selection": {
          backgroundColor: isDark
            ? alpha(secondary, 0.52)
            : alpha(primary, 0.24),
          color: isDark ? "#ffffff" : "#111111",
        },
        ...(enableMetallicScrollbars
          ? {
              "*": {
                scrollbarWidth: "thin",
                scrollbarColor: `${mix(secondary, "#ffffff", 0.55)} ${mix(quaternary, "#000000", 0.48)}`,
              },
              "::-webkit-scrollbar": {
                width: "10px",
                height: "10px",
              },
              "::-webkit-scrollbar-track": {
                background: mix(quaternary, "#000000", 0.48),
                borderLeft: `1px solid ${alpha("#000000", 0.75)}`,
              },
              "::-webkit-scrollbar-thumb": {
                background: `linear-gradient(90deg, ${mix(secondary, "#ffffff", 0.65)} 0%, ${mix(secondary, "#9a9fa8", 0.45)} 50%, ${mix(quaternary, "#000000", 0.35)} 100%)`,
                border: "1px solid rgba(0,0,0,0.85)",
                borderRadius: "2px",
              },
              "::-webkit-scrollbar-thumb:hover": {
                background: `linear-gradient(90deg, #ffffff 0%, ${mix(secondary, "#ffffff", 0.6)} 50%, ${secondary} 100%)`,
              },
            }
          : {}),
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          border: `1px solid ${alpha(quaternary, isDark ? 0.75 : 0.5)}`,
          borderRadius: panelRadius,
          background: !enableGradients
            ? isDark
              ? alpha(paper, 0.95)
              : alpha(paper, 0.98)
            : isDark
              ? profile === "dystopian" && allowProfileSurfaceColorStyling
                ? tokens.vignetteGradient
                : profile === "regalia" && allowProfileSurfaceColorStyling
                  ? `linear-gradient(${getGradientDirection(styleCustomization)}deg, ${alpha(secondary, 0.72)} 0%, ${alpha(primary, 0.95)} 45%, ${alpha(paper, 1)} 100%)`
                  : `linear-gradient(${getGradientDirection(styleCustomization)}deg, ${alpha(primary, 0.82)} 0%, ${alpha(paper, 1)} 100%)`
              : profile === "dystopian" && allowProfileSurfaceColorStyling
                ? tokens.vignetteGradient
                : profile === "regalia" && allowProfileSurfaceColorStyling
                  ? `linear-gradient(${getGradientDirection(styleCustomization)}deg, ${alpha("#ffffff", 1)} 0%, ${alpha(secondary, 0.5)} 100%)`
                  : `linear-gradient(${getGradientDirection(styleCustomization)}deg, ${alpha("#ffffff", 1)} 0%, ${alpha(ternary, 0.98)} 100%)`,
          ...(customBevelBorders ?? {}),
          ...(customFrameEffect ?? {}),
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          textTransform: "uppercase",
          letterSpacing: "0.04em",
          fontWeight: 700,
          borderTopLeftRadius: panelRadius,
          borderTopRightRadius: panelRadius,
          background: !enableGradients
            ? isDark
              ? alpha(paper, 0.95)
              : alpha(paper, 0.98)
            : isDark
              ? profile === "dystopian" && allowProfileSurfaceColorStyling
                ? tokens.arcGradient
                : profile === "regalia" && allowProfileSurfaceColorStyling
                  ? `linear-gradient(${getGradientDirection(styleCustomization)}deg, ${alpha(secondary, 0.82)} 0%, ${alpha(primary, 0.95)} 100%)`
                  : `linear-gradient(${getGradientDirection(styleCustomization)}deg, ${alpha(secondary, 0.75)} 0%, ${alpha(primary, 0.9)} 100%)`
              : profile === "dystopian" && allowProfileSurfaceColorStyling
                ? (tokens.arcGradient ?? tokens.tabsBg)
                : profile === "regalia" && allowProfileSurfaceColorStyling
                  ? `linear-gradient(${getGradientDirection(styleCustomization)}deg, ${alpha(secondary, 0.9)} 0%, ${alpha(primary, 0.95)} 100%)`
                  : `linear-gradient(${getGradientDirection(styleCustomization)}deg, ${alpha(secondary, 0.9)} 0%, ${alpha(primary, 0.92)} 100%)`,
          "&&": {
            color: shouldApplyTextEffectColor
              ? !isDark
                ? defaultDialogTitleTextColor
                : "#f4faff"
              : defaultDialogTitleTextColor,
          },
          borderBottom: `1px solid ${alpha(quaternary, isDark ? 0.8 : 0.5)}`,
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor:
            customDividerColor ??
            (isMetallicDark
              ? alpha(metallicLine, 0.65)
              : alpha(quaternary, isDark ? 0.62 : 0.45)),
        },
      },
    },
    ...(enableTableGridBorders
      ? {
          MuiTable: {
            styleOverrides: {
              root: {
                border: `1px solid ${customDividerColor ?? (isDark ? alpha(metallicLine, 0.75) : alpha(quaternary, 0.45))}`,
                borderCollapse: "collapse",
              },
            },
          },
        }
      : {}),
    MuiTableCell: {
      styleOverrides: {
        root: {
          color:
            customTextPrimaryColor ??
            (isMetallicDark ? "#ffffff" : isDark ? "#d1e2f4" : "#2f3f50"),
          borderBottom: `1px solid ${customDividerColor ?? (enableTableGridBorders ? (isDark ? alpha(metallicLine, 0.5) : alpha(quaternary, 0.35)) : alpha(quaternary, isDark ? 0.48 : 0.25))}`,
          ...(enableTableGridBorders
            ? {
                "&:not(:last-of-type)": {
                  borderRight: `1px solid ${customDividerColor ?? (isDark ? alpha(metallicLine, 0.42) : alpha(quaternary, 0.3))}`,
                },
              }
            : {}),
        },
        head: {
          color:
            customHeadingColor ??
            (isMetallicDark ? metallicAccent : isDark ? "#e3f0fc" : primary),
          ...(enableTableGridBorders
            ? {
                borderBottom: `1px solid ${customDividerColor ?? (isDark ? alpha(metallicLine, 0.8) : alpha(quaternary, 0.5))}`,
              }
            : {}),
        },
        body: {
          color:
            customTextPrimaryColor ??
            (isMetallicDark ? "#ffffff" : isDark ? "#d1e2f4" : "#2f3f50"),
        },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          color: isMetallicDark ? alpha(metallicLine, 0.78) : secondary,
          "&.Mui-checked": {
            color: isMetallicDark ? metallicAccent : secondary,
          },
          "&.Mui-disabled": {
            color: isMetallicDark
              ? alpha(metallicLine, 0.3)
              : alpha(quaternary, 0.2),
          },
          "&:hover": { backgroundColor: alpha(primary, 0.12) },
          ...(() => {
            const sc = successColorProp ?? null;
            return sc
              ? {
                  "&.MuiCheckbox-colorSuccess": {
                    color: alpha(sc, 0.7),
                    "&.Mui-checked": { color: sc },
                  },
                }
              : {};
          })(),
        },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        switchBase: {
          "&.Mui-checked": {
            color: isMetallicDark ? metallicAccent : secondary,
            "& .MuiSwitch-thumb": isMetallicDark
              ? { backgroundColor: metallicAccent }
              : {},
            "& + .MuiSwitch-track": {
              backgroundColor: isMetallicDark
                ? alpha(secondary, 0.58)
                : quaternary,
              borderColor: isMetallicDark
                ? alpha(metallicAccent, 0.8)
                : undefined,
            },
          },
        },
        thumb: {
          backgroundColor: isMetallicDark
            ? mix(secondary, "#ffffff", 0.78)
            : isDark
              ? primary
              : quaternary,
        },
        track: {
          backgroundColor: isMetallicDark
            ? metallicInputBg
            : isDark
              ? alpha(paper, 0.9)
              : alpha(secondary, 0.45),
          transition: "background-color 0.3s",
          border: `1px solid ${isMetallicDark ? alpha(metallicLine, 0.6) : alpha(quaternary, 0.72)}`,
        },
      },
    },
    MuiSlider: {
      styleOverrides: {
        root: {
          color: hasExplicitAccent ? resolvedAccent : secondary,
          "&.Mui-disabled": { color: alpha(quaternary, 0.2) },
        },
        thumb: {
          backgroundColor: hasExplicitAccent ? resolvedAccent : secondary,
          "&:hover, &.Mui-focusVisible": {
            backgroundColor: hasExplicitAccent
              ? mix(resolvedAccent, "#ffffff", 0.2)
              : quaternary,
          },
          "&.Mui-disabled": { backgroundColor: alpha(quaternary, 0.2) },
        },
        track: {
          backgroundColor: hasExplicitAccent ? resolvedAccent : secondary,
          "&.Mui-disabled": { backgroundColor: alpha(quaternary, 0.2) },
        },
        rail: { backgroundColor: quaternary },
        mark: { backgroundColor: quaternary },
        markActive: {
          backgroundColor: hasExplicitAccent ? resolvedAccent : secondary,
        },
      },
    },
    MuiRadio: {
      styleOverrides: {
        root: {
          color: isMetallicDark ? alpha(metallicLine, 0.78) : secondary,
          "&.Mui-checked": {
            color: isMetallicDark ? metallicAccent : secondary,
          },
          "&.Mui-disabled": {
            color: isMetallicDark
              ? alpha(metallicLine, 0.3)
              : alpha(quaternary, 0.2),
          },
          "&:hover": { backgroundColor: alpha(primary, 0.12) },
        },
      },
    },
    MuiFormLabel: {
      styleOverrides: {
        root: {
          color: isMetallicDark
            ? mix(secondary, "#ffffff", 0.62)
            : shouldApplyTextEffectColor
              ? (tokens.textColor ??
                (isDark ? alpha(secondary, 0.86) : quaternary))
              : isDark
                ? alpha(secondary, 0.86)
                : quaternary,
          "&.Mui-focused": {
            color: isDark ? "#ffffff" : primary,
          },
        },
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: {
          backgroundColor: `rgba(0, 0, 0, ${backdropOpacity})`,
        },
      },
    },
  } as Components<Theme>;
}
