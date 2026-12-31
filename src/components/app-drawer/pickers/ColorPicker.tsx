import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  ButtonBase,
  IconButton,
  Popover,
  Stack,
  Button,
  Tooltip,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { HexColorPicker } from "react-colorful";
import { useShallow } from "zustand/react/shallow";
import { useThemeStore } from "../../../store/themeStore";
import { THEMES_REGISTRY } from "../../../themes/themeRegistry";
import { resolveThemePalette } from "../../../themes/resolveThemePalette";
import { Clear as ClearIcon, Check as CheckIcon } from "@mui/icons-material";
import SettingRow from "../../common/SettingRow";
import {
  PALETTE_COLOR_REFS,
  isPaletteColorRef,
  resolveCustomizationColor,
  type PaletteColorRef,
} from "../../../themes/themeCustomization";

const PALETTE_REF_META: Record<
  PaletteColorRef,
  { short: string; label: string }
> = {
  primary: { short: "P", label: "Primary (--theme-primary)" },
  secondary: { short: "S", label: "Secondary (--theme-secondary)" },
  ternary: { short: "T", label: "Ternary (--theme-ternary)" },
  quaternary: { short: "Q", label: "Quaternary (--theme-quaternary)" },
  accent: { short: "A", label: "Accent (--theme-accent)" },
};

