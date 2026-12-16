import React from "react";
import { Typography, Table, TableBody, TableRow, Box } from "@mui/material";
import { OffensiveSpellIcon } from "/src/components/icons";
import attributes from "/src/libs/attributes";
import { CloseBracket, OpenBracket } from "/src/components/Bracket";
import { useTranslate } from "/src/translation/translate";
import { useCustomTheme } from "/src/hooks/useCustomTheme";
import { StyledTableCell } from "/src/components/shared/actors/pc/variants/compact/spells/spellStyled";
import { StyledMarkdown } from "/src/components/shared/actors/pc/variants/compact/spells/StyledSpellComponents";

export default function SpellDefault({
  spellName,
  mp,
  perTarget,
  maxTargets,
  targetDescription,
  duration,
  description,
  isOffensive,
  attr1,
  attr2,
  _isMagisphere,
}) {
  const { t } = useTranslate();
  const theme = useCustomTheme();
  const isDarkMode = theme.mode === "dark";
  const gradientColor = isDarkMode ? "#1f1f1f" : "#fff";

  return (
    <Table
      size="small"
      sx={{
        border: `1px solid color-mix(in srgb, ${theme.primary} 25%, transparent)`,
      }}
    >
      <TableBody>
        <TableRow
          sx={{
            backgroundImage: `linear-gradient(to right, ${theme.ternary}, ${gradientColor})`,
          }}
        >
          <StyledTableCell sx={{ width: "40%" }}>
            <Box
              sx={{
                display: "flex",
                gap: 0.5,
                alignItems: "center",
              }}
            >
              <Typography
                sx={{
                  fontWeight: "bold",
                  fontSize: "0.85rem",
                }}
              >
                {spellName}
              </Typography>
              {isOffensive && (
                <OffensiveSpellIcon sx={{ fontSize: "0.85rem" }} />
              )}
            </Box>
          </StyledTableCell>
          <StyledTableCell align="center" sx={{ width: "15%" }}>
            <Typography sx={{ fontSize: "0.85rem" }}>
              {mp}
              {perTarget && maxTargets !== 1 ? ` × ${t("T")}` : ""}
            </Typography>
          </StyledTableCell>
          <StyledTableCell align="center" sx={{ width: "20%" }}>
            <Typography sx={{ fontSize: "0.85rem" }}>
              {targetDescription}
            </Typography>
          </StyledTableCell>
          <StyledTableCell align="center" sx={{ width: "25%" }}>
            <Typography sx={{ fontSize: "0.85rem" }}>{duration}</Typography>
          </StyledTableCell>
        </TableRow>
        <TableRow>
          <StyledTableCell colSpan={4}>
            <Box sx={{ padding: "4px 0" }}>
              <Typography
                component="div"
                sx={{ fontSize: "0.85rem", marginBottom: 0.5 }}
              >
                <StyledMarkdown
                  allowedElements={["p", "ul", "li", "strong", "em", "mark"]}
                  unwrapDisallowed
                >
                  {description}
                </StyledMarkdown>
              </Typography>
              {isOffensive && (
                <Typography
                  sx={{
                    fontSize: "0.7rem",
                    fontWeight: "bold",
                    marginTop: 0.5,
                  }}
                >
                  {t("Magic Check") + ": "}
                  <strong>
                    <OpenBracket />
                    {t(attributes[attr1]?.shortcaps)}
                    {t(" + ")}
                    {t(attributes[attr2]?.shortcaps)}
                    <CloseBracket />
                  </strong>
                </Typography>
              )}
            </Box>
          </StyledTableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
