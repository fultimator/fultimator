import {
  Grid,
  FormControl,
  TextField,
  FormLabel,
  BottomNavigation,
  BottomNavigationAction,
  Paper,
  useMediaQuery,
  useTheme,
  Box,
  Chip,
  Typography,
  FormControlLabel,
  Switch,
} from "@mui/material";
import {
  ShieldOutlined,
  HealthAndSafetyOutlined,
  QueryStatsOutlined,
} from "@mui/icons-material";
import { SchemaFieldRenderer } from "/src/forms/rendering/SchemaFieldRenderer";
import { npcFieldConfig } from "/src/forms/rendering/config/actorConfigs/npc";
import { getFreeImmunities } from "/src/forms/rendering/config/actorConfigs/npcSpeciesEffects";
import { useTranslate } from "/src/translation/translate";
import React, { useMemo, useCallback, useState } from "react";
import { sectionHeadingSx } from "/src/components/shared/actors/common/sectionHeadingSx";
import { getNpcDefense, withNpcDefense } from "/src/libs/npcs";

function DefenseOverrideField({
  npc,
  setNpc,
  defenseKey,
  title,
  switchLabel,
  valueLabel,
  bonusLabel,
}) {
  const { bonus, override } = getNpcDefense(npc, defenseKey);
  const isOverridden = override !== undefined;

  return (
    <Grid size={{ xs: 12, sm: 6 }}>
      <Typography
        sx={{
          fontSize: "0.75rem",
          fontWeight: 600,
          textTransform: "uppercase",
          mb: 1,
          color: "text.secondary",
        }}
      >
        {title}
      </Typography>
      <FormControl fullWidth>
        <FormControlLabel
          control={
            <Switch
              checked={isOverridden}
              onChange={(e) => {
                const checked = e.target.checked;
                setNpc((prev) => {
                  const current = getNpcDefense(prev, defenseKey);
                  return withNpcDefense(prev, defenseKey, {
                    bonus: 0,
                    override: checked ? current.bonus : undefined,
                  });
                });
              }}
            />
          }
          label={switchLabel}
        />
      </FormControl>
      <FormControl variant="standard" fullWidth sx={{ mt: 1 }}>
        <TextField
          type="number"
          label={isOverridden ? valueLabel : bonusLabel}
          value={isOverridden ? override : bonus}
          onChange={(e) => {
            const value = parseInt(e.target.value) || 0;
            setNpc((prev) =>
              withNpcDefense(
                prev,
                defenseKey,
                getNpcDefense(prev, defenseKey).override !== undefined
                  ? { override: value }
                  : { bonus: value },
              ),
            );
          }}
        />
      </FormControl>
    </Grid>
  );
}