function useColorPickerState(
  value: string | null,
  defaultColor: string = "#000000",
) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [hexInput, setHexInput] = useState(value ?? defaultColor);
  const [previewColor, setPreviewColor] = useState(value ?? defaultColor);
  const isPickerOpen = Boolean(anchorEl);
  const popoverRef = useRef<HTMLDivElement>(null);
  const wasPickerOpenRef = useRef(false);

  useEffect(() => {
    setHexInput(value ?? defaultColor);
    if (!isPickerOpen && !wasPickerOpenRef.current) {
      setPreviewColor(value ?? defaultColor);
    }
    wasPickerOpenRef.current = isPickerOpen;
  }, [value, isPickerOpen, defaultColor]);

  useEffect(() => {
    if (!isPickerOpen) return;
    const handleClickOutside = (event: globalThis.MouseEvent) => {
      const target = event.target as globalThis.Node;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        anchorEl &&
        !anchorEl.contains(target)
      ) {
        setAnchorEl(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isPickerOpen, anchorEl]);

  return {
    anchorEl,
    setAnchorEl,
    hexInput,
    setHexInput,
    previewColor,
    setPreviewColor,
    isPickerOpen,
    popoverRef,
  };
}

export interface BevelColorPickerProps {
  value: string | null;
  defaultValue?: string | null;
  showPaletteRefs?: boolean;
  onChange: (value: string) => void;
  onReset: () => void;
}

export const BevelColorPicker = React.memo(function BevelColorPicker({
  value,
  defaultValue = null,
  showPaletteRefs = true,
  onChange,
  onReset,
}: BevelColorPickerProps) {
  const theme = useTheme();
  const { selectedTheme, isDarkMode, customization } = useThemeStore(
    useShallow((s) => ({
      selectedTheme: s.selectedTheme,
      isDarkMode: s.isDarkMode,
      customization: s.customization,
    })),
  );
  const baseScheme =
    THEMES_REGISTRY[selectedTheme]?.[isDarkMode ? "dark" : "light"] ||
    THEMES_REGISTRY.Fabula.light;
  const resolvedPalette = resolveThemePalette(baseScheme, customization);
  const paletteRefs = {
    primary: resolvedPalette.primary,
    secondary: resolvedPalette.secondary,
    ternary: resolvedPalette.ternary,
    quaternary: resolvedPalette.quaternary,
    accent: resolvedPalette.accent,
  };
  const effectiveValue = value ?? defaultValue;
  const resolvedValue = resolveCustomizationColor(effectiveValue, paletteRefs);
  const activeRef = isPaletteColorRef(effectiveValue) ? effectiveValue : null;

  const {
    anchorEl,
    setAnchorEl,
    hexInput,
    setHexInput,
    previewColor,
    setPreviewColor,
    isPickerOpen,
    popoverRef,
  } = useColorPickerState(resolvedValue);

  const getSwatchTextColor = (hex: string) => {
    try {
      return theme.palette.getContrastText(hex);
    } catch {
      return "#ffffff";
    }
  };

  const isAutoSelected = !effectiveValue;
  const isCustomSelected = Boolean(effectiveValue && !activeRef);
  const activeRingSx = {
    border: "2px solid",
    borderColor: theme.palette.mode === "dark" ? "#ffffff" : "primary.main",
    boxShadow:
      theme.palette.mode === "dark"
        ? "0 0 0 2px rgba(0,0,0,0.9), 0 0 8px rgba(255,255,255,0.5)"
        : "0 0 0 2px rgba(255,255,255,0.95), 0 0 0 4px rgba(25,118,210,0.55)",
    opacity: 1,
    transform: "scale(1.04)",
  };
  const inactiveRingSx = {
    border: "1px solid",
    borderColor:
      theme.palette.mode === "dark"
        ? "rgba(255,255,255,0.28)"
        : "rgba(0,0,0,0.24)",
    boxShadow: "none",
    opacity: 0.55,
  };

  return (
    <Box
      sx={{
        display: "flex",
        gap: 0.75,
        alignItems: "center",
        flexWrap: "wrap",
      }}
    >
      <Tooltip
        title={
          activeRef
            ? `${PALETTE_REF_META[activeRef].label} (click for custom hex)`
            : resolvedValue
              ? `Custom: ${resolvedValue}`
              : "Auto (from scheme) — click for custom hex"
        }
      >
        <ButtonBase
          type="button"
          aria-label={
            activeRef
              ? `${PALETTE_REF_META[activeRef].label}, click to pick custom color`
              : resolvedValue
                ? `Custom color ${resolvedValue}`
                : "Auto scheme color, click to pick custom color"
          }
          aria-pressed={isAutoSelected || isCustomSelected}
          onClick={(e) => {
            e.stopPropagation();
            setAnchorEl(e.currentTarget);
          }}
          sx={{
            position: "relative",
            minWidth: 38,
            height: 36,
            px: 0.75,
            borderRadius: 1,
            backgroundColor: resolvedValue ?? "action.hover",
            ...(resolvedValue
              ? {}
              : {
                  backgroundImage:
                    "repeating-linear-gradient(45deg, rgba(160,175,200,0.18) 0 4px, transparent 4px 8px)",
                }),
            ...(isAutoSelected || isCustomSelected
              ? activeRingSx
              : inactiveRingSx),
            transition:
              "transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            "&:hover": { opacity: 1, transform: "scale(1.06)" },
            "&.Mui-focusVisible": {
              outline: "2px solid",
              outlineColor: "primary.main",
              outlineOffset: 2,
            },
          }}
        >
          {activeRef ? (
            <Typography
              variant="caption"
              sx={{
                fontWeight: 800,
                fontSize: "0.75rem",
                lineHeight: 1,
                color: getSwatchTextColor(resolvedValue ?? "#000000"),
                textShadow: "none",
                userSelect: "none",
              }}
            >
              {PALETTE_REF_META[activeRef].short}
            </Typography>
          ) : !resolvedValue ? (
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                fontSize: "0.7rem",
                lineHeight: 1,
                color: "text.primary",
                textShadow: "none",
                userSelect: "none",
              }}
            >
              Auto
            </Typography>
          ) : (
            <CheckIcon
              sx={{
                fontSize: "1rem",
                color: getSwatchTextColor(resolvedValue),
              }}
            />
          )}
        </ButtonBase>
      </Tooltip>

      {showPaletteRefs && (
        <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
          {PALETTE_COLOR_REFS.map((ref) => {
            const isSelected = activeRef === ref;
            const swatchColor = paletteRefs[ref];
            const textColor = getSwatchTextColor(swatchColor);
            return (
              <Tooltip key={ref} title={PALETTE_REF_META[ref].label}>
                <ButtonBase
                  type="button"
                  aria-label={PALETTE_REF_META[ref].label}
                  aria-pressed={isSelected}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isSelected) onReset();
                    else onChange(ref);
                  }}
                  sx={{
                    position: "relative",
                    minWidth: 36,
                    height: 36,
                    borderRadius: 1,
                    backgroundColor: swatchColor,
                    ...(isSelected ? activeRingSx : inactiveRingSx),
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition:
                      "transform 0.15s ease, opacity 0.15s ease, box-shadow 0.15s ease",
                    "&:hover": { transform: "scale(1.06)", opacity: 1 },
                    "&.Mui-focusVisible": {
                      outline: "2px solid",
                      outlineColor: "primary.main",
                      outlineOffset: 2,
                    },
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 800,
                      fontSize: "0.75rem",
                      lineHeight: 1,
                      color: textColor,
                      textShadow: "none",
                      userSelect: "none",
                    }}
                  >
                    {PALETTE_REF_META[ref].short}
                  </Typography>
                  {isSelected && (
                    <Box
                      sx={{
                        position: "absolute",
                        top: -5,
                        right: -5,
                        width: 14,
                        height: 14,
                        borderRadius: "50%",
                        bgcolor:
                          theme.palette.mode === "dark"
                            ? "#ffffff"
                            : "primary.main",
                        color:
                          theme.palette.mode === "dark" ? "#000000" : "#ffffff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.65)",
                        pointerEvents: "none",
                      }}
                    >
                      <CheckIcon sx={{ fontSize: "0.65rem" }} />
                    </Box>
                  )}
                </ButtonBase>
              </Tooltip>
            );
          })}
        </Box>
      )}

      {value && (showPaletteRefs || value !== defaultValue) && (
        <Tooltip
          title={showPaletteRefs ? "Reset to scheme default" : "Reset color"}
        >
          <IconButton
            aria-label={
              showPaletteRefs ? "Reset to scheme default" : "Reset color"
            }
            onClick={onReset}
            sx={{ width: 36, height: 36 }}
          >
            <ClearIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}

      <Popover
        open={isPickerOpen}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        slotProps={{
          backdrop: { sx: { display: "none" } },
          paper: { ref: popoverRef, sx: { p: 1.5, boxShadow: 3 } },
        }}
      >
        <Stack spacing={1} sx={{ width: 240 }}>
          {showPaletteRefs && (
            <Box>
              <Typography
                variant="caption"
                sx={{ color: "text.secondary", display: "block", mb: 0.5 }}
              >
                Theme Color Reference
              </Typography>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "repeat(5, 1fr)",
                  gap: 0.75,
                }}
              >
                {PALETTE_COLOR_REFS.map((ref) => {
                  const isSelected = activeRef === ref;
                  const swatchColor = paletteRefs[ref];
                  return (
                    <Tooltip key={ref} title={PALETTE_REF_META[ref].label}>
                      <ButtonBase
                        type="button"
                        aria-label={PALETTE_REF_META[ref].label}
                        aria-pressed={isSelected}
                        onClick={() => {
                          onChange(ref);
                          setAnchorEl(null);
                        }}
                        sx={{
                          position: "relative",
                          height: 36,
                          borderRadius: 1,
                          backgroundColor: swatchColor,
                          ...(isSelected ? activeRingSx : inactiveRingSx),
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transition:
                            "transform 0.15s ease, opacity 0.15s ease, box-shadow 0.15s ease",
                          "&:hover": { transform: "scale(1.06)", opacity: 1 },
                        }}
                      >
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 800,
                            fontSize: "0.75rem",
                            lineHeight: 1,
                            color: getSwatchTextColor(swatchColor),
                            textShadow: "none",
                            userSelect: "none",
                          }}
                        >
                          {PALETTE_REF_META[ref].short}
                        </Typography>
                        {isSelected && (
                          <Box
                            sx={{
                              position: "absolute",
                              top: -5,
                              right: -5,
                              width: 14,
                              height: 14,
                              borderRadius: "50%",
                              bgcolor:
                                theme.palette.mode === "dark"
                                  ? "#ffffff"
                                  : "primary.main",
                              color:
                                theme.palette.mode === "dark"
                                  ? "#000000"
                                  : "#ffffff",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              boxShadow: "0 1px 3px rgba(0,0,0,0.65)",
                              pointerEvents: "none",
                            }}
                          >
                            <CheckIcon sx={{ fontSize: "0.65rem" }} />
                          </Box>
                        )}
                      </ButtonBase>
                    </Tooltip>
                  );
                })}
              </Box>
            </Box>
          )}
          <Box
            onPointerDown={(e) => e.stopPropagation()}
            sx={{
              "& .react-colorful": { width: "100%", fontFamily: "inherit" },
            }}
          >
            <HexColorPicker color={previewColor} onChange={setPreviewColor} />
          </Box>
          <Box
            component="input"
            type="text"
            value={hexInput}
            onChange={(e) => {
              const val = e.currentTarget.value;
              if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) {
                setHexInput(val);
                if (/^#[0-9A-Fa-f]{6}$/.test(val)) setPreviewColor(val);
              }
            }}
            placeholder="#000000"
            sx={{
              width: "100%",
              px: 1,
              py: 0.75,
              borderRadius: "4px",
              border: "1px solid",
              borderColor: "divider",
              fontFamily: "monospace",
              fontSize: "0.875rem",
              textAlign: "center",
              backgroundColor: "background.paper",
              color: "text.primary",
            }}
          />
          <Button
            size="small"
            variant="contained"
            onClick={() => onChange(previewColor)}
            fullWidth
          >
            Apply
          </Button>
        </Stack>
      </Popover>
    </Box>
  );
});

