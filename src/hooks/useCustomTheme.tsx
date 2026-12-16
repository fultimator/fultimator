import { useTheme } from "@mui/material/styles";
import type { Theme } from "@mui/material/styles";
import { useThemeStore } from "../store/themeStore";
import {
  STYLE_PROFILE_MAP,
  THEME_DEFAULT_PROFILE_MAP,
} from "../themes/themeRegistry";
import { PROFILE_STYLE_DEFAULTS } from "../themes/themeCustomization";

// Define a CustomTheme interface to include all theme properties you need
interface CustomTheme {
  primary: string;
  secondary: string;
  ternary: string;
  quaternary: string;
  white: string;
  transparent: string;
  mode: "light" | "dark";
  panelRadius: number;
  background: {
    default: string;
    paper: string;
  };
  text: {
    primary: string;
    secondary: string;
  };
  breakpoints: Theme["breakpoints"];
  spacing: Theme["spacing"];
  typography: Theme["typography"];
  zIndex: Theme["zIndex"];
}

// Custom hook to access theme variables
export const useCustomTheme = (): CustomTheme => {
  const theme = useTheme<Theme>();
  const customPanelRadius = useThemeStore((s) => s.customization.panelRadius);
  const selectedTheme = useThemeStore((s) => s.selectedTheme);
  const selectedStyleProfile = useThemeStore((s) => s.selectedStyleProfile);
  const profileKey =
    selectedStyleProfile === "ThemeDefault"
      ? THEME_DEFAULT_PROFILE_MAP[selectedTheme] || "flat"
      : STYLE_PROFILE_MAP[selectedStyleProfile] || "flat";
  const profilePanelRadius =
    PROFILE_STYLE_DEFAULTS[profileKey]?.[theme.palette.mode]?.panelRadius;
  const panelRadius = customPanelRadius ?? profilePanelRadius ?? 4;

  return {
    primary: theme.palette.primary.main,
    secondary: theme.palette.secondary.main,
    ternary: theme.palette.ternary?.main || "",
    quaternary: theme.palette.quaternary?.main || "",
    white: theme.palette.common.white,
    panelRadius,
    transparent:
      theme.palette.mode === "dark"
        ? "rgba(0, 0, 0, 0)"
        : "rgba(255, 255, 255, 0)",
    mode: theme.palette.mode,
    background: {
      default: theme.palette.background.default,
      paper: theme.palette.background.paper,
    },
    text: {
      primary: theme.palette.text.primary,
      secondary: theme.palette.text.secondary,
    },
    breakpoints: theme.breakpoints,
    spacing: theme.spacing,
    typography: theme.typography,
    zIndex: theme.zIndex,
  };
};
