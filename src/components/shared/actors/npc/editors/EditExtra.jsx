import {
  QA_BASIC_SPELLS_MP_ORIGIN,
  QA_ROLE_HP_ORIGIN,
  qaEffectAmount,
} from "/src/libs/quickAssembly/effects";
import {
  Grid,
  TextField,
  Box,
  Chip,
  Typography,
  FormControlLabel,
  Switch,
} from "@mui/material";
import { Check } from "@mui/icons-material";
import { SchemaFieldRenderer } from "/src/forms/rendering/SchemaFieldRenderer";
import { npcFieldConfig } from "/src/forms/rendering/config/actorConfigs/npc";
import { getFreeImmunities } from "/src/forms/rendering/config/actorConfigs/npcSpeciesEffects";
import { useTranslate } from "/src/translation/translate";
import { useCustomTheme } from "/src/hooks/useCustomTheme";
import { ThemedDiamond } from "/src/components/Diamond";
import React, { useMemo, useCallback } from "react";
import {
  calcDef,
  calcMDef,
  calcUsedSkillsFromExtraHP,
  calcUsedSkillsFromExtraMP,
  calcUsedSkillsFromExtraInit,
  calcUsedSkillsFromExtraPrecision,
  calcUsedSkillsFromExtraMagic,
  calcUsedSkillsFromEquip,
  calcUsedSkillsFromExtraDefs,
  formatNpcDef,
  formatNpcMDef,
  getNpcDefense,
  withNpcDefense,
} from "/src/libs/npcs";

const pickFields = (keys, overrides = {}) =>
  keys.map((key) => ({
    ...npcFieldConfig.find((f) => f.key === key),
    ...overrides,
  }));

const DEFENSE_RADIO_FIELDS = pickFields(["derived"], { gridSize: 12 });
const EQUIPMENT_FIELDS = pickFields(["armor", "shield"], { gridSize: 6 });
const EXTRA_FIELDS = pickFields(
  ["resources.hp.bonus", "resources.mp.bonus", "derived.init.bonus"],
  { gridSize: 4, fullWidth: false },
);

const FEATURE_CHIPS = [
  { key: "init", amount: 4, labelKey: "Initiative" },
  { key: "precision", amount: 3, labelKey: "Accuracy" },
  { key: "magic", amount: 3, labelKey: "Magic Check" },
];

const formatSp = (value) => Math.round(value * 100) / 100;

const SECTION_TITLE_SX = {
  fontFamily: "Antonio",
  fontWeight: 800,
  fontSize: "1rem",
  textTransform: "uppercase",
  lineHeight: 1,
};

const GROUP_LABEL_SX = {
  fontWeight: "bold",
  textTransform: "uppercase",
  fontSize: "0.75rem",
  letterSpacing: "0.05em",
};

function Section({ title, summary, children }) {
  const theme = useCustomTheme();
  const headerBackground =
    theme.mode === "dark"
      ? `linear-gradient(to right, ${theme.primary}, ${theme.quaternary})`
      : `linear-gradient(to right, ${theme.ternary}, transparent)`;
  return (
    <Box
      sx={{
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 1.5,
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
          px: 1.5,
          minHeight: 40,
          background: headerBackground,
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Typography sx={SECTION_TITLE_SX}>{title}</Typography>
        {summary !== undefined && (
          <Typography
            variant="body2"
            component="div"
            sx={{
              color: "text.secondary",
              fontWeight: "bold",
              lineHeight: 1,
              display: "flex",
              alignItems: "center",
              gap: 0.5,
            }}
          >
            {summary}
          </Typography>
        )}
      </Box>
      <Box
        sx={{
          px: 1.5,
          pb: 1.25,
          "& > .npc-extra-row + .npc-extra-row": {
            borderTop: "1px solid",
            borderColor: "divider",
          },
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

function Row({ label, hint, children }) {
  return (
    <Box
      className="npc-extra-row"
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", sm: "112px minmax(0, 1fr)" },
        alignItems: "center",
        columnGap: 1.5,
        rowGap: 1,
        py: 1,
      }}
    >
      {(label || hint) && (
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "row", sm: "column" },
            alignItems: { xs: "baseline", sm: "flex-start" },
            justifyContent: "space-between",
            gap: { xs: 1, sm: 0.25 },
          }}
        >
          {label && (
            <Typography variant="subtitle2" sx={GROUP_LABEL_SX}>
              {label}
            </Typography>
          )}
          {hint && (
            <Typography
              variant="caption"
              sx={{ color: "text.secondary", lineHeight: 1.3 }}
            >
              {hint}
            </Typography>
          )}
        </Box>
      )}
      <Box sx={{ minWidth: 0 }}>{children}</Box>
    </Box>
  );
}

function OverrideControls({ npc, setNpc }) {
  const { t } = useTranslate();
  const defenses = [
    { key: "def", label: t("DEF"), valueLabel: t("DEF Value"), calc: calcDef },
    {
      key: "mdef",
      label: t("M.DEF"),
      valueLabel: t("M.DEF Value"),
      calc: calcMDef,
    },
  ].map((d) => ({ ...d, override: getNpcDefense(npc, d.key).override }));

  const setOverride = (defenseKey, override) =>
    setNpc((prev) => withNpcDefense(prev, defenseKey, { override }));

  return (
    <Row label={t("Override")}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          alignItems: "start",
          gap: 1,
        }}
      >
        {defenses.map((d) => {
          const on = d.override !== undefined;
          return (
            <Box
              key={d.key}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                flexWrap: "wrap",
                minHeight: 40,
                minWidth: 0,
              }}
            >
              <FormControlLabel
                sx={{ mx: 0, gap: 0.5, flexShrink: 0 }}
                control={
                  <Switch
                    size="small"
                    checked={on}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setNpc((prev) =>
                        withNpcDefense(prev, d.key, {
                          override: checked ? d.calc(prev) : undefined,
                        }),
                      );
                    }}
                  />
                }
                label={d.label}
              />
              {on && (
                <TextField
                  type="number"
                  size="small"
                  value={d.override}
                  slotProps={{ htmlInput: { "aria-label": d.valueLabel } }}
                  onChange={(e) =>
                    setOverride(d.key, parseInt(e.target.value) || 0)
                  }
                  sx={{ flex: "1 1 64px", minWidth: 64 }}
                />
              )}
            </Box>
          );
        })}
      </Box>
    </Row>
  );
}