export interface ColorPickerRowProps {
  label: string;
  value: string;
  isOverridden: boolean;
  onChange: (value: string) => void;
  onReset: () => void;
}

export const ColorPickerRow = React.memo(function ColorPickerRow({
  label,
  value,
  isOverridden,
  onChange,
  onReset,
}: ColorPickerRowProps) {
  const {
    anchorEl,
    setAnchorEl,
    hexInput,
    setHexInput,
    previewColor,
    setPreviewColor,
    isPickerOpen,
    popoverRef,
  } = useColorPickerState(value);

  return (
    <SettingRow label={label}>
      <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
        <Box
          onClick={(e) => {
            e.stopPropagation();
            setAnchorEl(e.currentTarget);
          }}
          sx={{
            width: 40,
            height: 40,
            borderRadius: 1,
            backgroundColor: value,
            border: "2px solid",
            borderColor: "divider",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.2s ease",
            "&:hover": { boxShadow: 2, transform: "scale(1.05)" },
          }}
        />
        {isOverridden && (
          <IconButton
            size="small"
            onClick={onReset}
            title="Reset to theme default"
          >
            <ClearIcon fontSize="small" />
          </IconButton>
        )}

        <Popover
          open={isPickerOpen}
          anchorEl={anchorEl}
          onClose={() => setAnchorEl(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
          transformOrigin={{ vertical: "top", horizontal: "left" }}
          slotProps={{
            backdrop: { sx: { display: "none" } },
            paper: { ref: popoverRef, sx: { p: 1.5, boxShadow: 3 } },
          }}
        >
          <Stack spacing={1} sx={{ width: 240 }}>
            <Box
              onPointerDown={(e) => e.stopPropagation()}
              onPointerMove={(e) => e.stopPropagation()}
              sx={{
                "& .react-colorful": { width: "100%", fontFamily: "inherit" },
                "& .react-colorful__saturation": {
                  borderRadius: "8px 8px 0 0",
                  marginBottom: "8px",
                  height: "160px",
                },
                "& .react-colorful__hue": {
                  borderRadius: "0 0 8px 8px",
                  height: "20px",
                },
                "& .react-colorful__pointer": {
                  width: "16px",
                  height: "16px",
                  borderWidth: "2px",
                },
                "& .react-colorful__last-control": {
                  borderRadius: "0 0 8px 8px",
                },
              }}
            >
              <HexColorPicker color={previewColor} onChange={setPreviewColor} />
            </Box>

            <Box
              component="input"
              type="text"
              value={hexInput}
              onChange={(e) => {
                const val = e.currentTarget.value;
                if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) {
                  setHexInput(val);
                  if (/^#[0-9A-Fa-f]{6}$/.test(val)) setPreviewColor(val);
                }
              }}
              onBlur={(e) => {
                const val = e.currentTarget.value;
                if (!/^#[0-9A-Fa-f]{6}$/.test(val)) {
                  setHexInput(value);
                  setPreviewColor(value);
                }
              }}
              placeholder="#000000"
              sx={{
                width: "100%",
                px: 1,
                py: 0.75,
                borderRadius: "4px",
                border: "1px solid",
                borderColor: "divider",
                fontFamily: "monospace",
                fontSize: "0.875rem",
                textAlign: "center",
                backgroundColor: "background.paper",
                color: "text.primary",
                transition: "border-color 0.2s",
                "&:focus": {
                  outline: "none",
                  borderColor: "primary.main",
                  boxShadow: "0 0 0 2px rgba(0, 0, 0, 0.05)",
                },
              }}
            />

            <Button
              size="small"
              variant="contained"
              onClick={(e) => {
                e.stopPropagation();
                onChange(previewColor);
              }}
              fullWidth
            >
              Apply
            </Button>
          </Stack>
        </Popover>
      </Box>
    </SettingRow>
  );
});
