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
    palette?: PaletteOptions;
    typography?: TypographyVariantsOptions;
    components?: Theme["components"];
    fuPanelRadius?: number;
    fuControlRadius?: number;
  },
): Theme {
  const { palette: basePalette, typography: baseTypography } = baseTheme;
  const mergedPalette: PaletteOptions = {
    mode: basePalette.mode,
    primary: { main: basePalette.primary.main },
    secondary: { main: basePalette.secondary.main },
    ternary: { main: basePalette.ternary.main },
    quaternary: { main: basePalette.quaternary.main },
    ...(basePalette.accent
      ? { accent: { main: basePalette.accent.main } }
      : {}),
    background: {
      default: basePalette.background.default,
      paper: basePalette.background.paper,
    },
    divider: basePalette.divider,
    ...(basePalette.success
      ? { success: { main: basePalette.success.main } }
      : {}),
    red: { main: basePalette.red.main },
    cyan: { main: basePalette.cyan.main },
    black: { main: basePalette.black.main },
    white: { main: basePalette.white.main },
    purple: { main: basePalette.purple.main },
    error: { main: basePalette.error.main },
    ...overrides.palette,
    text: {
      primary: basePalette.text.primary,
      secondary: basePalette.text.secondary,
      ...overrides.palette?.text,
    },
  };

  return createTheme({
    cssVariables: true,
    fuPanelRadius: overrides.fuPanelRadius,
    fuControlRadius: overrides.fuControlRadius,
    palette: mergedPalette,
    typography: {
      fontFamily: baseTypography.fontFamily,
      body1: { ...baseTypography.body1, ...overrides.typography?.body1 },
      body2: { ...baseTypography.body2, ...overrides.typography?.body2 },
      h1: { ...baseTypography.h1, ...overrides.typography?.h1 },
      h2: { ...baseTypography.h2, ...overrides.typography?.h2 },
      h3: { ...baseTypography.h3, ...overrides.typography?.h3 },
      h4: { ...baseTypography.h4, ...overrides.typography?.h4 },
      h5: { ...baseTypography.h5, ...overrides.typography?.h5 },
      h6: { ...baseTypography.h6, ...overrides.typography?.h6 },
    },
    ...(overrides.components ? { components: overrides.components } : {}),
  });
}
