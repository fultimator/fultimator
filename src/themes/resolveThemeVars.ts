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
    hasExplicitAccent?: boolean;
    canvas: string;
    paper: string;
    textPrimary: string;
    textSecondary: string;
    divider?: string;
    error?: string;
    success?: string;
    red?: string;
    cyan?: string;
    black?: string;
    white?: string;
    purple?: string;
  };
  customization?: ThemeCustomization | null;
}

export interface ResolvedThemeVars {
  panelRadius: number;
  controlRadius: number;
  metallicScrollbars: boolean;
  colorScheme: ThemeMode;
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

function isNearBlack(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const n = parseInt(clean, 16);
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const lum =
    0.2126 * toLinear((n >> 16) & 255) +
    0.7152 * toLinear((n >> 8) & 255) +
    0.0722 * toLinear(n & 255);
  return lum < 0.02;
}

function mixAlpha(color: string, percent: number): string {
  return `color-mix(in srgb, ${color} ${percent}%, transparent)`;
}

function withOpacityOverlay(
  background: string,
  opacity: number,
  isDark: boolean,
): string {
  if (opacity >= 1) return background;
  const rgb = isDark ? "0, 0, 0" : "255, 255, 255";
  const overlayAlpha = (1 - opacity).toFixed(2);
  return `linear-gradient(rgba(${rgb}, ${overlayAlpha}), rgba(${rgb}, ${overlayAlpha})), ${background}`;
}

export function resolveThemeVars({
  mode,
  profile,
  palette,
  customization,
}: ResolveThemeVarsInput): ResolvedThemeVars {
  const isDark = mode === "dark";
  const isEffectProfile = profile === "dystopian" || profile === "regalia";
  const hasExplicitAccent = Boolean(
    palette.hasExplicitAccent && palette.accent !== palette.secondary,
  );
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
  const tooltipRadius = Math.min(controlRadius, 8);
  const btnRadius = profile === "dystopian" ? 4 : controlRadius;

  const gradDir =
    eff.gradientDirection ?? (profile === "dystopian" ? 135 : 180);
  const gradOpacity =
    Math.max(0, Math.min(100, eff.gradientOpacity ?? 100)) / 100;
  const gradientsOn = eff.gradientsEnabled !== false;
  const vignetteAlpha =
    Math.max(0, Math.min(100, eff.vignetteStrength ?? 0)) / 100;

  const hasCustomSurface = Boolean(eff.surfaceColor || eff.surfaceDepth);
  const paperBg = eff.surfaceColor ?? mixAlpha(palette.paper, isDark ? 90 : 95);

  let surfaceStart: string;
  let surfaceEnd: string;
  if (hasCustomSurface) {
    surfaceStart = eff.surfaceColor ?? palette.paper;
    surfaceEnd =
      eff.surfaceDepth ?? (isDark ? palette.quaternary : palette.ternary);
  } else if (profile === "dystopian") {
    surfaceStart = isDark
      ? `color-mix(in srgb, ${palette.primary} 82%, ${palette.secondary})`
      : `color-mix(in srgb, ${palette.paper} 60%, #ffffff)`;
    surfaceEnd = isDark
      ? `color-mix(in srgb, ${palette.quaternary} 45%, #000000)`
      : `color-mix(in srgb, ${palette.ternary} 65%, #e4e8ee)`;
  } else if (profile === "regalia") {
    surfaceStart = isDark
      ? `color-mix(in srgb, ${palette.primary} 84%, ${palette.secondary})`
      : `color-mix(in srgb, ${palette.paper} 88%, ${palette.secondary})`;
    surfaceEnd = isDark ? palette.paper : palette.ternary;
  } else if (profile === "noir") {
    surfaceStart = isDark ? "#111111" : "#ffffff";
    surfaceEnd = isDark ? "#0b0b0b" : palette.ternary;
  } else {
    surfaceStart = isDark ? palette.ternary : palette.paper;
    surfaceEnd = isDark ? palette.paper : palette.ternary;
  }

  let baseGradient = `linear-gradient(${gradDir}deg, ${surfaceStart} 0%, ${surfaceEnd} 100%)`;
  if (vignetteAlpha > 0) {
    const v = (isDark ? vignetteAlpha : vignetteAlpha * 0.22).toFixed(2);
    baseGradient = `linear-gradient(rgba(0,0,0,${v}) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 80%, rgba(0,0,0,${v}) 100%), ${baseGradient}`;
  }

  const usePanelGradient =
    gradientsOn &&
    (hasCustomSurface || profile === "dystopian" || profile === "regalia");
  const panelBgImage = !usePanelGradient
    ? "none"
    : withOpacityOverlay(baseGradient, gradOpacity, isDark);
  const panelBlendMode =
    usePanelGradient && gradOpacity < 1 ? "overlay" : "normal";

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
  const hasExplicitBevel =
    bevelEnabled &&
    Boolean(
      eff.bevelBorderStyle ||
      eff.bevelBorderColor ||
      eff.bevelBorderShadowColor ||
      eff.bevelBorderWidth ||
      profile === "dystopian",
    );

  const defaultBorder = `1px solid ${mixAlpha(palette.quaternary, isDark ? 60 : 45)}`;
  const panelBorderTop = hasExplicitBevel
    ? borderStyle === "bevel"
      ? `${borderWidth} solid ${borderHighlight}`
      : `${borderWidth} ${borderStyle} ${borderHighlight}`
    : defaultBorder;
  const panelBorderLeft = panelBorderTop;
  const panelBorderBottom = hasExplicitBevel
    ? borderStyle === "bevel"
      ? `${borderWidth} solid ${borderShadow}`
      : `${borderWidth} ${borderStyle} ${borderHighlight}`
    : defaultBorder;
  const panelBorderRight = panelBorderBottom;

  const frameEnabled = eff.frameEffectsEnabled === true;
  const frameStyle = eff.frameEffectStyle ?? "glow";
  const frameIntensity = Math.max(
    0,
    Math.min(1, (eff.frameEffectIntensity ?? 100) / 100),
  );
  const isMetallicDark = isDark && frameEnabled && frameStyle === "metallic";
  const metallicLine = `color-mix(in srgb, ${palette.secondary} 28%, #ffffff)`;
  const metallicAccent = hasExplicitAccent
    ? palette.accent
    : `color-mix(in srgb, ${palette.secondary} 65%, #ffffff)`;
  const metallicInputBg = `color-mix(in srgb, color-mix(in srgb, ${palette.quaternary} 52%, #000000) 76%, transparent)`;

  let panelShadow = "none";
  if (frameEnabled && frameStyle === "metallic") {
    const base = eff.frameEffectColor ?? "#e4e8ef";
    panelShadow = [
      `0 0 0 1px rgba(0, 0, 0, ${(0.95 * frameIntensity).toFixed(2)})`,
      `inset 0 1px 0 color-mix(in srgb, ${base} 55%, #ffffff)`,
      `inset 1px 0 0 color-mix(in srgb, ${base} 55%, #ffffff)`,
      `inset 0 -1px 0 rgba(0, 0, 0, ${(0.92 * frameIntensity).toFixed(2)})`,
      `inset -1px 0 0 rgba(0, 0, 0, ${(0.88 * frameIntensity).toFixed(2)})`,
      `inset 0 0 0 2px color-mix(in srgb, ${base} ${Math.round(45 * frameIntensity)}%, transparent)`,
      `0 4px 12px rgba(0, 0, 0, ${(0.75 * frameIntensity).toFixed(2)})`,
    ].join(", ");
  } else if (frameEnabled && eff.frameEffectColor) {
    panelShadow = `0 0 0 1px ${mixAlpha(eff.frameEffectColor, Math.round(70 * frameIntensity))}, 0 0 6px ${mixAlpha(eff.frameEffectColor, Math.round(35 * frameIntensity))}, 0 4px 12px rgba(0, 0, 0, ${(0.65 * frameIntensity).toFixed(2)})`;
  } else if (profile !== "flat") {
    panelShadow = isDark
      ? `inset 0 1px 0 ${mixAlpha(palette.secondary, 18)}, 0 2px 10px rgba(7, 16, 28, 0.5)`
      : `inset 0 1px 0 rgba(255, 255, 255, 0.75), 0 1px 4px ${mixAlpha(palette.primary, 14)}`;
  }

  const menuBg =
    usePanelGradient && profile === "dystopian"
      ? baseGradient
      : isDark
        ? mixAlpha(palette.paper, 96)
        : mixAlpha(palette.ternary, 95);
  const menuShadow =
    profile === "flat"
      ? "none"
      : isDark
        ? "0 8px 20px rgba(0, 0, 0, 0.82)"
        : `0 4px 16px ${mixAlpha(palette.primary, 20)}`;

  const dialogBg = !gradientsOn
    ? mixAlpha(palette.paper, isDark ? 95 : 98)
    : usePanelGradient
      ? baseGradient
      : isDark
        ? `linear-gradient(${gradDir}deg, ${mixAlpha(palette.primary, 82)} 0%, ${palette.paper} 100%)`
        : `linear-gradient(${gradDir}deg, #ffffff 0%, ${mixAlpha(palette.ternary, 98)} 100%)`;

  const dialogTitleBg = !gradientsOn
    ? isDark
      ? mixAlpha(palette.paper, 95)
      : palette.primary
    : isDark
      ? `linear-gradient(${gradDir}deg, ${mixAlpha(palette.secondary, 78)} 0%, ${mixAlpha(palette.primary, 92)} 100%)`
      : `linear-gradient(${gradDir}deg, ${mixAlpha(palette.secondary, 90)} 0%, ${mixAlpha(palette.primary, 94)} 100%)`;

  const dialogTitleColor = isDark || profile !== "noir" ? "#f4faff" : "#0f1e3d";

  const tabsBg = !gradientsOn
    ? paperBg
    : isDark
      ? `linear-gradient(180deg, color-mix(in srgb, ${palette.primary} 38%, ${palette.paper}) 0%, ${palette.paper} 100%)`
      : `linear-gradient(180deg, rgba(255, 255, 255, 0.92) 0%, ${palette.ternary} 100%)`;

  const isMetallicWindow = isMetallicDark && bevelEnabled;
  const sectionBg = isMetallicWindow
    ? gradientsOn
      ? `linear-gradient(${gradDir}deg, ${eff.surfaceColor ?? palette.primary} 0%, ${eff.surfaceDepth ?? palette.quaternary} 100%)`
      : (eff.surfaceColor ?? palette.primary)
    : palette.paper;
  const sectionHeaderBg = isMetallicWindow
    ? gradientsOn
      ? `linear-gradient(90deg, ${eff.surfaceColor ?? palette.primary} 0%, ${eff.surfaceDepth ?? palette.quaternary} 100%)`
      : (eff.surfaceColor ?? palette.primary)
    : palette.primary;
  const divider =
    eff.dividerColor ??
    palette.divider ??
    (isMetallicDark
      ? mixAlpha(metallicLine, 65)
      : mixAlpha(palette.quaternary, isDark ? 62 : 45));
  const sectionHeaderBorderBottom = isMetallicWindow
    ? `1px solid ${eff.dividerColor ?? "rgba(232, 237, 242, 0.72)"}`
    : "none";
  const sectionBorderTop = isMetallicWindow
    ? panelBorderTop
    : `2px solid ${palette.secondary}`;
  const sectionBorderRight = isMetallicWindow
    ? panelBorderRight
    : `2px solid ${palette.secondary}`;
  const sectionBorderBottom = isMetallicWindow
    ? panelBorderBottom
    : `2px solid ${palette.secondary}`;
  const sectionBorderLeft = isMetallicWindow
    ? panelBorderLeft
    : `2px solid ${palette.secondary}`;
  const sectionShadow = isMetallicWindow
    ? panelShadow
    : "0px 3px 3px -2px rgba(0,0,0,0.2), 0px 3px 4px 0px rgba(0,0,0,0.14), 0px 1px 8px 0px rgba(0,0,0,0.12)";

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

  const buttonUppercase = eff.buttonUppercase ?? isEffectProfile;
  const buttonLetterSpacing =
    eff.buttonLetterSpacing !== null && eff.buttonLetterSpacing !== undefined
      ? `${eff.buttonLetterSpacing * 0.01}em`
      : isEffectProfile
        ? "0.03em"
        : "normal";

  const btnOutlinedBg = !gradientsOn
    ? "transparent"
    : isDark
      ? `linear-gradient(180deg, ${mixAlpha(palette.primary, 70)} 0%, ${mixAlpha(palette.quaternary, 85)} 100%)`
      : `linear-gradient(180deg, rgba(255, 255, 255, 0.92) 0%, ${mixAlpha(palette.ternary, 88)} 100%)`;

  const btnContainedBg =
    profile === "flat"
      ? palette.primary
      : !gradientsOn
        ? mixAlpha(palette.primary, 80)
        : `linear-gradient(${gradDir}deg, ${palette.secondary} 0%, ${palette.primary} 55%, ${palette.quaternary} 100%)`;

  const btnContainedHoverBg =
    profile === "flat"
      ? mixAlpha(palette.primary, 90)
      : !gradientsOn
        ? mixAlpha(palette.primary, 85)
        : `linear-gradient(180deg, ${mixAlpha(palette.secondary, 95)} 0%, ${mixAlpha(palette.primary, 92)} 55%, ${mixAlpha(palette.quaternary, 92)} 100%)`;

  const btnContainedBorder = `1px solid ${mixAlpha(palette.quaternary, isDark ? 95 : 65)}`;
  const btnContainedShadow =
    frameEnabled && (frameStyle === "metallic" || eff.frameEffectColor)
      ? panelShadow
      : `inset 0 1px 0 rgba(255, 255, 255, ${isDark ? 0.24 : 0.45})`;

  const nearBlackDark = isDark && isNearBlack(palette.primary);
  const selectionBg = nearBlackDark
    ? "rgba(255, 255, 255, 0.14)"
    : mixAlpha(palette.primary, isDark ? 80 : 20);
  const selectionHoverBg = nearBlackDark
    ? "rgba(255, 255, 255, 0.22)"
    : mixAlpha(palette.quaternary, isDark ? 90 : 24);
  const tableRowSelectedBg = nearBlackDark
    ? "rgba(255, 255, 255, 0.12)"
    : mixAlpha(palette.primary, isDark ? 16 : 10);

  const appBarBg = eff.appBarGradient
    ? `linear-gradient(180deg, ${palette.secondary}, ${palette.primary}, ${palette.ternary})`
    : `linear-gradient(180deg, ${mixAlpha(palette.secondary, isDark ? 92 : 90)}, ${mixAlpha(palette.primary, isDark ? 100 : 95)})`;

  const enableTableGridBorders = Boolean(eff.tableGridBorders);
  const tableGridLine =
    eff.dividerColor ??
    (isDark ? mixAlpha(metallicLine, 50) : mixAlpha(palette.quaternary, 35));
  const tableBorder = enableTableGridBorders
    ? `1px solid ${eff.dividerColor ?? (isDark ? mixAlpha(metallicLine, 75) : mixAlpha(palette.quaternary, 45))}`
    : "none";
  const tableCellBorderBottom = `1px solid ${
    eff.dividerColor ??
    (enableTableGridBorders
      ? tableGridLine
      : mixAlpha(palette.quaternary, isDark ? 48 : 25))
  }`;
  const tableCellBorderRight = enableTableGridBorders
    ? `1px solid ${eff.dividerColor ?? (isDark ? mixAlpha(metallicLine, 42) : mixAlpha(palette.quaternary, 30))}`
    : "none";
  const tableHeadBorderBottom = enableTableGridBorders
    ? `1px solid ${eff.dividerColor ?? (isDark ? mixAlpha(metallicLine, 80) : mixAlpha(palette.quaternary, 50))}`
    : tableCellBorderBottom;

  const inputColor = isDark ? "#edf2f8" : "#243446";
  const controlColor = isMetallicDark
    ? mixAlpha(metallicLine, 78)
    : palette.secondary;
  const controlChecked = isMetallicDark ? metallicAccent : palette.secondary;
  const controlDisabled = isMetallicDark
    ? mixAlpha(metallicLine, 30)
    : mixAlpha(palette.quaternary, 20);
  const sliderColor = hasExplicitAccent ? palette.accent : palette.secondary;
  const tabSelectedColor = hasExplicitAccent
    ? palette.accent
    : isDark
      ? palette.secondary
      : palette.primary;

  const backdropOpacity =
    eff.backdropOpacity !== null && eff.backdropOpacity !== undefined
      ? (eff.backdropOpacity / 100).toFixed(2)
      : isDark
        ? "0.85"
        : "0.75";

  const metallicScrollbars = Boolean(eff.metallicScrollbars);
  const resolvedTextPrimary =
    eff.textPrimaryColor ??
    (isDark && profile === "dystopian" ? "#ffffff" : palette.textPrimary);
  const resolvedTextSecondary =
    eff.textSecondaryColor ??
    (isDark && profile === "dystopian"
      ? "rgba(255, 255, 255, 0.82)"
      : palette.textSecondary);

  return {
    panelRadius,
    controlRadius,
    metallicScrollbars,
    colorScheme: mode,
    cssVars: {
      "--theme-primary": palette.primary,
      "--theme-secondary": palette.secondary,
      "--theme-ternary": palette.ternary,
      "--theme-quaternary": palette.quaternary,
      "--theme-accent": palette.accent,
      "--fu-primary": palette.primary,
      "--fu-secondary": palette.secondary,
      "--fu-ternary": palette.ternary,
      "--fu-quaternary": palette.quaternary,
      "--fu-accent": palette.accent,
      "--fu-canvas": palette.canvas,
      "--fu-paper": palette.paper,
      "--fu-error": palette.error ?? "#d1232a",
      "--fu-success": palette.success ?? (isDark ? "#66bb6a" : "#2e7d32"),
      "--fu-red": palette.red ?? "#d1232a",
      "--fu-cyan": palette.cyan ?? "#00aeef",
      "--fu-black": palette.black ?? "#000000",
      "--fu-white": palette.white ?? "#ffffff",
      "--fu-purple": palette.purple ?? "#794a75",
      "--fu-surface-start": surfaceStart,
      "--fu-surface-end": surfaceEnd,
      "--fu-text-primary": resolvedTextPrimary,
      "--fu-text-secondary": resolvedTextSecondary,
      "--fu-heading-color": eff.headingColor ?? "",
      "--fu-divider": divider,
      "--fu-panel-radius": `${panelRadius}px`,
      "--fu-control-radius": `${controlRadius}px`,
      "--fu-tooltip-radius": `${tooltipRadius}px`,
      "--fu-btn-radius": `${btnRadius}px`,
      "--fu-panel-bg": paperBg,
      "--fu-panel-bg-image": panelBgImage,
      "--fu-panel-blend-mode": panelBlendMode,
      "--fu-panel-border-top": panelBorderTop,
      "--fu-panel-border-right": panelBorderRight,
      "--fu-panel-border-bottom": panelBorderBottom,
      "--fu-panel-border-left": panelBorderLeft,
      "--fu-panel-shadow": panelShadow,
      "--fu-menu-bg": menuBg,
      "--fu-menu-shadow": menuShadow,
      "--fu-dialog-bg": dialogBg,
      "--fu-dialog-title-bg": dialogTitleBg,
      "--fu-dialog-title-color": dialogTitleColor,
      "--fu-tabs-bg": tabsBg,
      "--fu-tab-indicator-bg": nearBlackDark
        ? "rgba(255, 255, 255, 0.16)"
        : !gradientsOn
          ? palette.primary
          : `linear-gradient(${gradDir}deg, color-mix(in srgb, ${palette.primary} 78%, ${palette.secondary}) 0%, ${palette.primary} 100%)`,
      "--fu-tab-indicator-shadow": gradientsOn
        ? "inset 0 1px 0 rgba(255, 255, 255, 0.22)"
        : "none",
      "--fu-tab-color": isDark
        ? mixAlpha(palette.secondary, 90)
        : palette.quaternary,
      "--fu-tab-selected-color": tabSelectedColor,
      "--fu-tab-selected-text": isDark ? "#f4f8ff" : "#ffffff",
      "--fu-link-color": hasExplicitAccent
        ? palette.accent
        : isDark
          ? palette.secondary
          : palette.primary,
      "--fu-link-underline": mixAlpha(
        hasExplicitAccent
          ? palette.accent
          : isDark
            ? palette.secondary
            : palette.primary,
        50,
      ),
      "--fu-nav-color": isDark
        ? "rgba(255, 255, 255, 0.6)"
        : mixAlpha(palette.quaternary, 80),
      "--fu-section-bg": sectionBg,
      "--fu-section-header-bg": sectionHeaderBg,
      "--fu-section-header-border-bottom": sectionHeaderBorderBottom,
      "--fu-section-border-top": sectionBorderTop,
      "--fu-section-border-right": sectionBorderRight,
      "--fu-section-border-bottom": sectionBorderBottom,
      "--fu-section-border-left": sectionBorderLeft,
      "--fu-section-shadow": sectionShadow,
      "--fu-plain-bg": isDark ? "#1e1e1e" : "#ffffff",
      "--fu-plain-border": isDark ? "1px solid #333333" : "1px solid #d0d0d0",
      "--fu-plain-color": isDark ? "#ffffff" : "#111111",
      "--fu-text-shadow": textShadow,
      "--fu-backdrop-opacity": backdropOpacity,
      "--fu-btn-transform": buttonUppercase ? "uppercase" : "none",
      "--fu-btn-spacing": buttonLetterSpacing,
      "--fu-btn-outlined-border": isMetallicDark
        ? mixAlpha(metallicLine, 72)
        : mixAlpha(palette.quaternary, isDark ? 92 : 65),
      "--fu-btn-outlined-color": isMetallicDark ? "#ffffff" : "inherit",
      "--fu-btn-outlined-bg": btnOutlinedBg,
      "--fu-btn-outlined-disabled-color": isMetallicDark
        ? "rgba(255, 255, 255, 0.45)"
        : "inherit",
      "--fu-btn-outlined-disabled-border": isMetallicDark
        ? mixAlpha(metallicLine, 28)
        : mixAlpha(palette.quaternary, 30),
      "--fu-btn-outlined-hover-border": isDark
        ? mixAlpha(palette.secondary, 95)
        : palette.quaternary,
      "--fu-btn-outlined-hover-bg": isDark
        ? mixAlpha(palette.primary, profile === "flat" ? 48 : 70)
        : mixAlpha(palette.ternary, 95),
      "--fu-btn-outlined-hover-color": isDark ? "#ffffff" : "inherit",
      "--fu-btn-text-color": isDark ? palette.secondary : palette.primary,
      "--fu-btn-text-hover-bg": mixAlpha(
        isDark ? palette.secondary : palette.primary,
        12,
      ),
      "--fu-btn-contained-color": isDark ? "#f4f8ff" : "#ffffff",
      "--fu-btn-contained-border-top": hasExplicitBevel
        ? panelBorderTop
        : btnContainedBorder,
      "--fu-btn-contained-border-right": hasExplicitBevel
        ? panelBorderRight
        : btnContainedBorder,
      "--fu-btn-contained-border-bottom": hasExplicitBevel
        ? panelBorderBottom
        : btnContainedBorder,
      "--fu-btn-contained-border-left": hasExplicitBevel
        ? panelBorderLeft
        : btnContainedBorder,
      "--fu-btn-contained-bg": btnContainedBg,
      "--fu-btn-contained-shadow": btnContainedShadow,
      "--fu-btn-contained-disabled-color": isMetallicDark
        ? "rgba(255, 255, 255, 0.5)"
        : "inherit",
      "--fu-btn-contained-disabled-opacity": isMetallicDark ? "0.72" : "0.5",
      "--fu-btn-contained-hover-bg": btnContainedHoverBg,
      "--fu-input-bg": isMetallicDark
        ? metallicInputBg
        : mixAlpha(palette.ternary, isDark ? 65 : 70),
      "--fu-input-disabled-bg": isMetallicDark
        ? `color-mix(in srgb, color-mix(in srgb, ${palette.quaternary} 52%, #000000) 55%, transparent)`
        : mixAlpha(palette.ternary, isDark ? 65 : 70),
      "--fu-input-color": inputColor,
      "--fu-input-border": isMetallicDark
        ? mixAlpha(metallicLine, 45)
        : mixAlpha(palette.quaternary, 60),
      "--fu-input-disabled-border": isMetallicDark
        ? mixAlpha(metallicLine, 30)
        : mixAlpha(palette.quaternary, 60),
      "--fu-input-hover-border": isMetallicDark
        ? mixAlpha(metallicLine, 82)
        : mixAlpha(palette.secondary, isDark ? 92 : 85),
      "--fu-input-focus-border": hasExplicitAccent
        ? palette.accent
        : isMetallicDark
          ? "#ffffff"
          : mixAlpha(palette.secondary, isDark ? 100 : 95),
      "--fu-input-label-color": isDark
        ? "rgba(255, 255, 255, 0.88)"
        : mixAlpha(palette.quaternary, 90),
      "--fu-input-label-focused": isDark ? "#ffffff" : palette.primary,
      "--fu-input-label-disabled": isDark
        ? "rgba(255, 255, 255, 0.4)"
        : mixAlpha(palette.quaternary, 45),
      "--fu-selection-bg": selectionBg,
      "--fu-selection-hover-bg": selectionHoverBg,
      "--fu-table-row-selected-bg": tableRowSelectedBg,
      "--fu-selection-highlight-bg": isDark
        ? mixAlpha(palette.secondary, 52)
        : mixAlpha(palette.primary, 24),
      "--fu-selection-highlight-color": isDark ? "#ffffff" : "#111111",
      "--fu-appbar-bg": appBarBg,
      "--fu-appbar-border": `1px solid ${mixAlpha(palette.quaternary, isDark ? 80 : 50)}`,
      "--fu-appbar-color": dialogTitleColor,
      "--fu-subheader-bg": isDark
        ? mixAlpha(palette.paper, 96)
        : mixAlpha(palette.ternary, 95),
      "--fu-subheader-color": isDark ? "#eef4fb" : palette.quaternary,
      "--fu-table-border": tableBorder,
      "--fu-table-collapse": enableTableGridBorders ? "collapse" : "separate",
      "--fu-table-cell-color":
        eff.textPrimaryColor ??
        (isMetallicDark ? "#ffffff" : isDark ? "#d1e2f4" : "#2f3f50"),
      "--fu-table-cell-border-bottom": tableCellBorderBottom,
      "--fu-table-cell-border-right": tableCellBorderRight,
      "--fu-table-head-color":
        eff.headingColor ??
        (isMetallicDark
          ? metallicAccent
          : isDark
            ? "#e3f0fc"
            : palette.primary),
      "--fu-table-head-border-bottom": tableHeadBorderBottom,
      "--fu-control-color": controlColor,
      "--fu-control-checked": controlChecked,
      "--fu-control-disabled": controlDisabled,
      "--fu-control-hover-bg": mixAlpha(palette.primary, 12),
      "--fu-checkbox-success-color": palette.success
        ? mixAlpha(palette.success, 70)
        : controlColor,
      "--fu-checkbox-success-checked": palette.success ?? controlChecked,
      "--fu-switch-thumb": isMetallicDark
        ? `color-mix(in srgb, ${palette.secondary} 22%, #ffffff)`
        : isDark
          ? palette.primary
          : palette.quaternary,
      "--fu-switch-thumb-checked": isMetallicDark
        ? metallicAccent
        : isDark
          ? palette.primary
          : palette.quaternary,
      "--fu-switch-track": isMetallicDark
        ? metallicInputBg
        : isDark
          ? mixAlpha(palette.paper, 90)
          : mixAlpha(palette.secondary, 45),
      "--fu-switch-track-border": `1px solid ${isMetallicDark ? mixAlpha(metallicLine, 60) : mixAlpha(palette.quaternary, 72)}`,
      "--fu-switch-track-checked": isMetallicDark
        ? mixAlpha(palette.secondary, 58)
        : palette.quaternary,
      "--fu-switch-track-checked-border": isMetallicDark
        ? mixAlpha(metallicAccent, 80)
        : "transparent",
      "--fu-slider-color": sliderColor,
      "--fu-slider-thumb-hover": hasExplicitAccent
        ? `color-mix(in srgb, ${palette.accent} 80%, #ffffff)`
        : palette.quaternary,
      "--fu-form-label-color": isMetallicDark
        ? `color-mix(in srgb, ${palette.secondary} 38%, #ffffff)`
        : isDark
          ? mixAlpha(palette.secondary, 86)
          : palette.quaternary,
      "--fu-form-label-focused": isDark ? "#ffffff" : palette.primary,
      "--fu-scrollbar-thumb-color": `color-mix(in srgb, ${palette.secondary} 45%, #ffffff)`,
      "--fu-scrollbar-track-color": `color-mix(in srgb, ${palette.quaternary} 52%, #000000)`,
      "--fu-scrollbar-thumb-bg": `linear-gradient(90deg, color-mix(in srgb, ${palette.secondary} 35%, #ffffff) 0%, color-mix(in srgb, ${palette.secondary} 55%, #9a9fa8) 50%, color-mix(in srgb, ${palette.quaternary} 65%, #000000) 100%)`,
      "--fu-scrollbar-thumb-hover-bg": `linear-gradient(90deg, #ffffff 0%, color-mix(in srgb, ${palette.secondary} 40%, #ffffff) 50%, ${palette.secondary} 100%)`,
    },
  };
}

export function applyThemeVarsToRoot(resolved: ResolvedThemeVars): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.style.colorScheme = resolved.colorScheme;
  for (const [key, value] of Object.entries(resolved.cssVars)) {
    root.style.setProperty(key, value);
  }
  if (resolved.metallicScrollbars) {
    root.setAttribute("data-metallic-scrollbars", "true");
  } else {
    root.removeAttribute("data-metallic-scrollbars");
  }
}
