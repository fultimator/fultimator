import React from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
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

export const TypographyAccordion = React.memo(function TypographyAccordion({
  profileDefaults,
  getAccordionSummarySx,
  tempSliderValues,
  createSliderHandler,
}: AccordionProps) {
  const { setCustomization, ...customization } = useThemeStore(
    useShallow((s) => ({
      textEffectsEnabled: s.customization.textEffectsEnabled,
      textEffectType: s.customization.textEffectType,
      textEffectColor: s.customization.textEffectColor,
      textEffectIntensity: s.customization.textEffectIntensity,
      setCustomization: s.setCustomization,
    })),
  );

  const defaultTextFxOn = Boolean(profileDefaults.textEffectsEnabled);
  const textFxOn = customization.textEffectsEnabled ?? defaultTextFxOn;

  return (
    <Accordion>
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={getAccordionSummarySx("typography")}
      >
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          Typography &amp; Text
        </Typography>
      </AccordionSummary>
      <AccordionDetails sx={{ px: 2, py: 1.5 }}>
        <Stack spacing={1.5}>
          <EnableToggle
            label="Text Shadow / Glow"
            enabled={customization.textEffectsEnabled}
            defaultEnabled={defaultTextFxOn}
            onChange={(val) => setCustomization({ textEffectsEnabled: val })}
            onReset={() => setCustomization({ textEffectsEnabled: null })}
          />

          {textFxOn && (
            <>
              <FormControl fullWidth size="small">
                <InputLabel>Effect Type</InputLabel>
                <Select
                  value={
                    customization.textEffectType ??
                    profileDefaults.textEffectType ??
                    "shadow"
                  }
                  label="Effect Type"
                  onChange={(e) =>
                    setCustomization({
                      textEffectType: e.target.value as
                        "shadow" | "glow" | "outline",
                    })
                  }
                >
                  <MenuItem value="shadow">Shadow</MenuItem>
                  <MenuItem value="glow">Glow</MenuItem>
                  <MenuItem value="outline">Outline</MenuItem>
                </Select>
              </FormControl>

              <Typography variant="caption" sx={{ display: "block", mb: 0.5 }}>
                Effect Color
              </Typography>
              <BevelColorPicker
                value={customization.textEffectColor}
                defaultValue={profileDefaults.textEffectColor ?? null}
                onChange={(val) => setCustomization({ textEffectColor: val })}
                onReset={() => setCustomization({ textEffectColor: null })}
              />

              <SliderControl
                label={
                  <Typography variant="caption" color="text.secondary">
                    Effect Intensity: 0-100%
                  </Typography>
                }
                value={profileDefaults.textEffectIntensity ?? 100}
                customValue={customization.textEffectIntensity}
                tempValue={tempSliderValues.textEffectIntensity}
                min={0}
                max={100}
                step={5}
                marks={[
                  { value: 0, label: "0%" },
                  { value: 100, label: "100%" },
                ]}
                onSliderChange={createSliderHandler("textEffectIntensity")}
                onReset={() => setCustomization({ textEffectIntensity: null })}
                formatValue={(v) => `${v}%`}
              />
            </>
          )}
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
});
