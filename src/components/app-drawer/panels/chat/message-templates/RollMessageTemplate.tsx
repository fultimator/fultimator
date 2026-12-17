import React from "react";
import { Box, Stack, Typography } from "@mui/material";
import { useCustomTheme } from "../../../../../hooks/useCustomTheme";
import { DieIcon } from "./DieIcon";
import { MdTune } from "react-icons/md";
import type { RollData } from "../types";
import { t } from "../../../../../translation/translate";
import { ResultBar } from "./primitives";
import { RESULT_ACCENTS, getCheckOutcome } from "./primitives-utils";

const dieCellSx = {
  display: "flex",
  flexDirection: "column" as const,
  alignItems: "center",
  gap: 0.25,
  px: 0.75,
  py: 0.5,
  border: "1px solid",
  borderColor: "divider",
  backgroundColor: "background.default",
  minWidth: 50,
};

interface RollMessageTemplateProps {
  roll: RollData;
}

export const RollMessageTemplate: React.FC<RollMessageTemplateProps> = ({
  roll,
}) => {
  const { panelRadius } = useCustomTheme();
  const cellSx = { ...dieCellSx, borderRadius: `${panelRadius}px` };
  const isPercentile = roll.results.some((result) => result.sides === 100);
  const outcome = isPercentile
    ? null
    : getCheckOutcome(roll.results.map((result) => result.value));
  const accent = outcome ? RESULT_ACCENTS[outcome] : null;

  return (
    <>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ textTransform: "uppercase", letterSpacing: "0.04em" }}
      >
        {t("Roll Check")}
      </Typography>
      <Stack
        direction="row"
        spacing={1}
        sx={{
          mt: 0.5,
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {roll.results.map((result, index) => (
          <Box key={`${result.sides}-${result.value}-${index}`} sx={cellSx}>
            <Box sx={{ p: 0.25, lineHeight: 0 }}>
              <DieIcon sides={result.sides} />
            </Box>
            <Typography
              sx={{ fontSize: "1.25rem", fontWeight: 700, lineHeight: 1 }}
            >
              {result.value}
            </Typography>
          </Box>
        ))}
        {roll.modifier !== 0 && (
          <Box sx={cellSx}>
            <Box sx={{ p: 0.25, lineHeight: 0 }}>
              <MdTune size={28} />
            </Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontSize: "0.9rem", fontWeight: 700, lineHeight: 1.2 }}
            >
              {t("Mod")}
            </Typography>
            <Typography
              sx={{ fontSize: "1.25rem", fontWeight: 700, lineHeight: 1 }}
            >
              {roll.modifier > 0 ? `+${roll.modifier}` : roll.modifier}
            </Typography>
          </Box>
        )}
      </Stack>

      <Box
        sx={{
          mt: 0.5,
          borderRadius: 1.5,
          border: accent ? "2px solid" : "1px solid",
          borderColor: accent?.borderColor ?? "primary.main",
          overflow: "hidden",
        }}
      >
        <ResultBar
          value={roll.total}
          label={
            outcome === "critical"
              ? t("Critical")
              : outcome === "fumble"
                ? t("Fumble!")
                : t("Total")
          }
          backgroundImage={accent?.backgroundImage}
          aligned
        />
      </Box>
    </>
  );
};