export default function EditExtra({ npc, setNpc }) {
  const { t } = useTranslate();
  const isDark = useCustomTheme().mode === "dark";

  const freeImmunities = useMemo(
    () => getFreeImmunities(npc.species || ""),
    [npc.species],
  );

  const speciesImmunityCount = useMemo(
    () => Object.values(freeImmunities).filter(Boolean).length,
    [freeImmunities],
  );

  const totalAllotted =
    (npc.extra?.statusImmunity || 0) * 2 + speciesImmunityCount;
  const totalPicked = Object.values(npc.immunities || {}).filter(
    Boolean,
  ).length;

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

  const isFeatureOn = (key) =>
    !!(npc.features?.[key]?.enabled ?? npc.extra?.[key]);

  const toggleFeature = (key) =>
    setNpc((prev) => {
      const enabled = !(prev.features?.[key]?.enabled ?? prev.extra?.[key]);
      const next = {
        ...prev,
        features: {
          ...prev.features,
          [key]: { ...prev.features?.[key], enabled },
        },
      };
      if (prev.extra && key in prev.extra) {
        const { [key]: _legacy, ...rest } = prev.extra;
        if (Object.keys(rest).length > 0) next.extra = rest;
        else delete next.extra;
      }
      return next;
    });

  const isQuickAssembly = !!npc.role && npc.role !== "custom";
  const hasEquipment =
    (npc.armor?.cost ?? 0) !== 0 || (npc.shield?.cost ?? 0) !== 0;
  const isEquipmentFree =
    !isQuickAssembly &&
    (npc.species === "Humanoid" || npc.species === "Variant Humanoid");
  const defenseSummary = (
    <>
      {t("DEF")} {formatNpcDef(npc)} <ThemedDiamond /> {t("M.DEF")}{" "}
      {formatNpcMDef(npc)}
    </>
  );

  const hpCost = calcUsedSkillsFromExtraHP(npc);
  const mpCost = calcUsedSkillsFromExtraMP(npc);
  const featureCost =
    calcUsedSkillsFromExtraInit(npc) +
    calcUsedSkillsFromExtraPrecision(npc) +
    calcUsedSkillsFromExtraMagic(npc);
  const skillsCost = formatSp(hpCost + mpCost + featureCost);
  const spCost = (value) => `${t("SP Cost:")} ${formatSp(value)}`;
  const defenseCost = calcUsedSkillsFromExtraDefs(npc);
  const roleGrants =
    npc.role && npc.role !== "custom" ? (npc.qaGrants ?? {}) : {};
  const withFree = (hint, amount) =>
    amount > 0 ? `${hint} (+${amount} ${t("Free")})` : hint;
  const freeDefense =
    roleGrants.def > 0 || roleGrants.mdef > 0
      ? `+${roleGrants.def ?? 0}/+${roleGrants.mdef ?? 0}`
      : "";

  return (
    <Box sx={{ display: "grid", gap: 1.25 }}>
      <Section title={t("Defenses")} summary={defenseSummary}>
        {(!isQuickAssembly || hasEquipment) && (
          <Row
            label={t("Equipment")}
            hint={
              isEquipmentFree ? t("Free") : spCost(calcUsedSkillsFromEquip(npc))
            }
          >
            <Grid container spacing={1}>
              <SchemaFieldRenderer
                config={EQUIPMENT_FIELDS}
                state={npc}
                onChange={setNpc}
                surface="edit"
              />
              {isQuickAssembly && (
                <Grid size={12}>
                  <Typography variant="caption" color="warning.main">
                    {t("role_qa_no_equipment")}
                  </Typography>
                </Grid>
              )}
            </Grid>
          </Row>
        )}
        <Row
          label={t("Improved Defenses")}
          hint={
            freeDefense
              ? `${spCost(defenseCost)} (${freeDefense} ${t("Free")})`
              : spCost(defenseCost)
          }
        >
          <Grid container>
            <SchemaFieldRenderer
              config={DEFENSE_RADIO_FIELDS}
              state={npc}
              onChange={setNpc}
              surface="edit"
            />
          </Grid>
        </Row>
        <OverrideControls npc={npc} setNpc={setNpc} />
      </Section>

      <Section title={t("Skills")} summary={spCost(skillsCost)}>
        <Row label={t("Extra")}>
          <Grid container spacing={1}>
            <SchemaFieldRenderer
              config={EXTRA_FIELDS}
              state={npc}
              onChange={setNpc}
              surface="edit"
            />
            {[
              withFree(
                spCost(hpCost),
                qaEffectAmount(npc, QA_ROLE_HP_ORIGIN, "hp"),
              ),
              withFree(
                spCost(mpCost),
                qaEffectAmount(npc, QA_BASIC_SPELLS_MP_ORIGIN, "mp"),
              ),
              t("Free"),
            ].map((hint, i) => (
              <Grid key={i} size={4} sx={{ mt: -0.5 }}>
                <Typography
                  variant="caption"
                  sx={{ color: "text.secondary", pl: 0.25 }}
                >
                  {hint}
                </Typography>
              </Grid>
            ))}
          </Grid>
        </Row>
        <Row label={t("Bonuses")} hint={spCost(featureCost)}>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {FEATURE_CHIPS.map(({ key, amount, labelKey }) => {
              const on = isFeatureOn(key);
              return (
                <Chip
                  key={key}
                  label={`+${amount} ${t(labelKey)}`}
                  color="primary"
                  variant={on ? "filled" : "outlined"}
                  icon={on ? <Check fontSize="small" /> : undefined}
                  onClick={() => toggleFeature(key)}
                  sx={
                    !on && isDark
                      ? { color: "text.primary", borderColor: "text.secondary" }
                      : undefined
                  }
                />
              );
            })}
          </Box>
        </Row>
      </Section>

      <Section
        title={t("Immunities")}
        summary={`${t("Total")}: ${totalPicked} / ${totalAllotted}`}
      >
        {Object.keys(freeImmunities).length > 0 && (
          <Row label={t("Species Immunities (Free)")}>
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
                  />
                ) : null,
              )}
            </Box>
          </Row>
        )}
        <Box
          className="npc-extra-row"
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "112px minmax(0, 1fr)" },
            alignItems: "center",
            columnGap: 1.5,
            rowGap: 1,
            py: 1,
          }}
        >
          <Box>
            <TextField
              type="number"
              size="small"
              fullWidth
              label={t("Slots")}
              value={npc.extra?.statusImmunity || 0}
              onChange={handleStatusImmunityChange}
              slotProps={{
                htmlInput: { inputMode: "decimal", min: 0, max: 3, step: 0.5 },
              }}
              sx={{ mt: 0.75 }}
            />
            <Typography
              variant="caption"
              component="div"
              sx={{
                mt: 0.5,
                lineHeight: 1.3,
                color:
                  totalPicked > totalAllotted ? "error.main" : "text.secondary",
              }}
            >
              {t("Gain 2 Immunities per 1 SP")}
            </Typography>
          </Box>
          <Box
            sx={{
              minWidth: 0,
              "& .MuiFormGroup-root > .MuiFormLabel-root": { display: "none" },
              "& .MuiFormGroup-root": {
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                columnGap: 1,
              },
              "& .MuiFormControlLabel-root": { mr: 0, minWidth: 0 },
              "& .MuiCheckbox-root": { p: { xs: 0.75, sm: 1 } },
            }}
          >
            <Grid container>
              <SchemaFieldRenderer
                config={npcFieldConfig}
                state={npc}
                onChange={setNpc}
                surface="edit"
                group="immunities"
                cols={1}
                extraProps={{ freeImmunities }}
              />
            </Grid>
          </Box>
        </Box>
      </Section>
    </Box>
  );
}
