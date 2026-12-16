import React from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import { ExpandMore as ExpandMoreIcon } from "@mui/icons-material";
import { useShallow } from "zustand/react/shallow";
import { useThemeStore } from "../../../store/themeStore";
import { BevelColorPicker } from "../pickers/ColorPicker";
import { EnableToggle, SliderControl } from "../controls";
import type { AccordionProps } from "./types";

export const WindowsPanelsAccordion = React.memo(
  function WindowsPanelsAccordion({
    profileDefaults,
    getAccordionSummarySx,
    tempSliderValues,
    createSliderHandler,
  }: AccordionProps) {
    const { setCustomization, ...customization } = useThemeStore(
      useShallow((s) => ({
        panelRadius: s.customization.panelRadius,
        gradientsEnabled: s.customization.gradientsEnabled,
        gradientDirection: s.customization.gradientDirection,
        gradientOpacity: s.customization.gradientOpacity,
        vignetteStrength: s.customization.vignetteStrength,
        bevelBordersEnabled: s.customization.bevelBordersEnabled,
        bevelBorderStyle: s.customization.bevelBorderStyle,
        bevelBorderWidth: s.customization.bevelBorderWidth,
        bevelBorderColor: s.customization.bevelBorderColor,
        bevelBorderShadowColor: s.customization.bevelBorderShadowColor,
        frameEffectsEnabled: s.customization.frameEffectsEnabled,
        frameEffectStyle: s.customization.frameEffectStyle,
        frameEffectColor: s.customization.frameEffectColor,
        frameEffectIntensity: s.customization.frameEffectIntensity,
        setCustomization: s.setCustomization,
      })),
    );

    const defaultGradientsOn = profileDefaults.gradientsEnabled !== false;
    const gradientsOn = customization.gradientsEnabled ?? defaultGradientsOn;

    const defaultBevelOn = Boolean(profileDefaults.bevelBordersEnabled);
    const bevelOn = customization.bevelBordersEnabled ?? defaultBevelOn;
    const effectiveBorderStyle =
      customization.bevelBorderStyle ??
      profileDefaults.bevelBorderStyle ??
      "solid";

    const defaultFrameOn = Boolean(profileDefaults.frameEffectsEnabled);
    const frameOn = customization.frameEffectsEnabled ?? defaultFrameOn;
    const effectiveFrameStyle =
      customization.frameEffectStyle ??
      profileDefaults.frameEffectStyle ??
      "glow";

    return (
      <Accordion>
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          sx={getAccordionSummarySx("windows")}
        >
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            Windows &amp; Panels
          </Typography>
        </AccordionSummary>
        <AccordionDetails sx={{ px: 2, py: 1.5 }}>
          <Stack spacing={1.5}>
            <SliderControl
              label={
                <Typography variant="caption" color="text.secondary">
                  Panel Radius: 0-24px
                </Typography>
              }
              value={profileDefaults.panelRadius ?? 6}
              customValue={customization.panelRadius}
              tempValue={tempSliderValues.panelRadius}
              min={0}
              max={24}
              step={1}
              marks
              onSliderChange={createSliderHandler("panelRadius")}
              onReset={() => setCustomization({ panelRadius: null })}
            />

            <Divider />

            <EnableToggle
              label="Panel Gradients"
              enabled={customization.gradientsEnabled}
              defaultEnabled={defaultGradientsOn}
              onChange={(val) => setCustomization({ gradientsEnabled: val })}
              onReset={() => setCustomization({ gradientsEnabled: null })}
            />

            {gradientsOn && (
              <>
                <SliderControl
                  label={
                    <Typography variant="caption" color="text.secondary">
                      Gradient Direction: 0-360°
                    </Typography>
                  }
                  value={profileDefaults.gradientDirection ?? 180}
                  customValue={customization.gradientDirection}
                  tempValue={tempSliderValues.gradientDirection}
                  min={0}
                  max={360}
                  step={15}
                  marks={[
                    { value: 0, label: "0°" },
                    { value: 180, label: "180°" },
                    { value: 360, label: "360°" },
                  ]}
                  onSliderChange={createSliderHandler("gradientDirection")}
                  onReset={() => setCustomization({ gradientDirection: null })}
                  formatValue={(v) => `${v}°`}
                />

                <SliderControl
                  label={
                    <Typography variant="caption" color="text.secondary">
                      Gradient Opacity: 0-100%
                    </Typography>
                  }
                  value={profileDefaults.gradientOpacity ?? 100}
                  customValue={customization.gradientOpacity}
                  tempValue={tempSliderValues.gradientOpacity}
                  min={0}
                  max={100}
                  step={5}
                  marks={[
                    { value: 0, label: "0%" },
                    { value: 100, label: "100%" },
                  ]}
                  onSliderChange={createSliderHandler("gradientOpacity")}
                  onReset={() => setCustomization({ gradientOpacity: null })}
                  formatValue={(v) => `${v}%`}
                />

                <SliderControl
                  label={
                    <Typography variant="caption" color="text.secondary">
                      Vignette Strength: 0-100%
                    </Typography>
                  }
                  value={profileDefaults.vignetteStrength ?? 0}
                  customValue={customization.vignetteStrength}
                  tempValue={tempSliderValues.vignetteStrength}
                  min={0}
                  max={100}
                  step={5}
                  marks={[
                    { value: 0, label: "0%" },
                    { value: 100, label: "100%" },
                  ]}
                  onSliderChange={createSliderHandler("vignetteStrength")}
                  onReset={() => setCustomization({ vignetteStrength: null })}
                  formatValue={(v) => `${v}%`}
                />
              </>
            )}

            <Divider />

            <EnableToggle
              label="Custom Borders"
              enabled={customization.bevelBordersEnabled}
              defaultEnabled={defaultBevelOn}
              onChange={(val) => setCustomization({ bevelBordersEnabled: val })}
              onReset={() => setCustomization({ bevelBordersEnabled: null })}
            />

            {bevelOn && (
              <>
                <FormControl fullWidth size="small">
                  <InputLabel>Border Style</InputLabel>
                  <Select
                    value={effectiveBorderStyle}
                    label="Border Style"
                    onChange={(e) =>
                      setCustomization({
                        bevelBorderStyle: e.target.value as
                          "solid" | "dashed" | "dotted" | "double" | "bevel",
                      })
                    }
                  >
                    <MenuItem value="solid">Solid</MenuItem>
                    <MenuItem value="bevel">Bevel (2-Tone)</MenuItem>
                    <MenuItem value="dashed">Dashed</MenuItem>
                    <MenuItem value="dotted">Dotted</MenuItem>
                    <MenuItem value="double">Double</MenuItem>
                  </Select>
                </FormControl>

                <SliderControl
                  label={
                    <Typography variant="caption" color="text.secondary">
                      Border Width: 1-4px
                    </Typography>
                  }
                  value={profileDefaults.bevelBorderWidth ?? 2}
                  customValue={customization.bevelBorderWidth}
                  tempValue={tempSliderValues.bevelBorderWidth}
                  min={1}
                  max={4}
                  step={1}
                  marks
                  onSliderChange={createSliderHandler("bevelBorderWidth")}
                  onReset={() => setCustomization({ bevelBorderWidth: null })}
                />

                <Typography
                  variant="caption"
                  sx={{ display: "block", mb: 0.5 }}
                >
                  {effectiveBorderStyle === "bevel"
                    ? "Highlight Color"
                    : "Border Color"}
                </Typography>
                <BevelColorPicker
                  value={customization.bevelBorderColor}
                  onChange={(val) =>
                    setCustomization({ bevelBorderColor: val })
                  }
                  onReset={() => setCustomization({ bevelBorderColor: null })}
                />

                {effectiveBorderStyle === "bevel" && (
                  <>
                    <Typography
                      variant="caption"
                      sx={{ display: "block", mb: 0.5 }}
                    >
                      Shadow Color
                    </Typography>
                    <BevelColorPicker
                      value={customization.bevelBorderShadowColor}
                      onChange={(val) =>
                        setCustomization({ bevelBorderShadowColor: val })
                      }
                      onReset={() =>
                        setCustomization({ bevelBorderShadowColor: null })
                      }
                    />
                  </>
                )}
              </>
            )}

            <Divider />

            <EnableToggle
              label="Frame Effects"
              enabled={customization.frameEffectsEnabled}
              defaultEnabled={defaultFrameOn}
              onChange={(val) => setCustomization({ frameEffectsEnabled: val })}
              onReset={() => setCustomization({ frameEffectsEnabled: null })}
            />

            {frameOn && (
              <>
                <FormControl fullWidth size="small">
                  <InputLabel>Frame Style</InputLabel>
                  <Select
                    value={effectiveFrameStyle}
                    label="Frame Style"
                    onChange={(e) =>
                      setCustomization({
                        frameEffectStyle: e.target.value as "glow" | "metallic",
                      })
                    }
                  >
                    <MenuItem value="glow">Glow</MenuItem>
                    <MenuItem value="metallic">Metallic Rim</MenuItem>
                  </Select>
                </FormControl>

                <Typography
                  variant="caption"
                  sx={{ display: "block", mb: 0.5 }}
                >
                  Frame Color
                </Typography>
                <BevelColorPicker
                  value={customization.frameEffectColor}
                  onChange={(val) =>
                    setCustomization({ frameEffectColor: val })
                  }
                  onReset={() => setCustomization({ frameEffectColor: null })}
                />

                <SliderControl
                  label={
                    <Typography variant="caption" color="text.secondary">
                      Frame Intensity: 0-100%
                    </Typography>
                  }
                  value={profileDefaults.frameEffectIntensity ?? 100}
                  customValue={customization.frameEffectIntensity}
                  tempValue={tempSliderValues.frameEffectIntensity}
                  min={0}
                  max={100}
                  step={5}
                  marks={[
                    { value: 0, label: "0%" },
                    { value: 100, label: "100%" },
                  ]}
                  onSliderChange={createSliderHandler("frameEffectIntensity")}
                  onReset={() =>
                    setCustomization({ frameEffectIntensity: null })
                  }
                  formatValue={(v) => `${v}%`}
                />
              </>
            )}
          </Stack>
        </AccordionDetails>
      </Accordion>
    );
  },
);
