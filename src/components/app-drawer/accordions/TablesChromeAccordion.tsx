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

export const TablesChromeAccordion = React.memo(function TablesChromeAccordion({
  profileDefaults,
  isDarkMode,
  getAccordionSummarySx,
  tempSliderValues,
  createSliderHandler,
}: AccordionProps) {
  const { setCustomization, ...customization } = useThemeStore(
    useShallow((s) => ({
      tableGridBorders: s.customization.tableGridBorders,
      appBarGradient: s.customization.appBarGradient,
      metallicScrollbars: s.customization.metallicScrollbars,
      backdropOpacity: s.customization.backdropOpacity,
      setCustomization: s.setCustomization,
    })),
  );

  return (
    <Accordion>
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={getAccordionSummarySx("chrome")}
      >
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          Tables &amp; Chrome
        </Typography>
      </AccordionSummary>
      <AccordionDetails sx={{ px: 2, py: 1.5 }}>
        <Stack spacing={1.5}>
          <EnableToggle
            label="Table Grid Borders"
            enabled={customization.tableGridBorders}
            defaultEnabled={Boolean(profileDefaults.tableGridBorders)}
            onChange={(val) => setCustomization({ tableGridBorders: val })}
            onReset={() => setCustomization({ tableGridBorders: null })}
          />

          <EnableToggle
            label="AppBar Gradient"
            enabled={customization.appBarGradient}
            defaultEnabled={Boolean(profileDefaults.appBarGradient)}
            onChange={(val) => setCustomization({ appBarGradient: val })}
            onReset={() => setCustomization({ appBarGradient: null })}
          />

          <EnableToggle
            label="Metallic Scrollbars"
            enabled={customization.metallicScrollbars}
            defaultEnabled={Boolean(profileDefaults.metallicScrollbars)}
            onChange={(val) => setCustomization({ metallicScrollbars: val })}
            onReset={() => setCustomization({ metallicScrollbars: null })}
          />

          <Divider />

          <SliderControl
            label={
              <Typography variant="caption" color="text.secondary">
                Modal Backdrop Opacity: 0-100%
              </Typography>
            }
            value={profileDefaults.backdropOpacity ?? (isDarkMode ? 85 : 75)}
            customValue={customization.backdropOpacity}
            tempValue={tempSliderValues.backdropOpacity}
            min={0}
            max={100}
            step={5}
            marks={[
              { value: 0, label: "0%" },
              { value: 100, label: "100%" },
            ]}
            onSliderChange={createSliderHandler("backdropOpacity")}
            onReset={() => setCustomization({ backdropOpacity: null })}
            formatValue={(v) => `${v}%`}
          />
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
});
