import {
  createTheme,
  type PaletteOptions,
  type Theme,
  type TypographyVariantsOptions,
} from "@mui/material/styles";

export interface ColorSchemePaletteInput {
  primary: string;
  secondary: string;
  ternary: string;
  quaternary: string;
  accent?: string;
  background: {
    default: string;
    paper: string;
  };
  text?: {
    primary?: string;
    secondary?: string;
  };
  divider?: string;
  error?: string;
  success?: string;
  red?: string;
  cyan?: string;
  black?: string;
  white?: string;
  purple?: string;
}

export interface ColorSchemeModeInput {
  palette: ColorSchemePaletteInput;
  typography?: {
    body2LineHeight?: number;
    headingFontFamily?: string;
    headingSizes?: Partial<
      Record<
        "h1" | "h2" | "h3" | "h4" | "h5" | "h6",
        { fontSize: string; lineHeight: number }
      >
    >;
  };
}

const DEFAULT_HEADING_SIZES = {
  h1: { fontSize: "2em", lineHeight: 1.618 },
  h2: { fontSize: "1.5em", lineHeight: 1.618 },
  h3: { fontSize: "1.17em", lineHeight: 1.618 },
  h4: { fontSize: "1em", lineHeight: 1.618 },
  h5: { fontSize: "0.83em", lineHeight: 1.618 },
  h6: { fontSize: "0.75em", lineHeight: 1.618 },
} as const;

function buildTypography(
  mode: "light" | "dark",
  textPrimary: string,
  textSecondary: string,
  overrides?: ColorSchemeModeInput["typography"],
): TypographyVariantsOptions {
  const headingFont =
    overrides?.headingFontFamily ?? ["Antonio", "sans-serif"].join(",");
  const sizes = { ...DEFAULT_HEADING_SIZES, ...overrides?.headingSizes };

  return {
    fontFamily: ["PFU Sans Narrow", "sans-serif"].join(","),
    body1: {
      lineHeight: 1.45,
      color: textPrimary,
    },
    body2: {
      lineHeight: overrides?.body2LineHeight ?? 1.45,
      color: textSecondary,
    },
    h1: { fontFamily: headingFont, ...sizes.h1 },
    h2: { fontFamily: headingFont, ...sizes.h2 },
    h3: { fontFamily: headingFont, ...sizes.h3 },
    h4: { fontFamily: headingFont, ...sizes.h4 },
    h5: { fontFamily: headingFont, ...sizes.h5 },
    h6: { fontFamily: headingFont, ...sizes.h6 },
  };
}

export function createColorSchemeMode(
  mode: "light" | "dark",
  input: ColorSchemeModeInput,
): Theme {
  const { palette: p, typography } = input;
  const isDark = mode === "dark";

  const textPrimary = p.text?.primary ?? (isDark ? "#e0e0e0" : "#333333");
  const textSecondary = p.text?.secondary ?? (isDark ? "#b0b0b0" : "#555555");

  const palette: PaletteOptions = {
    mode,
    primary: { main: p.primary },
    secondary: { main: p.secondary },
    ternary: { main: p.ternary },
    quaternary: { main: p.quaternary },
    ...(p.accent ? { accent: { main: p.accent } } : {}),
    background: {
      default: p.background.default,
      paper: p.background.paper,
    },
    text: {
      primary: textPrimary,
      secondary: textSecondary,
    },
    ...(p.divider ? { divider: p.divider } : {}),
    ...(p.success ? { success: { main: p.success } } : {}),
    red: { main: p.red ?? "#d1232a" },
    cyan: { main: p.cyan ?? "#00aeef" },
    black: { main: p.black ?? "#000000" },
    white: { main: p.white ?? "#ffffff" },
    purple: { main: p.purple ?? "#794a75" },
    error: { main: p.error ?? "#d1232a" },
  };

  return createTheme({
    palette,
    typography: buildTypography(mode, textPrimary, textSecondary, typography),
  });
}

export function createColorScheme(config: {
  light: ColorSchemeModeInput;
  dark: ColorSchemeModeInput;
}): { light: Theme; dark: Theme } {
  return {
    light: createColorSchemeMode("light", config.light),
    dark: createColorSchemeMode("dark", config.dark),
  };
}

export function buildCssVarTheme(
  baseTheme: Theme,
  overrides: {
    components?: Theme["components"];
    fuPanelRadius?: number;
    fuControlRadius?: number;
  } = {},
): Theme {
  const { palette: basePalette, typography: baseTypography } = baseTheme;

  const palette: PaletteOptions = {
    mode: basePalette.mode,
    primary: { main: "var(--fu-primary)" },
    secondary: { main: "var(--fu-secondary)" },
    ternary: { main: "var(--fu-ternary)" },
    quaternary: { main: "var(--fu-quaternary)" },
    accent: { main: "var(--fu-accent)" },
    background: {
      default: "var(--fu-canvas)",
      paper: "var(--fu-paper)",
    },
    text: {
      primary: "var(--fu-text-primary)",
      secondary: "var(--fu-text-secondary)",
    },
    divider: "var(--fu-divider)",
    error: { main: "var(--fu-error)" },
    success: { main: "var(--fu-success)" },
    red: { main: "var(--fu-red)" },
    cyan: { main: "var(--fu-cyan)" },
    black: { main: "var(--fu-black)" },
    white: { main: "var(--fu-white)" },
    purple: { main: "var(--fu-purple)" },
  };

  return createTheme({
    cssVariables: { nativeColor: true },
    fuPanelRadius: overrides.fuPanelRadius,
    fuControlRadius: overrides.fuControlRadius,
    palette,
    typography: {
      fontFamily: baseTypography.fontFamily,
      body1: { ...baseTypography.body1, color: "var(--fu-text-primary)" },
      body2: { ...baseTypography.body2, color: "var(--fu-text-secondary)" },
      h1: { ...baseTypography.h1, color: "var(--fu-heading-color)" },
      h2: { ...baseTypography.h2, color: "var(--fu-heading-color)" },
      h3: { ...baseTypography.h3, color: "var(--fu-heading-color)" },
      h4: { ...baseTypography.h4, color: "var(--fu-heading-color)" },
      h5: { ...baseTypography.h5, color: "var(--fu-heading-color)" },
      h6: { ...baseTypography.h6, color: "var(--fu-heading-color)" },
    },
    ...(overrides.components ? { components: overrides.components } : {}),
  });
}
