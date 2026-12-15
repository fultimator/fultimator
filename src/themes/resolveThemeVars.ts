import {
  applyProfileStyleDefaults,
  resolveCustomizationColors,
  type ThemeCustomization,
} from "./themeCustomization";

export type ThemeMode = "light" | "dark";
export type ThemeStyleProfile =
  "default" | "dystopian" | "flat" | "regalia" | "noir";

export interface ResolveThemeVarsInput {
  mode: ThemeMode;
  profile: ThemeStyleProfile;
  palette: {
    primary: string;
    secondary: string;
    ternary: string;
    quaternary: string;
    accent: string;
    canvas: string;
    paper: string;
    textPrimary: string;
    textSecondary: string;
    divider?: string;
  };
  customization?: ThemeCustomization | null;
}

export interface ResolvedThemeVars {
  panelRadius: number;
  controlRadius: number;
  cssVars: Record<string, string>;
}

const DEFAULT_PANEL_RADIUS: Record<ThemeStyleProfile, number> = {
  default: 6,
  flat: 0,
  dystopian: 4,
  regalia: 8,
  noir: 0,
};

const DEFAULT_CONTROL_RADIUS: Record<ThemeStyleProfile, number> = {
  default: 6,
  flat: 0,
  dystopian: 4,
  regalia: 6,
  noir: 0,
};

