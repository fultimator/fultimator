import React from "react";
import { Table, TableBody, TableRow, TableCell } from "@mui/material";
import { styled } from "@mui/system";
import { useTranslate } from "/src/translation/translate";
import { useCustomTheme } from "/src/hooks/useCustomTheme";
import ReactMarkdown from "/src/components/common/Markdown";

const StyledTableCell = styled(TableCell)({
  padding: "4px 8px",
  fontSize: "0.85rem",
  lineHeight: 1.35,
  verticalAlign: "middle",
  borderBottom: "1px solid rgba(224, 224, 224, 1)",
});

export default function SpellMagichant({ spell }) {
  const { t } = useTranslate();
  const theme = useCustomTheme();
  const isDarkMode = theme.mode === "dark";
  const gradientColor = isDarkMode ? "#1f1f1f" : "#fff";

  const volumes = [
    {
      name: "magichant_volume_low",
      mp: 10,
      target: "magichant_volume_low_target",
    },
    {
      name: "magichant_volume_medium",
      mp: 20,
      target: "magichant_volume_medium_target",
    },
    {
      name: "magichant_volume_high",
      mp: 30,
      target: "magichant_volume_high_target",
    },
  ];

  return (
    <Table
      size="small"
      sx={{
        border: `1px solid color-mix(in srgb, ${theme.primary} 25%, transparent)`,
      }}
    >
      <TableBody>
        {/* Volumes Sub-header */}
        <TableRow sx={{ backgroundColor: theme.secondary }}>
          <StyledTableCell
            sx={{
              color: "white",
              fontWeight: "bold",
              fontSize: "0.75rem",
            }}
          >
            {t("magichant_volume")}
          </StyledTableCell>
          <StyledTableCell
            sx={{
              color: "white",
              fontWeight: "bold",
              fontSize: "0.75rem",
              textAlign: "center",
            }}
          >
            {t("MP")}
          </StyledTableCell>
          <StyledTableCell
            colSpan={2}
            sx={{
              color: "white",
              fontWeight: "bold",
              fontSize: "0.75rem",
            }}
          >
            {t("Target")}
          </StyledTableCell>
        </TableRow>
        {volumes.map((vol, i) => (
          <TableRow
            key={`vol-${i}`}
            sx={{
              backgroundImage:
                i % 2 === 0
                  ? `linear-gradient(to right, ${theme.ternary}, ${gradientColor})`
                  : `linear-gradient(to right, ${gradientColor}, ${gradientColor})`,
            }}
          >
            <StyledTableCell sx={{ fontWeight: "bold" }}>
              {t(vol.name)}
            </StyledTableCell>
            <StyledTableCell sx={{ textAlign: "center" }}>
              {vol.mp}
            </StyledTableCell>
            <StyledTableCell colSpan={2}>{t(vol.target)}</StyledTableCell>
          </TableRow>
        ))}

        {/* Keys Sub-header */}
        <TableRow sx={{ backgroundColor: theme.secondary }}>
          <StyledTableCell
            sx={{
              color: "white",
              fontWeight: "bold",
              fontSize: "0.75rem",
            }}
          >
            {t("magichant_key")}
          </StyledTableCell>
          <StyledTableCell
            sx={{
              color: "white",
              fontWeight: "bold",
              fontSize: "0.75rem",
              textAlign: "center",
            }}
          >
            {t("Type")}
          </StyledTableCell>
          <StyledTableCell
            sx={{
              color: "white",
              fontWeight: "bold",
              fontSize: "0.75rem",
              textAlign: "center",
            }}
          >
            {t("Status")}
          </StyledTableCell>
          <StyledTableCell
            sx={{
              color: "white",
              fontWeight: "bold",
              fontSize: "0.75rem",
              textAlign: "center",
            }}
          >
            {t("Attr/Rec")}
          </StyledTableCell>
        </TableRow>
        {spell.keys?.map((key, i) => (
          <TableRow
            key={`key-${i}`}
            sx={{
              backgroundImage:
                i % 2 === 0
                  ? `linear-gradient(to right, ${theme.ternary}, ${gradientColor})`
                  : `linear-gradient(to right, ${gradientColor}, ${gradientColor})`,
            }}
          >
            <StyledTableCell sx={{ fontWeight: "bold" }}>
              {key.key === "magichant_custom_name"
                ? key.customName
                : t(key.key)}
            </StyledTableCell>
            <StyledTableCell sx={{ textAlign: "center", fontSize: "0.85rem" }}>
              {t(key.type)}
            </StyledTableCell>
            <StyledTableCell sx={{ textAlign: "center", fontSize: "0.85rem" }}>
              {t(key.status)}
            </StyledTableCell>
            <StyledTableCell sx={{ textAlign: "center", fontSize: "0.85rem" }}>
              {t(key.attribute)} / {t(key.recovery)}
            </StyledTableCell>
          </TableRow>
        ))}

        {/* Tones Sub-header */}
        <TableRow sx={{ backgroundColor: theme.secondary }}>
          <StyledTableCell
            colSpan={4}
            sx={{
              color: "white",
              fontWeight: "bold",
              fontSize: "0.75rem",
            }}
          >
            {t("magichant_tone")}
          </StyledTableCell>
        </TableRow>
        {spell.tones?.map((tone, i) => (
          <TableRow
            key={`tone-${i}`}
            sx={{
              backgroundImage:
                i % 2 === 0
                  ? `linear-gradient(to right, ${theme.ternary}, ${gradientColor})`
                  : `linear-gradient(to right, ${gradientColor}, ${gradientColor})`,
            }}
          >
            <StyledTableCell sx={{ fontWeight: "bold" }}>
              {tone.key === "magichant_custom_name"
                ? tone.customName
                : t(tone.key)}
            </StyledTableCell>
            <StyledTableCell colSpan={3} sx={{ fontSize: "0.85rem" }}>
              <ReactMarkdown
                components={{ p: ({ _node, ...props }) => <span {...props} /> }}
              >
                {tone.key === "magichant_custom_name"
                  ? tone.effect
                  : t(tone.effect)}
              </ReactMarkdown>
            </StyledTableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
