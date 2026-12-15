import { Theme } from "@mui/material/styles";
import { ThemeCustomization } from "./themeCustomization";

export interface ResolvedPalette {
  primary: string;
  secondary: string;
  ternary: string;
  quaternary: string;
  accent: string;
  paper: string;
}

export function resolveThemePalette(
  baseTheme: Theme,
  customization: ThemeCustomization,
): ResolvedPalette {
  const secondary =
    customization.secondaryColor ?? baseTheme.palette.secondary.main;
  return {
    primary: customization.primaryColor ?? baseTheme.palette.primary.main,
    secondary,
    ternary: customization.ternaryColor ?? baseTheme.palette.ternary.main,
    quaternary:
      customization.quaternaryColor ?? baseTheme.palette.quaternary.main,
    accent:
      customization.accentColor ?? baseTheme.palette.accent?.main ?? secondary,
    paper: baseTheme.palette.background.paper,
  };
}
