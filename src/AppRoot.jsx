import React, { Suspense } from "react";
import { BrowserRouter, MemoryRouter, Routes, Route } from "react-router";
import { IS_ELECTRON } from "./platform";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";

import Home from "./routes/Home";
import { buildCssVarTheme } from "./themes/createColorScheme";
import { STATIC_THEME_COMPONENTS } from "./themes/staticComponentOverrides";
import { resolveThemePalette } from "./themes/resolveThemePalette";
import {
  applyThemeVarsToRoot,
  resolveThemeVars,
} from "./themes/resolveThemeVars";
import { resolveCustomizationColor } from "./themes/themeCustomization";
import {
  THEMES_REGISTRY,
  THEME_DEFAULT_PROFILE_MAP,
  STYLE_PROFILE_MAP,
} from "./themes/themeRegistry";

import { useThemeStore } from "./store/themeStore";
import { useShallow } from "zustand/react/shallow";
import { DatabaseProvider } from "./context/DatabaseContext";
import ErrorBoundary from "./ErrorBoundary";
import LoadingPage from "./components/common/LoadingPage";
import RoomConnection from "./components/roller/RoomConnection";
import { ConfirmDialogProvider } from "./components/common/ConfirmDialogProvider";

const NpcGallery = React.lazy(() => import("./routes/npc-gallery/npc-gallery"));
const NpcEdit = React.lazy(() => import("./routes/npc-edit/npc-edit"));
const NpcCompedium = React.lazy(
  () => import("./routes/npc-compedium/npc-compedium"),
);
const PlayerEdit = React.lazy(() => import("./routes/player-edit/player-edit"));
const PlayerGallery = React.lazy(
  () => import("./routes/player-gallery/player-gallery"),
);
const CharacterSheet = React.lazy(
  () => import("./routes/character-sheet/character-sheet"),
);
const CombatSimulator = React.lazy(
  () => import("./routes/combat/combatSimulator"),
);
const CombatSimulatorEncounters = React.lazy(
  () => import("./routes/combat/combatSimulatorEncounters"),
);
const Generator = React.lazy(() => import("./routes/generator/generator"));
const Roller = React.lazy(() => import("./routes/roller/roller"));
const RollerScoped = React.lazy(() => import("./routes/roller/roller-scoped"));
const Resources = React.lazy(() => import("./routes/resources/resources"));
const CompendiumViewer = React.lazy(
  () => import("./routes/compendium/compendium"),
);
const DebugMenu = React.lazy(() => import("./routes/debug-menu/debug-menu"));

const Router = IS_ELECTRON ? MemoryRouter : BrowserRouter;

const ThemeVarsSync = () => {
  const { selectedTheme, selectedStyleProfile, isDarkMode, customization } =
    useThemeStore(
      useShallow((s) => ({
        selectedTheme: s.selectedTheme,
        selectedStyleProfile: s.selectedStyleProfile,
        isDarkMode: s.isDarkMode,
        customization: s.customization,
      })),
    );

  const baseTheme = React.useMemo(
    () =>
      THEMES_REGISTRY[selectedTheme]
        ? isDarkMode
          ? THEMES_REGISTRY[selectedTheme].dark
          : THEMES_REGISTRY[selectedTheme].light
        : THEMES_REGISTRY.Fabula.light,
    [selectedTheme, isDarkMode],
  );

  const profileKey =
    selectedStyleProfile === "ThemeDefault"
      ? THEME_DEFAULT_PROFILE_MAP[selectedTheme] || "flat"
      : STYLE_PROFILE_MAP[selectedStyleProfile] || "flat";

  const themeVars = React.useMemo(() => {
    const resolvedPalette = resolveThemePalette(baseTheme, customization);
    return resolveThemeVars({
      mode: isDarkMode ? "dark" : "light",
      profile: profileKey,
      palette: {
        primary: resolvedPalette.primary,
        secondary: resolvedPalette.secondary,
        ternary: resolvedPalette.ternary,
        quaternary: resolvedPalette.quaternary,
        accent: resolvedPalette.accent,
        hasExplicitAccent: Boolean(
          customization.accentColor || baseTheme.palette.accent?.main,
        ),
        canvas: resolvedPalette.canvas,
        paper: resolvedPalette.paper,
        textPrimary: resolvedPalette.textPrimary,
        textSecondary: resolvedPalette.textSecondary,
        divider: baseTheme.palette.divider,
        success: resolvedPalette.success,
      },
      customization,
    });
  }, [baseTheme, isDarkMode, profileKey, customization]);

  React.useLayoutEffect(() => {
    applyThemeVarsToRoot(themeVars);
  }, [themeVars]);

  return null;
};

