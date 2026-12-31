import { Theme } from "@mui/material/styles";
import {
  resolveCustomizationColor,
  ThemeCustomization,
} from "./themeCustomization";

export interface ResolvedPalette {
  primary: string;
  secondary: string;
  ternary: string;
  quaternary: string;
  accent: string;
  canvas: string;
  paper: string;
  textPrimary: string;
  textSecondary: string;
  error: string;
  success: string | undefined;
}

export function resolveThemePalette(
  baseTheme: Theme,
  customization: ThemeCustomization,
): ResolvedPalette {
  const primary = customization.primaryColor ?? baseTheme.palette.primary.main;
  const secondary =
    customization.secondaryColor ?? baseTheme.palette.secondary.main;
  const ternary = customization.ternaryColor ?? baseTheme.palette.ternary.main;
  const quaternary =
    customization.quaternaryColor ?? baseTheme.palette.quaternary.main;
  const accent =
    customization.accentColor ?? baseTheme.palette.accent?.main ?? secondary;
  const refs = { primary, secondary, ternary, quaternary, accent };

  return {
    primary,
    secondary,
    ternary,
    quaternary,
    accent,
    canvas:
      resolveCustomizationColor(customization.canvasColor, refs) ??
      baseTheme.palette.background.default,
    paper:
      resolveCustomizationColor(customization.paperColor, refs) ??
      baseTheme.palette.background.paper,
    textPrimary:
      resolveCustomizationColor(customization.textPrimaryColor, refs) ??
      baseTheme.palette.text.primary,
    textSecondary:
      resolveCustomizationColor(customization.textSecondaryColor, refs) ??
      baseTheme.palette.text.secondary,
    error:
      resolveCustomizationColor(customization.errorColor, refs) ??
      baseTheme.palette.error.main,
    success:
      resolveCustomizationColor(customization.successColor, refs) ??
      baseTheme.palette.success?.main,
  };
}