export default function EditExtra({ npc, setNpc }) {
  const { t } = useTranslate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [mobileTab, setMobileTab] = useState(0);

  const freeImmunities = useMemo(
    () => getFreeImmunities(npc.species || ""),
    [npc.species],
  );

  const speciesImmunityCount = useMemo(
    () => Object.values(freeImmunities).filter(Boolean).length,
    [freeImmunities],
  );

  const totalAllotted = useMemo(
    () => (npc.extra?.statusImmunity || 0) * 2 + speciesImmunityCount,
    [npc.extra?.statusImmunity, speciesImmunityCount],
  );

  const totalPicked = useMemo(
    () => Object.values(npc.immunities || {}).filter(Boolean).length,
    [npc.immunities],
  );

  const handleStatusImmunityChange = useCallback(
    (e) => {
      let value = parseFloat(e.target.value);
      if (isNaN(value)) value = 0;
      value = Math.round(value * 2) / 2;
      if (value < 0) value = 0;
      if (value > 3) value = 3;
      setNpc((prev) => ({
        ...prev,
        extra: { ...prev.extra, statusImmunity: value },
      }));
    },
    [setNpc],
  );

  const toggleSpeciesImmunity = useCallback(
    (status) => {
      setNpc((prev) => {
        const speciesGrants = prev.speciesGrants || {};
        const immunities = { ...speciesGrants.immunities };
        const npcImmunities = { ...prev.immunities };

        if (immunities[status]) {
          delete immunities[status];
          npcImmunities[status] = false;
        } else {
          immunities[status] = true;
          npcImmunities[status] = true;
        }

        return {
          ...prev,
          speciesGrants: {
            ...speciesGrants,
            immunities:
              Object.keys(immunities).length > 0 ? immunities : undefined,
          },
          immunities: npcImmunities,
        };
      });
    },
    [setNpc],
  );

  const immunitiesTwoColumnSx = {
    "& .MuiFormGroup-root": {
      display: "grid",
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
      columnGap: 2,
    },
  };
  const renderImmunities = (gridSx = immunitiesTwoColumnSx) => (
    <Grid container spacing={1.5}>
      {/* Species Immunities Grant */}
      {Object.keys(freeImmunities).length > 0 && (
        <Grid size={12}>
          <Typography sx={{ ...sectionHeadingSx, mb: 1 }}>
            {t("Species Immunities (Free)")}
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
            {Object.entries(freeImmunities).map(([status, isFree]) =>
              isFree ? (
                <Chip
                  key={status}
                  size="small"
                  label={t(
                    status.charAt(0).toUpperCase() + status.slice(1),
                    undefined,
                    true,
                  )}
                  color={npc.immunities?.[status] ? "primary" : "default"}
                  variant={npc.immunities?.[status] ? "filled" : "outlined"}
                  onClick={() => toggleSpeciesImmunity(status)}
                  sx={{ cursor: "pointer" }}
                />
              ) : null,
            )}
          </Box>
        </Grid>
      )}

      {/* Status Immunities */}
      <Grid size={12}>
        <Typography sx={{ ...sectionHeadingSx, mb: 1.5 }}>
          {t("Immunities")}
        </Typography>
        <Grid
          sx={{
            "& > :first-of-type .MuiFormLabel-root": { display: "none" },
            ...gridSx,
          }}
        >
          <SchemaFieldRenderer
            config={npcFieldConfig}
            state={npc}
            onChange={setNpc}
            surface="edit"
            group="immunities"
            cols={2}
            extraProps={{ freeImmunities }}
          />
        </Grid>
      </Grid>

      {/* Overrides */}
      <Grid
        size={12}
        sx={{ borderTop: "1px solid", borderColor: "divider", pt: 1.5 }}
      >
        <Typography
          sx={{
            fontSize: "0.75rem",
            fontWeight: 600,
            textTransform: "uppercase",
            mb: 1.5,
            color: "text.secondary",
          }}
        >
          {t("Overrides")}
        </Typography>
        <FormControl variant="standard" fullWidth>
          <TextField
            type="number"
            slotProps={{
              htmlInput: {
                inputMode: "decimal",
                min: 0,
                max: 3,
                step: 0.5,
              },
              formHelperText: {
                sx: {
                  color:
                    totalPicked > totalAllotted ? "red !important" : "inherit",
                },
              },
            }}
            label={t("Status Effect Immunity")}
            value={npc.extra?.statusImmunity || 0}
            onChange={handleStatusImmunityChange}
            helperText={`${t("Gain 2 Immunities per 1 SP")} - ${t("Total")}: ${totalPicked} / ${totalAllotted}`}
          />
        </FormControl>
      </Grid>
    </Grid>
  );

  const renderDefenses = (gridSx = {}) => (
    <Grid container spacing={1.5}>
      {/* Defenses */}
      <Grid size={12}>
        <Grid
          container
          spacing={1}
          sx={{
            "& > :first-of-type .MuiFormLabel-root": {
              display: "none",
            },
            ...gridSx,
          }}
        >
          <SchemaFieldRenderer
            config={npcFieldConfig}
            state={npc}
            onChange={setNpc}
            surface="edit"
            group="defenses"
            cols={1}
          />
        </Grid>
      </Grid>

      {/* Defense Overrides */}
      <Grid
        size={12}
        sx={{
          borderTop: "1px solid",
          borderColor: "divider",
          pt: 1.5,
        }}
      >
        <Typography
          sx={{
            fontSize: "0.75rem",
            fontWeight: 600,
            textTransform: "uppercase",
            mb: 1,
            color: "text.secondary",
          }}
        >
          {t("Overrides")}
        </Typography>
        <Grid container spacing={1.5}>
          <DefenseOverrideField
            npc={npc}
            setNpc={setNpc}
            defenseKey="def"
            title={t("DEF Override")}
            switchLabel={t("Override DEF")}
            valueLabel={t("DEF Value")}
            bonusLabel={t("DEF Bonus")}
          />
          <DefenseOverrideField
            npc={npc}
            setNpc={setNpc}
            defenseKey="mdef"
            title={t("M.DEF Override")}
            switchLabel={t("Override M.DEF")}
            valueLabel={t("M.DEF Value")}
            bonusLabel={t("M.DEF Bonus")}
          />
        </Grid>
      </Grid>
    </Grid>
  );

  if (isMobile) {
    return (
      <Grid container spacing={1}>
        <Grid size={12}>
          <Paper variant="outlined" sx={{ p: 1 }}>
            <BottomNavigation
              showLabels
              value={mobileTab}
              onChange={(_, newValue) => setMobileTab(newValue)}
              sx={{ mb: 1 }}
            >
              <BottomNavigationAction
                label={t("Defenses")}
                icon={<ShieldOutlined />}
              />
              <BottomNavigationAction
                label={t("Immunities")}
                icon={<HealthAndSafetyOutlined />}
              />
              <BottomNavigationAction
                label={t("Stats")}
                icon={<QueryStatsOutlined />}
              />
            </BottomNavigation>

            {mobileTab === 0 && (
              <Grid container spacing={1}>
                <Grid size={12}>
                  <Typography sx={sectionHeadingSx}>{t("Defenses")}</Typography>
                </Grid>
                <Grid size={12}>
                  {renderDefenses({
                    "& .MuiFormGroup-root": {
                      display: "grid",
                      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                      columnGap: 2,
                      rowGap: 1,
                    },
                  })}
                </Grid>
              </Grid>
            )}

            {mobileTab === 1 && renderImmunities()}

            {mobileTab === 2 && (
              <Grid container spacing={1}>
                <Grid size={12}>
                  <Typography sx={sectionHeadingSx}>{t("Stats")}</Typography>
                </Grid>
                <SchemaFieldRenderer
                  config={npcFieldConfig}
                  state={npc}
                  onChange={setNpc}
                  surface="edit"
                  group="stats"
                  cols={3}
                />
              </Grid>
            )}
          </Paper>
        </Grid>
      </Grid>
    );
  }

  return (
    <Grid container spacing={2}>
      {/* Left column: Defenses + Stats */}
      <Grid size={6}>
        <Grid container spacing={2}>
          {/* Defenses */}
          <Grid size={12}>
            <Paper sx={{ p: 2 }}>
              <Typography sx={{ ...sectionHeadingSx, mb: 1.5 }}>
                {t("Defenses")}
              </Typography>
              {renderDefenses()}
            </Paper>
          </Grid>

          {/* Stats */}
          <Grid size={12}>
            <Paper sx={{ p: 2 }}>
              <Typography sx={{ ...sectionHeadingSx, mb: 1.5 }}>
                {t("Stats")}
              </Typography>
              <Grid container spacing={1}>
                <SchemaFieldRenderer
                  config={npcFieldConfig}
                  state={npc}
                  onChange={setNpc}
                  surface="edit"
                  group="stats"
                  cols={2}
                />
              </Grid>
            </Paper>
          </Grid>
        </Grid>
      </Grid>

      {/* Right column: Immunities & Overrides */}
      <Grid size={6}>
        <Paper sx={{ p: 2 }}>{renderImmunities()}</Paper>
      </Grid>
    </Grid>
  );
}
