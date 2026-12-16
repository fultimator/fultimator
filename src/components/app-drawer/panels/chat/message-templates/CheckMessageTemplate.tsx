import React from "react";
import { Box, Stack, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { alpha } from "../../../../../themes/colorUtils";
import { DieIcon } from "./DieIcon";
import { MdTune } from "react-icons/md";
import type { CheckResult } from "../types";
import Diamond from "../../../../Diamond";
import { t } from "../../../../../translation/translate";

const ATTR_LABEL: Record<string, string> = {
  dex: "DEX",
  ins: "INS",
  mig: "MIG",
  wlp: "WLP",
};

const dieCellSx = {
  display: "flex",
  flexDirection: "column" as const,
  alignItems: "center",
  gap: 0.25,
  px: 0.75,
  py: 0.5,
  borderRadius: 1.25,
  border: "1px solid",
  backgroundColor: "background.default",
  minWidth: 50,
};

const gridSx = {
  px: 0.75,
  py: 0.5,
  display: "grid",
  gridTemplateColumns: "24px max-content max-content 24px",
  justifyContent: "center",
  alignItems: "center",
  gap: 1,
};

interface CheckMessageTemplateProps {
  check: CheckResult;
}

export const CheckMessageTemplate: React.FC<CheckMessageTemplateProps> = ({
  check,
}) => {
  const theme = useTheme();
  const originAction =
    typeof check.additionalData?.originAction === "string"
      ? check.additionalData.originAction
      : undefined;
  const originLabel =
    originAction === "hinder"
      ? t("Hinder")
      : originAction === "study"
        ? t("Study")
        : undefined;
  const isSuccess = check.passed === true && !check.critical && !check.fumble;
  const isFailure = check.passed === false && !check.critical && !check.fumble;
  const accentColor = check.critical
    ? "#ffcc56"
    : check.fumble
      ? "#b087a6"
      : isSuccess
        ? "#91c469"
        : isFailure
          ? "#edb7aa"
          : "primary.main";
  const accentBackgroundImage = check.critical
    ? "linear-gradient(to bottom, #f7c754, #d17f10)"
    : check.fumble
      ? "linear-gradient(to bottom, #b087a6, #15031e)"
      : isSuccess
        ? "linear-gradient(to bottom, #91c469, #228c22)"
        : isFailure
          ? "linear-gradient(to bottom, #d99689, #880012)"
          : `linear-gradient(to bottom, ${alpha(theme.palette.primary.light, 0.72)}, ${alpha(theme.palette.primary.dark, 0.8)})`;

  return (
    <>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ textTransform: "uppercase", letterSpacing: "0.04em" }}
      >
        {t("Attribute Check")}
        {originLabel && (
          <>
            {" "}
            <Diamond color="inherit" /> {originLabel}
          </>
        )}
        {check.intent.difficulty != null && (
          <>
            {" "}
            <Diamond color="inherit" /> {t("DL")} {check.intent.difficulty}
          </>
        )}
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
        {[check.primary, check.secondary].map((die, i) => (
          <Box
            key={i}
            sx={{
              ...dieCellSx,
              borderColor: "divider",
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

        {check.modifierTotal !== 0 && (
          <Box sx={{ ...dieCellSx, borderColor: "divider" }}>
            <Box sx={{ lineHeight: 0 }}>
              <MdTune size={28} />
            </Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 700, lineHeight: 1.2 }}
            >
              {t("Mod")}
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 700, lineHeight: 1 }}>
              {check.modifierTotal > 0
                ? `+${check.modifierTotal}`
                : String(check.modifierTotal)}
            </Typography>
          </Box>
        )}
      </Stack>

      <Box
        sx={{
          mt: 1,
          borderRadius: 1.5,
          border: check.critical
            ? "2px solid"
            : check.fumble
              ? "2px solid"
              : "1px solid",
          borderColor: check.critical
            ? "#ffcc56"
            : check.fumble
              ? "#b087a6"
              : accentColor,
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            ...gridSx,
            backgroundColor: accentColor,
            backgroundImage: accentBackgroundImage,
          }}
        >
          <Box />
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
            }}
          >
            {check.result}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: "primary.contrastText",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              fontWeight: 800,
              fontSize: "0.9rem",
              lineHeight: 1.1,
              textShadow:
                "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000",
            }}
          >
            {check.critical
              ? t("Critical")
              : check.fumble
                ? t("Fumble!")
                : check.passed == null
                  ? t("Result")
                  : check.passed
                    ? t("Success")
                    : t("Failure")}
          </Typography>
          <Box />
        </Box>
      </Box>
    </>
  );
};
