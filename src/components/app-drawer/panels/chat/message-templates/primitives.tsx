import React from "react";
import { Box, Chip, Stack, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { alpha } from "../../../../../themes/colorUtils";
import { DieIcon } from "./DieIcon";
import { ATTR_LABEL } from "./primitives-utils";
import { t } from "../../../../../translation/translate";

const resultGridSx = {
  px: 0.75,
  py: 0.5,
  display: "grid",
  gridTemplateColumns: "24px max-content max-content 24px",
  justifyContent: "center",
  alignItems: "center",
  gap: 1,
};

export function ResultValue({
  children,
  large = false,
}: {
  children: React.ReactNode;
  large?: boolean;
}) {
  return (
    <Typography
      variant="h4"
      sx={{
        fontWeight: 900,
        lineHeight: 1,
        px: 1,
        py: 0.25,
        borderRadius: 1,
        backgroundColor: "background.paper",
        border: "2px solid",
        borderColor: "rgba(255,255,255,0.7)",
        boxShadow: "0 1px 3px rgba(0,0,0,0.35)",
        color: "text.primary",
        textAlign: "center",
        minWidth: "2.2em",
        ...(large && { fontSize: "1.6rem" }),
      }}
    >
      {children}
    </Typography>
  );
}

export function ResultBar({
  value,
  label,
  accentColor = "primary.main",
  backgroundImage,
  action,
  large = false,
  aligned = false,
}: {
  value: React.ReactNode;
  label: React.ReactNode;
  accentColor?: string;
  backgroundImage?: string;
  action?: React.ReactNode;
  large?: boolean;
  aligned?: boolean;
}) {
  const theme = useTheme();
  return (
    <Box
      sx={{
        ...resultGridSx,
        ...(aligned && {
          gridTemplateColumns: "1fr 1fr",
          justifyContent: "stretch",
        }),
        position: "relative",
        backgroundColor: accentColor,
        backgroundImage:
          backgroundImage ??
          `linear-gradient(to bottom, ${alpha(theme.palette.primary.light, 0.95)}, ${alpha(theme.palette.primary.dark, 0.95)})`,
      }}
    >
      {!aligned && <Box />}
      <Box sx={{ justifySelf: aligned ? "end" : "center" }}>
        <ResultValue large={large}>{value}</ResultValue>
      </Box>
      <Typography
        variant="caption"
        sx={{
          color: "primary.contrastText",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          fontWeight: 800,
          fontSize: large ? "1.25rem" : "0.9rem",
          lineHeight: 1.1,
          textShadow:
            "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000",
        }}
      >
        {label}
      </Typography>
      {!aligned && (action ?? <Box />)}
    </Box>
  );
}

export function TagRow({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null;
  return (
    <Stack
      direction="row"
      spacing={0.5}
      sx={{
        mt: 0.5,
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "flex-start",
      }}
    >
      {tags.map((tag, i) => (
        <Chip
          key={`${tag}-${i}`}
          size="small"
          label={t(tag)}
          sx={{
            textTransform: "uppercase",
            height: 22,
            backgroundColor: "background.default",
            border: "1px solid",
            borderColor: "divider",
            color: "text.primary",
          }}
        />
      ))}
    </Stack>
  );
}

export function DiceRow({
  dice,
}: {
  dice: { attribute: string; die: number; result: number }[];
}) {
  return (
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
      {dice.map((die, i) => (
        <Box
          key={i}
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 0.25,
            px: 0.75,
            py: 0.5,
            borderRadius: 1.25,
            border: "1px solid",
            backgroundColor: "background.default",
            borderColor: "divider",
            minWidth: 50,
          }}
        >
          <Box sx={{ lineHeight: 0 }}>
            <DieIcon sides={die.die} />
          </Box>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontWeight: 700, lineHeight: 1.2 }}
          >
            {t(ATTR_LABEL[die.attribute])}
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 700, lineHeight: 1 }}>
            {die.result}
          </Typography>
        </Box>
      ))}
    </Stack>
  );
}

export function BreakdownRow({
  label,
  value,
  signed,
  bold,
}: {
  label: string;
  value: number | string;
  signed?: boolean;
  bold?: boolean;
}) {
  const display =
    typeof value === "number" && signed && value > 0
      ? `+${value}`
      : String(value);
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline",
        gap: 1,
      }}
    >
      <Typography
        variant="body2"
        color={bold ? "text.primary" : "text.secondary"}
        sx={{ fontWeight: bold ? 700 : 400 }}
      >
        {t(label)}
      </Typography>
      <Typography
        variant="body2"
        sx={{
          fontWeight: bold ? 700 : 400,
          color: bold ? "text.primary" : "text.secondary",
        }}
      >
        {display}
      </Typography>
    </Box>
  );
}
