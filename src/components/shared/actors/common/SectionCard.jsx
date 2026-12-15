import React from "react";
import { Box, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useThemeStore } from "/src/store/themeStore";
import {
  STYLE_PROFILE_MAP,
  THEME_DEFAULT_PROFILE_MAP,
} from "/src/themes/themeRegistry";
import {
  applyProfileStyleDefaults,
  resolveCustomizationColor,
} from "/src/themes/themeCustomization";

/**
 * Shared card shell used by all player-sheet section cards.
 * Renders the primary-colored header bar + bordered Paper wrapper.
 *
 * @param {string}    title        - Header text (already translated by caller)
 * @param {ReactNode} actions      - Optional content rendered after the title (buttons, icons)
 * @param {ReactNode} children     - Card body content
 * @param {boolean}   noShadow     - Suppress elevation shadow (e.g. when embedded in a character sheet)
 * @param {object}    sx           - Extra sx forwarded to the outer Paper
 */
export default function SectionCard({
  title,
  actions,
  children,
  noShadow = false,
  onHeaderClick,
  sx,
}) {
  const theme = useTheme();
  const selectedTheme = useThemeStore((s) => s.selectedTheme);
  const selectedStyleProfile = useThemeStore((s) => s.selectedStyleProfile);
  const customization = useThemeStore((s) => s.customization);
  const resolvedProfile =
    selectedStyleProfile === "ThemeDefault"
      ? THEME_DEFAULT_PROFILE_MAP[selectedTheme] || "flat"
      : STYLE_PROFILE_MAP[selectedStyleProfile] || "flat";

  const isDark = theme.palette.mode === "dark";
  const eff = applyProfileStyleDefaults(
    resolvedProfile,
    customization,
    isDark ? "dark" : "light",
  );
  const frameEnabled = Boolean(eff.frameEffectsEnabled);
  const frameStyle = eff.frameEffectStyle ?? "glow";
  const bevelEnabled = eff.bevelBordersEnabled ?? resolvedProfile === "regalia";
  const isMetallicWindow =
    isDark && frameEnabled && frameStyle === "metallic" && bevelEnabled;

  const primary = theme.palette.primary.main;
  const secondary = theme.palette.secondary.main;
  const ternary = theme.palette.ternary?.main || primary;
  const quaternary = theme.palette.quaternary?.main || "#111111";
  const accent = theme.palette.accent?.main || secondary;
  const paletteRefs = { primary, secondary, ternary, quaternary, accent };
  const gradDir = eff.gradientDirection ?? 135;
  const surfaceStart =
    resolveCustomizationColor(eff.surfaceColor, paletteRefs) || primary;
  const surfaceEnd =
    resolveCustomizationColor(eff.surfaceDepth, paletteRefs) || quaternary;
  const borderWidth = `${eff.bevelBorderWidth ?? 2}px`;
  const borderStyle = eff.bevelBorderStyle ?? "bevel";
  const borderHighlight =
    resolveCustomizationColor(eff.bevelBorderColor, paletteRefs) || "#e8edf2";
  const borderShadow =
    resolveCustomizationColor(eff.bevelBorderShadowColor, paletteRefs) ||
    "#b4bcc8";
  const headerDivider =
    resolveCustomizationColor(eff.dividerColor, paletteRefs) ||
    "rgba(232, 237, 242, 0.72)";
  const frameIntensity = Math.max(
    0,
    Math.min(1, (eff.frameEffectIntensity ?? 100) / 100),
  );
  const panelRadius =
    eff.panelRadius !== null && eff.panelRadius !== undefined
      ? `${eff.panelRadius}px`
      : "8px";
  const gradientsOn = eff.gradientsEnabled !== false;

  const metallicBorderSx =
    borderStyle === "bevel"
      ? {
          borderTop: `${borderWidth} solid ${borderHighlight}`,
          borderLeft: `${borderWidth} solid ${borderHighlight}`,
          borderBottom: `${borderWidth} solid ${borderShadow}`,
          borderRight: `${borderWidth} solid ${borderShadow}`,
        }
      : {
          border: `${borderWidth} ${borderStyle} ${borderHighlight}`,
        };

  return (
    <Box
      sx={{
        borderRadius: panelRadius,
        display: "flex",
        flexDirection: "column",
        ...(isMetallicWindow
          ? {
              ...metallicBorderSx,
              background: gradientsOn
                ? `linear-gradient(${gradDir}deg, ${surfaceStart} 0%, ${surfaceEnd} 100%)`
                : surfaceStart,
              boxShadow: noShadow
                ? "none"
                : `0 0 0 1px rgba(0,0,0,${(0.96 * frameIntensity).toFixed(2)}), inset 0 1px 0 rgba(255,255,255,${(0.85 * frameIntensity).toFixed(2)}), inset 1px 0 0 rgba(255,255,255,${(0.75 * frameIntensity).toFixed(2)}), inset 0 -1px 0 rgba(0,0,0,${(0.9 * frameIntensity).toFixed(2)}), inset -1px 0 0 rgba(0,0,0,${(0.85 * frameIntensity).toFixed(2)}), 0 4px 14px rgba(0,0,0,${(0.78 * frameIntensity).toFixed(2)})`,
            }
          : {
              border: "2px solid",
              borderColor: secondary,
              bgcolor: "background.paper",
              boxShadow: noShadow
                ? "none"
                : "0px 3px 3px -2px rgba(0,0,0,0.2),0px 3px 4px 0px rgba(0,0,0,0.14),0px 1px 8px 0px rgba(0,0,0,0.12)",
            }),
        overflow: "hidden",
        ...sx,
      }}
    >
      <Box
        onClick={onHeaderClick}
        sx={{
          background:
            isMetallicWindow && gradientsOn
              ? `linear-gradient(90deg, ${surfaceStart} 0%, ${surfaceEnd} 100%)`
              : isMetallicWindow
                ? surfaceStart
                : primary,
          ...(isMetallicWindow
            ? { borderBottom: `1px solid ${headerDivider}` }
            : {}),
          px: 1,
          py: "6px",
          display: "flex",
          alignItems: "center",
          gap: 1,
          ...(onHeaderClick ? { cursor: "pointer", userSelect: "none" } : {}),
        }}
      >
        <Typography
          sx={{
            color: "#fff",
            fontFamily: "Antonio",
            fontSize: { xs: "1.1rem", sm: "1.2rem" },
            fontWeight: 800,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            lineHeight: 1.25,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            flex: 1,
            minWidth: 0,
          }}
        >
          {title}
        </Typography>
        {actions && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              flexShrink: 0,
              "& .MuiIconButton-root": { p: "6px" },
              "& .MuiSvgIcon-root": { fontSize: "1.4rem" },
            }}
          >
            {actions}
          </Box>
        )}
      </Box>
      {children}
    </Box>
  );
}
