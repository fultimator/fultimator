import React from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import { ExpandMore as ExpandMoreIcon } from "@mui/icons-material";
import { useShallow } from "zustand/react/shallow";
import { useThemeStore } from "../../../store/themeStore";
import { EnableToggle, SliderControl } from "../controls";
import type { AccordionProps } from "./types";

export const ButtonsControlsAccordion = React.memo(
  function ButtonsControlsAccordion({
    profileDefaults,
    isEffectProfile,
    getAccordionSummarySx,
    tempSliderValues,
    createSliderHandler,
  }: AccordionProps) {
    const { setCustomization, ...customization } = useThemeStore(
      useShallow((s) => ({
        controlRadius: s.customization.controlRadius,
        buttonUppercase: s.customization.buttonUppercase,
        buttonLetterSpacing: s.customization.buttonLetterSpacing,
        setCustomization: s.setCustomization,
      })),
    );

    return (
      <Accordion>
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          sx={getAccordionSummarySx("controls")}
        >
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            Buttons &amp; Controls
          </Typography>
        </AccordionSummary>
        <AccordionDetails sx={{ px: 2, py: 1.5 }}>
          <Stack spacing={1.5}>
            <SliderControl
              label={
                <Typography variant="caption" color="text.secondary">
                  Control Radius: 0-50px
                </Typography>
              }
              value={profileDefaults.controlRadius ?? 6}
              customValue={customization.controlRadius}
              tempValue={tempSliderValues.controlRadius}
              min={0}
              max={50}
              step={1}
              marks
              onSliderChange={createSliderHandler("controlRadius")}
              onReset={() => setCustomization({ controlRadius: null })}
            />

            <Divider />

            <EnableToggle
              label="Button Uppercase"
              enabled={customization.buttonUppercase}
              defaultEnabled={
                profileDefaults.buttonUppercase ?? isEffectProfile
              }
              onChange={(val) => setCustomization({ buttonUppercase: val })}
              onReset={() => setCustomization({ buttonUppercase: null })}
            />

            <SliderControl
              label={
                <Typography variant="caption" color="text.secondary">
                  Button Letter Spacing: 0-10 (x 0.01em)
                </Typography>
              }
              value={
                profileDefaults.buttonLetterSpacing ?? (isEffectProfile ? 3 : 0)
              }
              customValue={customization.buttonLetterSpacing}
              tempValue={tempSliderValues.buttonLetterSpacing}
              min={0}
              max={10}
              step={1}
              marks={[
                { value: 0, label: "0" },
                { value: 3, label: "3" },
                { value: 10, label: "10" },
              ]}
              onSliderChange={createSliderHandler("buttonLetterSpacing")}
              onReset={() => setCustomization({ buttonLetterSpacing: null })}
            />
          </Stack>
        </AccordionDetails>
      </Accordion>
    );
  },
);