export function resolveThemeVars({
  mode,
  profile,
  palette,
  customization,
}: ResolveThemeVarsInput): ResolvedThemeVars {
  const isDark = mode === "dark";
  const merged = applyProfileStyleDefaults(profile, customization, mode);
  const eff =
    resolveCustomizationColors(merged, {
      primary: palette.primary,
      secondary: palette.secondary,
      ternary: palette.ternary,
      quaternary: palette.quaternary,
      accent: palette.accent,
    }) ?? merged;

  const panelRadius = eff.panelRadius ?? DEFAULT_PANEL_RADIUS[profile] ?? 4;
  const controlRadius =
    eff.controlRadius ?? DEFAULT_CONTROL_RADIUS[profile] ?? 4;

  const gradDir = eff.gradientDirection ?? 135;
  const gradientsOn = eff.gradientsEnabled !== false;
  const surfaceStart =
    eff.surfaceColor ?? (isDark ? palette.primary : palette.paper);
  const surfaceEnd =
    eff.surfaceDepth ?? (isDark ? palette.quaternary : palette.ternary);

  const borderWidth = `${eff.bevelBorderWidth ?? 2}px`;
  const borderStyle = eff.bevelBorderStyle ?? "bevel";
  const borderHighlight =
    eff.bevelBorderColor ??
    (isDark
      ? `color-mix(in srgb, ${palette.secondary} 16%, #ffffff)`
      : `color-mix(in srgb, ${palette.secondary} 25%, #ffffff)`);
  const borderShadow =
    eff.bevelBorderShadowColor ??
    (isDark
      ? `color-mix(in srgb, ${palette.secondary} 44%, #ffffff)`
      : `color-mix(in srgb, ${palette.quaternary} 75%, #ffffff)`);

  const bevelEnabled = eff.bevelBordersEnabled === true;
  const frameEnabled = eff.frameEffectsEnabled === true;
  const frameStyle = eff.frameEffectStyle ?? "glow";
  const frameIntensity = Math.max(
    0,
    Math.min(1, (eff.frameEffectIntensity ?? 100) / 100),
  );

  const defaultBorder = `1px solid color-mix(in srgb, ${palette.quaternary} ${isDark ? "60%" : "45%"}, transparent)`;
  const panelBorderTop = bevelEnabled
    ? borderStyle === "bevel"
      ? `${borderWidth} solid ${borderHighlight}`
      : `${borderWidth} ${borderStyle} ${borderHighlight}`
    : defaultBorder;
  const panelBorderLeft = panelBorderTop;
  const panelBorderBottom = bevelEnabled
    ? borderStyle === "bevel"
      ? `${borderWidth} solid ${borderShadow}`
      : `${borderWidth} ${borderStyle} ${borderHighlight}`
    : defaultBorder;
  const panelBorderRight = panelBorderBottom;

  const panelBg = gradientsOn
    ? `linear-gradient(${gradDir}deg, ${surfaceStart} 0%, ${surfaceEnd} 100%)`
    : surfaceStart;

  const panelHeaderBg = gradientsOn
    ? `linear-gradient(90deg, ${surfaceStart} 0%, ${surfaceEnd} 100%)`
    : surfaceStart;

  let panelShadow = "none";
  if (frameEnabled && frameStyle === "metallic") {
    panelShadow = [
      `0 0 0 1px rgba(0, 0, 0, ${(0.95 * frameIntensity).toFixed(2)})`,
      `inset 0 1px 0 rgba(255, 255, 255, ${(0.88 * frameIntensity).toFixed(2)})`,
      `inset 1px 0 0 rgba(255, 255, 255, ${(0.78 * frameIntensity).toFixed(2)})`,
      `inset 0 -1px 0 rgba(0, 0, 0, ${(0.9 * frameIntensity).toFixed(2)})`,
      `inset -1px 0 0 rgba(0, 0, 0, ${(0.85 * frameIntensity).toFixed(2)})`,
      `0 4px 14px rgba(0, 0, 0, ${(0.78 * frameIntensity).toFixed(2)})`,
    ].join(", ");
  } else if (frameEnabled && eff.frameEffectColor) {
    panelShadow = `0 0 0 1px color-mix(in srgb, ${eff.frameEffectColor} ${Math.round(70 * frameIntensity)}%, transparent), 0 0 6px color-mix(in srgb, ${eff.frameEffectColor} ${Math.round(35 * frameIntensity)}%, transparent), 0 4px 12px rgba(0, 0, 0, ${(0.65 * frameIntensity).toFixed(2)})`;
  } else if (profile !== "flat") {
    panelShadow = isDark
      ? `inset 0 1px 0 color-mix(in srgb, ${palette.secondary} 18%, transparent), 0 2px 10px rgba(7, 16, 28, 0.5)`
      : `inset 0 1px 0 rgba(255, 255, 255, 0.75), 0 1px 4px color-mix(in srgb, ${palette.primary} 14%, transparent)`;
  }

  let textShadow = "none";
  if (eff.textEffectsEnabled && eff.textEffectColor) {
    const tIntensity = Math.max(
      0,
      Math.min(1, (eff.textEffectIntensity ?? 100) / 100),
    );
    if (tIntensity > 0) {
      if (eff.textEffectType === "glow") {
        textShadow = `0 0 ${Math.round(4 * tIntensity)}px ${eff.textEffectColor}`;
      } else if (eff.textEffectType === "outline") {
        textShadow = `0 0 ${Math.round(2 * tIntensity)}px ${eff.textEffectColor}`;
      } else {
        const px = Math.round(1 * tIntensity);
        textShadow = `${px}px ${px}px 0 ${eff.textEffectColor}`;
      }
    }
  }

  const divider =
    eff.dividerColor ??
    palette.divider ??
    `color-mix(in srgb, ${palette.quaternary} ${isDark ? "62%" : "45%"}, transparent)`;

  const backdropOpacity =
    eff.backdropOpacity !== null && eff.backdropOpacity !== undefined
      ? (eff.backdropOpacity / 100).toFixed(2)
      : isDark
        ? "0.85"
        : "0.75";

  return {
    panelRadius,
    controlRadius,
    cssVars: {
      "--fu-primary": palette.primary,
      "--fu-secondary": palette.secondary,
      "--fu-ternary": palette.ternary,
      "--fu-quaternary": palette.quaternary,
      "--fu-accent": palette.accent,
      "--fu-canvas": palette.canvas,
      "--fu-paper": palette.paper,
      "--fu-surface-start": surfaceStart,
      "--fu-surface-end": surfaceEnd,
      "--fu-text-primary": eff.textPrimaryColor ?? palette.textPrimary,
      "--fu-text-secondary": palette.textSecondary,
      "--fu-heading-color": eff.headingColor ?? palette.textPrimary,
      "--fu-divider": divider,
      "--fu-panel-radius": `${panelRadius}px`,
      "--fu-control-radius": `${controlRadius}px`,
      "--fu-panel-bg": panelBg,
      "--fu-panel-header-bg": panelHeaderBg,
      "--fu-panel-border-top": panelBorderTop,
      "--fu-panel-border-right": panelBorderRight,
      "--fu-panel-border-bottom": panelBorderBottom,
      "--fu-panel-border-left": panelBorderLeft,
      "--fu-panel-shadow": panelShadow,
      "--fu-text-shadow": textShadow,
      "--fu-backdrop-opacity": backdropOpacity,
    },
  };
}
