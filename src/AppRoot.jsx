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
        error: resolvedPalette.error,
        success: resolvedPalette.success,
        red: baseTheme.palette.red?.main,
        cyan: baseTheme.palette.cyan?.main,
        black: baseTheme.palette.black?.main,
        white: baseTheme.palette.white?.main,
        purple: baseTheme.palette.purple?.main,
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
  const { isDarkMode, isMidnightBlue } = useThemeStore(
    useShallow((s) => ({
      isDarkMode: s.isDarkMode,
      isMidnightBlue: s.selectedTheme === "MidnightBlue",
    })),
  );

  const currentTheme = React.useMemo(() => {
    const templateTheme = isMidnightBlue
      ? isDarkMode
        ? THEMES_REGISTRY.MidnightBlue.dark
        : THEMES_REGISTRY.MidnightBlue.light
      : isDarkMode
        ? THEMES_REGISTRY.Fabula.dark
        : THEMES_REGISTRY.Fabula.light;

    return buildCssVarTheme(templateTheme, {
      components: STATIC_THEME_COMPONENTS,
    });
  }, [isDarkMode, isMidnightBlue]);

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