export const App = () => {
  const {
    selectedTheme,
    selectedStyleProfile,
    isDarkMode,
    primaryColor,
    secondaryColor,
    ternaryColor,
    quaternaryColor,
    accentColor,
    canvasColor,
    paperColor,
    textPrimaryColor: rawTextPrimaryColor,
    textSecondaryColor: rawTextSecondaryColor,
    headingColor: rawHeadingColor,
    dividerColor: rawDividerColor,
    errorColor,
    successColor,
    panelRadius,
    controlRadius,
  } = useThemeStore(
    useShallow((s) => ({
      selectedTheme: s.selectedTheme,
      selectedStyleProfile: s.selectedStyleProfile,
      isDarkMode: s.isDarkMode,
      primaryColor: s.customization.primaryColor,
      secondaryColor: s.customization.secondaryColor,
      ternaryColor: s.customization.ternaryColor,
      quaternaryColor: s.customization.quaternaryColor,
      accentColor: s.customization.accentColor,
      canvasColor: s.customization.canvasColor,
      paperColor: s.customization.paperColor,
      textPrimaryColor: s.customization.textPrimaryColor,
      textSecondaryColor: s.customization.textSecondaryColor,
      headingColor: s.customization.headingColor,
      dividerColor: s.customization.dividerColor,
      errorColor: s.customization.errorColor,
      successColor: s.customization.successColor,
      panelRadius: s.customization.panelRadius,
      controlRadius: s.customization.controlRadius,
    })),
  );

  const baseTheme = React.useMemo(
    () =>
      THEMES_REGISTRY[selectedTheme]
        ? isDarkMode
          ? THEMES_REGISTRY[selectedTheme].dark
          : THEMES_REGISTRY[selectedTheme].light
        : THEMES_REGISTRY.Fabula.light,
    [selectedTheme, isDarkMode],
  );

  const profileKey =
    selectedStyleProfile === "ThemeDefault"
      ? THEME_DEFAULT_PROFILE_MAP[selectedTheme] || "flat"
      : STYLE_PROFILE_MAP[selectedStyleProfile] || "flat";

  const currentTheme = React.useMemo(() => {
    const paletteSlice = {
      primaryColor,
      secondaryColor,
      ternaryColor,
      quaternaryColor,
      accentColor,
      canvasColor,
      paperColor,
      textPrimaryColor: rawTextPrimaryColor,
      textSecondaryColor: rawTextSecondaryColor,
      headingColor: rawHeadingColor,
      dividerColor: rawDividerColor,
      errorColor,
      successColor,
      panelRadius,
      controlRadius,
    };
    const resolvedPalette = resolveThemePalette(baseTheme, paletteSlice);
    const dividerColor = resolveCustomizationColor(
      rawDividerColor,
      resolvedPalette,
    );
    const textPrimaryColor = resolveCustomizationColor(
      rawTextPrimaryColor,
      resolvedPalette,
    );
    const textSecondaryColor = resolveCustomizationColor(
      rawTextSecondaryColor,
      resolvedPalette,
    );
    const headingColor = resolveCustomizationColor(
      rawHeadingColor,
      resolvedPalette,
    );
    const radiusVars = resolveThemeVars({
      mode: isDarkMode ? "dark" : "light",
      profile: profileKey,
      palette: {
        primary: resolvedPalette.primary,
        secondary: resolvedPalette.secondary,
        ternary: resolvedPalette.ternary,
        quaternary: resolvedPalette.quaternary,
        accent: resolvedPalette.accent,
        canvas: resolvedPalette.canvas,
        paper: resolvedPalette.paper,
        textPrimary: resolvedPalette.textPrimary,
        textSecondary: resolvedPalette.textSecondary,
      },
      customization: paletteSlice,
    });

    const effectiveTextPrimary =
      textPrimaryColor ??
      (isDarkMode && profileKey === "dystopian"
        ? "#ffffff"
        : resolvedPalette.textPrimary);
    const effectiveTextSecondary =
      textSecondaryColor ??
      (isDarkMode && profileKey === "dystopian"
        ? "rgba(255, 255, 255, 0.82)"
        : resolvedPalette.textSecondary);

    return buildCssVarTheme(baseTheme, {
      fuPanelRadius: radiusVars.panelRadius,
      fuControlRadius: radiusVars.controlRadius,
      palette: {
        primary: { main: resolvedPalette.primary },
        secondary: { main: resolvedPalette.secondary },
        ternary: { main: resolvedPalette.ternary },
        quaternary: { main: resolvedPalette.quaternary },
        accent: { main: resolvedPalette.accent },
        background: {
          default: resolvedPalette.canvas,
          paper: resolvedPalette.paper,
        },
        error: { main: resolvedPalette.error },
        ...(resolvedPalette.success
          ? { success: { main: resolvedPalette.success } }
          : {}),
        ...(dividerColor ? { divider: dividerColor } : {}),
        text: {
          primary: effectiveTextPrimary,
          secondary: effectiveTextSecondary,
        },
      },
      typography: {
        body1: { color: effectiveTextPrimary },
        body2: { color: effectiveTextSecondary },
        ...(headingColor
          ? {
              h1: { color: headingColor },
              h2: { color: headingColor },
              h3: { color: headingColor },
              h4: { color: headingColor },
              h5: { color: headingColor },
              h6: { color: headingColor },
            }
          : {}),
      },
      components: STATIC_THEME_COMPONENTS,
    });
  }, [
    baseTheme,
    isDarkMode,
    profileKey,
    primaryColor,
    secondaryColor,
    ternaryColor,
    quaternaryColor,
    accentColor,
    canvasColor,
    paperColor,
    rawTextPrimaryColor,
    rawTextSecondaryColor,
    rawHeadingColor,
    rawDividerColor,
    errorColor,
    successColor,
    panelRadius,
    controlRadius,
  ]);

  return (
    <React.StrictMode>
      <ThemeVarsSync />
      <ThemeProvider theme={currentTheme}>
        <CssBaseline />
        <Router>
          <ConfirmDialogProvider>
            <RoomConnection />
            <ErrorBoundary>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route
                  path="/pc-gallery/:playerId"
                  element={
                    <Suspense fallback={<LoadingPage />}>
                      <PlayerEdit />
                    </Suspense>
                  }
                />
                <Route
                  path="/player-edit/:playerId"
                  element={
                    <Suspense fallback={<LoadingPage />}>
                      <PlayerEdit />
                    </Suspense>
                  }
                />
                <Route
                  path="/pc-gallery"
                  element={
                    <Suspense fallback={<LoadingPage />}>
                      <PlayerGallery />
                    </Suspense>
                  }
                />
                <Route
                  path="/player-edit"
                  element={
                    <Suspense fallback={<LoadingPage />}>
                      <PlayerGallery />
                    </Suspense>
                  }
                />
                <Route
                  path="/player-gallery"
                  element={
                    <Suspense fallback={<LoadingPage />}>
                      <PlayerGallery />
                    </Suspense>
                  }
                />
                <Route
                  path="/npc-gallery/:npcId"
                  element={
                    <Suspense fallback={<LoadingPage />}>
                      <NpcEdit />
                    </Suspense>
                  }
                />
                <Route
                  path="/npc-gallery"
                  element={
                    <Suspense fallback={<LoadingPage />}>
                      <NpcGallery />
                    </Suspense>
                  }
                />
                <Route
                  path="/npc-compedium"
                  element={
                    <Suspense fallback={<LoadingPage />}>
                      <NpcCompedium />
                    </Suspense>
                  }
                />
                <Route
                  path="/generate"
                  element={
                    <Suspense fallback={<LoadingPage />}>
                      <Generator />
                    </Suspense>
                  }
                />
                <Route
                  path="/roller"
                  element={
                    <Suspense fallback={<LoadingPage />}>
                      <Roller />
                    </Suspense>
                  }
                />
                <Route
                  path="/roller/:scope"
                  element={
                    <Suspense fallback={<LoadingPage />}>
                      <RollerScoped />
                    </Suspense>
                  }
                />
                <Route
                  path="/combat-sim"
                  element={
                    <Suspense fallback={<LoadingPage />}>
                      <CombatSimulatorEncounters />
                    </Suspense>
                  }
                />
                <Route
                  path="/combat-sim/:id"
                  element={
                    <Suspense fallback={<LoadingPage />}>
                      <CombatSimulator />
                    </Suspense>
                  }
                />
                <Route
                  path="/character-sheet/:playerId"
                  element={
                    <Suspense fallback={<LoadingPage />}>
                      <CharacterSheet />
                    </Suspense>
                  }
                />
                <Route
                  path="/resources"
                  element={
                    <Suspense fallback={<LoadingPage />}>
                      <Resources />
                    </Suspense>
                  }
                />
                <Route
                  path="/compendium"
                  element={
                    <Suspense fallback={<LoadingPage />}>
                      <CompendiumViewer />
                    </Suspense>
                  }
                />
                <Route
                  path="/debug-menu"
                  element={
                    <Suspense fallback={<LoadingPage />}>
                      <DebugMenu />
                    </Suspense>
                  }
                />
              </Routes>
            </ErrorBoundary>
          </ConfirmDialogProvider>
        </Router>
      </ThemeProvider>
    </React.StrictMode>
  );
};

export const Root = () => (
  <DatabaseProvider>
    <App />
  </DatabaseProvider>
);
