import React from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import { useCustomTheme } from "../../../../../hooks/useCustomTheme";
import { GiDiceEightFacesEight } from "react-icons/gi";
import { MdTune } from "react-icons/md";
import type { RollData } from "../types";
import { t } from "../../../../../translation/translate";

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
              <GiDiceEightFacesEight size={28} />
            </Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontSize: "0.9rem", fontWeight: 700, lineHeight: 1.2 }}
            >
              d{result.sides}
            </Typography>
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

      <Button
        component="div"
        role="presentation"
        tabIndex={-1}
        variant="contained"
        fullWidth
        sx={{ mt: 0.5, gap: 1, pointerEvents: "none" }}
      >
        <Typography
          sx={{
            color: "inherit",
            fontSize: "1.25rem",
            fontWeight: 900,
            lineHeight: 1,
          }}
        >
          {roll.total}
        </Typography>
        <Typography
          sx={{
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            fontWeight: 800,
            color: "inherit",
            fontSize: "1.25rem",
            lineHeight: 1,
          }}
        >
          {t("Total")}
        </Typography>
      </Button>
    </>
  );
};
