import React from "react";
import { Box, FormControl, Grid, Typography, Slider } from "@mui/material";
import { useTranslate } from "/src/translation/translate";
import SectionCard from "/src/components/shared/actors/common/SectionCard";
import ExplainPlayerAttributes from "/src/components/shared/actors/pc/editors/stats/ExplainPlayerAttributes";
import {
  DexAttributeIcon,
  InsAttributeIcon,
  MigAttributeIcon,
  WlpAttributeIcon,
} from "/src/components/icons";

export default function EditPlayerAttributes({
  player,
  setPlayer,
  isEditMode,
  updateMaxStats,
}) {
  const { t } = useTranslate();

  const onChange = (key) => {
    return (e, value) => {
      setPlayer((prevState) => {
        const newState = { ...prevState };
        newState.attributes = {
          ...newState.attributes,
          [key]: { ...newState.attributes[key], base: value },
        };
        return newState;
      });
      updateMaxStats();
    };
  };

  const attributeList = [
    {
      key: "dexterity",
      label: t("DEX"),
      Icon: DexAttributeIcon,
      min: 6,
      max: 12,
      step: 2,
      marks: true,
    },
    {
      key: "insight",
      label: t("INS"),
      Icon: InsAttributeIcon,
      min: 6,
      max: 12,
      step: 2,
      marks: true,
    },
    {
      key: "might",
      label: t("MIG"),
      Icon: MigAttributeIcon,
      min: 6,
      max: 12,
      step: 2,
      marks: true,
    },
    {
      key: "willpower",
      label: t("WLP"),
      Icon: WlpAttributeIcon,
      min: 6,
      max: 12,
      step: 2,
      marks: [
        { value: 6, label: "d6" },
        { value: 8, label: "d8" },
        { value: 10, label: "d10" },
        { value: 12, label: "d12" },
      ],
    },
  ];

  return (
    <SectionCard title={t("Attributes")}>
      <Box sx={{ p: "15px" }}>
        <Grid container spacing={2}>
          {/* Attributes control */}
          <Grid
            size={{
              xs: 12,
              sm: 6,
            }}
          >
            <Grid container sx={{ pr: 2, pt: 2, pb: 3 }} rowSpacing={2}>
              {attributeList.map(({ Icon, ...attribute }, i) => (
                <Grid
                  container
                  spacing={2}
                  key={i}
                  sx={{ alignItems: "center" }}
                  size={12}
                >
                  <Grid
                    size={{ xs: 3, sm: 4, lg: 3 }}
                    sx={{ display: "flex", alignItems: "center" }}
                  >
                    <Typography
                      variant="h2"
                      component="div"
                      sx={(theme) => ({
                        minWidth: "50px",
                        display: "flex",
                        flexDirection: { xs: "column", sm: "row" },
                        alignItems: "center",
                        gap: { xs: 0.35, sm: 0.75, lg: 1 },
                        lineHeight: 1,
                        fontSize: {
                          sm: "1.2rem",
                          md: "1.3rem",
                          lg: "1.5em",
                        },
                        [theme.breakpoints.down("sm")]: {
                          "& > :last-child": {
                            fontSize: "0.8rem",
                          },
                        },
                      })}
                    >
                      <Icon />
                      <span>{attribute.label}</span>
                    </Typography>
                  </Grid>
                  <Grid
                    size={{ xs: 9, sm: 8, lg: 9 }}
                    sx={{ display: "flex", alignItems: "center" }}
                  >
                    <FormControl variant="standard" fullWidth>
                      <Slider
                        marks={attribute.marks}
                        min={attribute.min}
                        max={attribute.max}
                        step={attribute.step}
                        size="medium"
                        value={player.attributes[attribute.key]?.base}
                        onChange={onChange(attribute.key)}
                        disabled={!isEditMode}
                        sx={{ mb: 0 }}
                      />
                    </FormControl>
                  </Grid>
                </Grid>
              ))}
            </Grid>
          </Grid>
          {/* Attributes Explanation Card */}
          <Grid
            size={{
              xs: 12,
              sm: 6,
            }}
          >
            <ExplainPlayerAttributes />
          </Grid>
        </Grid>
      </Box>
    </SectionCard>
  );
}
