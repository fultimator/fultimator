import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  DEFAULT_CUSTOMIZATION,
  ThemeCustomization,
} from "../themes/themeCustomization";

/**
 * Theme System Architecture
 *
 * THEMES (ThemeValue): Color schemes - Fabula, High, Techno, etc.
 *   - Controls: palette colors (primary, secondary, ternary, quaternary)
 *
 * STYLES (StyleProfileValue): Visual moods - Flat, Regalia, Dystopian, Noir, etc.
 *   - Controls: gradients, border-radius, decorative patterns
 *
 * CUSTOMIZATION (ThemeCustomization): User overrides applied on top of theme/style
 *   - Color overrides (primary, secondary, ternary, quaternary)
 *   - Radius overrides (panelRadius, controlRadius)
 *   - Null values mean "inherit from theme preset"
 *
 * This separation ensures:
 * - Color consistency within a theme (base layer)
 * - Visual variety via style profiles without breaking readability (style layer)
 * - User customization without losing preset structure (override layer)
 */

export type ThemeValue =
  | "Fabula"
  | "High"
  | "Techno"
  | "Natural"
  | "Bravely"
  | "Obscura"
  | "Noir"
  | "ClearBlue"
  | "MidnightBlue";

export type StyleProfileValue =
  "ThemeDefault" | "Flat" | "Regalia" | "Dystopian" | "Noir";

export interface ModeCustomizations {
  light: ThemeCustomization;
  dark: ThemeCustomization;
}

interface ThemeStore {
  selectedTheme: ThemeValue;
  selectedStyleProfile: StyleProfileValue;
  isDarkMode: boolean;
  actorSheetEffectsEnabled: boolean;
  customization: ThemeCustomization;
  customizationByMode: ModeCustomizations;
  drawerOpen: boolean;
  unsavedChanges: boolean;

  setTheme: (theme: ThemeValue) => void;
  setStyleProfile: (profile: StyleProfileValue) => void;
  toggleDarkMode: () => void;
  setActorSheetEffectsEnabled: (enabled: boolean) => void;
  setCustomization: (patch: Partial<ThemeCustomization>) => void;
  resetCustomization: () => void;
  toggleDrawer: () => void;
  setDrawerOpen: (open: boolean) => void;
  setUnsavedChanges: (unsaved: boolean) => void;
}

const THEME_VALUES: readonly ThemeValue[] = [
  "Fabula",
  "High",
  "Techno",
  "Natural",
  "Bravely",
  "Obscura",
  "Noir",
  "ClearBlue",
  "MidnightBlue",
];

function readLegacyThemePrefs(): {
  selectedTheme: ThemeValue;
  isDarkMode: boolean;
} {
  let selectedTheme: ThemeValue = "Fabula";
  let isDarkMode = false;
  try {
    const storedTheme = localStorage.getItem("selectedTheme");
    if (
      storedTheme &&
      (THEME_VALUES as readonly string[]).includes(storedTheme)
    ) {
      selectedTheme = storedTheme as ThemeValue;
    }
    const storedDark = localStorage.getItem("isDarkMode");
    if (storedDark) isDarkMode = JSON.parse(storedDark) === true;
  } catch {
    // Storage unavailable or value malformed; keep defaults.
  }
  return { selectedTheme, isDarkMode };
}

const legacyThemePrefs = readLegacyThemePrefs();

const DEFAULT_MODE_CUSTOMIZATIONS: ModeCustomizations = {
  light: { ...DEFAULT_CUSTOMIZATION },
  dark: { ...DEFAULT_CUSTOMIZATION },
};

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      selectedTheme: legacyThemePrefs.selectedTheme,
      selectedStyleProfile: "ThemeDefault",
      isDarkMode: legacyThemePrefs.isDarkMode,
      actorSheetEffectsEnabled: false,
      customization: { ...DEFAULT_CUSTOMIZATION },
      customizationByMode: {
        light: { ...DEFAULT_CUSTOMIZATION },
        dark: { ...DEFAULT_CUSTOMIZATION },
      },
      drawerOpen: false,
      unsavedChanges: false,

      setTheme: (theme) => set({ selectedTheme: theme }),
      setStyleProfile: (profile) => set({ selectedStyleProfile: profile }),
      setActorSheetEffectsEnabled: (enabled) =>
        set({ actorSheetEffectsEnabled: enabled }),
      toggleDarkMode: () =>
        set((s) => {
          const nextDark = !s.isDarkMode;
          const nextMode = nextDark ? "dark" : "light";
          return {
            isDarkMode: nextDark,
            customization: s.customizationByMode[nextMode],
          };
        }),

      setCustomization: (patch) =>
        set((s) => {
          const mode = s.isDarkMode ? "dark" : "light";
          const next = { ...s.customization, ...patch };
          return {
            customization: next,
            customizationByMode: {
              ...s.customizationByMode,
              [mode]: next,
            },
          };
        }),
      resetCustomization: () =>
        set((s) => {
          const mode = s.isDarkMode ? "dark" : "light";
          const fresh = { ...DEFAULT_CUSTOMIZATION };
          return {
            customization: fresh,
            customizationByMode: {
              ...s.customizationByMode,
              [mode]: fresh,
            },
          };
        }),

      toggleDrawer: () => set((s) => ({ drawerOpen: !s.drawerOpen })),
      setDrawerOpen: (open) => set({ drawerOpen: open }),
      setUnsavedChanges: (unsaved) => set({ unsavedChanges: unsaved }),
    }),
    {
      name: "theme-store",
      partialize: (state) => ({
        selectedTheme: state.selectedTheme,
        selectedStyleProfile: state.selectedStyleProfile,
        isDarkMode: state.isDarkMode,
        actorSheetEffectsEnabled: state.actorSheetEffectsEnabled,
        customization: state.customization,
        customizationByMode: state.customizationByMode,
      }),
      merge: (persistedState, currentState) => {
        const persisted = (persistedState ?? {}) as Partial<ThemeStore>;
        const isDark = persisted.isDarkMode ?? currentState.isDarkMode;
        const activeMode = isDark ? "dark" : "light";
        let byMode: ModeCustomizations;
        if (persisted.customizationByMode) {
          byMode = {
            light: {
              ...DEFAULT_CUSTOMIZATION,
              ...persisted.customizationByMode.light,
            },
            dark: {
              ...DEFAULT_CUSTOMIZATION,
              ...persisted.customizationByMode.dark,
            },
          };
        } else if (persisted.customization) {
          byMode = {
            ...DEFAULT_MODE_CUSTOMIZATIONS,
            [activeMode]: {
              ...DEFAULT_CUSTOMIZATION,
              ...persisted.customization,
            },
          };
        } else {
          byMode = {
            light: { ...DEFAULT_CUSTOMIZATION },
            dark: { ...DEFAULT_CUSTOMIZATION },
          };
        }
        return {
          ...currentState,
          ...persisted,
          isDarkMode: isDark,
          customizationByMode: byMode,
          customization: byMode[activeMode],
        };
      },
    },
  ),
);
