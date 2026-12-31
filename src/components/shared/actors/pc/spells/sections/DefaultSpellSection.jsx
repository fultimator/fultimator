import { useState, useEffect } from "react";
import {
  Grid,
  TextField,
  FormControl,
  InputLabel,
  ToggleButton,
  FormControlLabel,
  Switch,
  Tooltip,
  Select,
  MenuItem,
  Autocomplete,
} from "@mui/material";
import { OffensiveSpellIcon } from "/src/components/icons";
import CustomTextarea from "/src/components/common/CustomTextarea";
import attributes from "/src/libs/attributes";
import {
  TARGET_OPTIONS,
  deriveMaxTargetsFromTarget,
} from "/src/forms/rendering/config/itemConfigs/spells/options";

// const DURATION_OPTIONS = ["Scene", "Instantaneous", "Special"];
// const TARGET_OPTIONS = [
//   "Self",
//   "One creature",
//   "Up to two creatures",
//   "Up to three creatures",
//   "Up to four creatures",
//   "Up to five creatures",
//   "One equipped weapon",
//   "Special",
// ];

export default function DefaultSpellSection({ formState, setFormState, t }) {
  const [inputDuration, setInputDuration] = useState(formState.duration || "");
  const [inputTarget, setInputTarget] = useState(
    formState.targetDescription || "",
  );

  useEffect(() => {
    setInputDuration(formState.duration || "");
    setInputTarget(formState.targetDescription || "");
  }, [formState.duration, formState.targetDescription]);

  const handleChange = (field, value) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleDurationChange = (event, newValue) => {
    setInputDuration(newValue);
    handleChange("duration", newValue);
  };

  const duration = [t("Scene"), t("Instantaneous"), t("Special")];
  const targetOptions = TARGET_OPTIONS.map((opt) => ({
    key: opt.value,
    label: t(opt.value),
  }));
  const target = targetOptions.map((opt) => opt.label);

  const handleTargetChange = (event, newValue) => {
    setInputTarget(newValue);
    const matched = targetOptions.find(
      (opt) => opt.label === newValue || opt.key === newValue,
    );
    const derivedMaxTargets = deriveMaxTargetsFromTarget(
      matched?.key ?? newValue,
    );
    setFormState((prev) => ({
      ...prev,
      targetDescription: newValue,
      ...(derivedMaxTargets !== undefined
        ? { maxTargets: derivedMaxTargets }
        : {}),
    }));
  };

  return (
    <Grid container spacing={2}>
      <Grid
        size={{
          xs: 10,
          sm: 9,
        }}
      >
        <TextField
          label={t("Spell Name")}
          variant="outlined"
          fullWidth
          value={formState.name || ""}
          onChange={(e) => handleChange("name", e.target.value)}
          slotProps={{
            htmlInput: { maxLength: 50 },
          }}
        />
      </Grid>
      <Grid
        size={{
          xs: 2,
          sm: 1,
        }}
      >
        <FormControl variant="standard" fullWidth style={{ height: "100%" }}>
          <ToggleButton
            value={formState.isOffensive || false}
            selected={formState.isOffensive}
            onChange={() => handleChange("isOffensive", !formState.isOffensive)}
            aria-label="offensive-toggle"
            style={{
              height: "100%",
            }}
          >
            <OffensiveSpellIcon />
          </ToggleButton>
        </FormControl>
      </Grid>
      <Grid
        size={{
          xs: 6,
          sm: 3,
        }}
        sx={{ display: "flex", alignItems: "center", gap: 1 }}
      >
        <TextField
          type="number"
          label={formState.cost?.perTarget ? t("MP x Target") : t("MP")}
          variant="outlined"
          sx={{ flex: 1 }}
          value={
            formState.cost?.amount === null ||
            formState.cost?.amount === undefined
              ? ""
              : formState.cost.amount.toString()
          }
          onChange={(e) => {
            const value = e.target.value;
            if (
              value === "" ||
              (/^\d+$/.test(value) && +value >= 0 && +value <= 999)
            ) {
              handleChange("cost", {
                ...(formState.cost ?? { resource: "mp", perTarget: true }),
                amount: value === "" ? 0 : parseInt(value, 10),
              });
            }
          }}
          onBlur={(e) => {
            let value = parseInt(e.target.value, 10);
            if (isNaN(value) || value < 0) {
              value = 0;
            } else if (value > 999) {
              value = 999;
            }
            handleChange("cost", {
              ...(formState.cost ?? { resource: "mp", perTarget: true }),
              amount: value,
            });
          }}
        />
        <Tooltip title={t("Cost is per target hit")}>
          <Switch
            size="small"
            checked={formState.cost?.perTarget ?? true}
            onChange={(e) =>
              handleChange("cost", {
                ...(formState.cost ?? { resource: "mp", amount: 0 }),
                perTarget: e.target.checked,
              })
            }
          />
        </Tooltip>
      </Grid>
      <Grid
        size={{
          xs: 6,
          sm: 2,
        }}
      >
        <TextField
          type="number"
          label={t("Max Targets")}
          variant="outlined"
          fullWidth
          value={
            formState.maxTargets === null || formState.maxTargets === undefined
              ? ""
              : formState.maxTargets.toString()
          }
          onChange={(e) => {
            const value = e.target.value;
            if (
              value === "" ||
              (/^\d+$/.test(value) && +value >= 0 && +value <= 999)
            ) {
              handleChange(
                "maxTargets",
                value === "" ? 0 : parseInt(value, 10),
              );
            }
          }}
          onBlur={(e) => {
            let value = parseInt(e.target.value, 10);
            if (isNaN(value) || value < 0) {
              value = 0;
            } else if (value > 999) {
              value = 999;
            }
            handleChange("maxTargets", value);
          }}
        />
      </Grid>
      <Grid
        size={{
          xs: 12,
          sm: 7,
        }}
      >
        <Autocomplete
          id="target-autocomplete"
          options={target}
          value={inputTarget}
          onChange={handleTargetChange}
          onInputChange={(event, newValue) => {
            setInputTarget(newValue);
            handleChange("targetDescription", newValue);
          }}
          freeSolo
          renderInput={(params) => (
            <TextField
              {...params}
              label={t("Target Description")}
              fullWidth
              slotProps={{
                ...params.slotProps,
                htmlInput: { ...params.slotProps.htmlInput, maxLength: 100 },
              }}
            />
          )}
        />
      </Grid>
      <Grid
        size={{
          xs: 12,
          sm: 5,
        }}
      >
        <Autocomplete
          id="duration-autocomplete"
          options={duration}
          value={inputDuration}
          onChange={handleDurationChange}
          onInputChange={(event, newValue) => {
            setInputDuration(newValue);
            handleChange("duration", newValue);
          }}
          freeSolo
          renderInput={(params) => (
            <TextField
              {...params}
              label={t("Duration")}
              fullWidth
              slotProps={{
                ...params.slotProps,
                htmlInput: { ...params.slotProps.htmlInput, maxLength: 50 },
              }}
            />
          )}
        />
      </Grid>
      {formState.isOffensive ? (
        <>
          <Grid
            size={{
              xs: 6,
              sm: 6,
            }}
          >
            <FormControl fullWidth>
              <InputLabel>{t("Attr 1")}</InputLabel>
              <Select
                fullWidth
                label={t("Attr 1")}
                value={formState.accuracy?.attr1 || "dexterity"}
                onChange={(e) =>
                  handleChange("accuracy", {
                    ...(formState.accuracy ?? {
                      attr2: "dexterity",
                      value: 0,
                      defense: "mdef",
                    }),
                    attr1: e.target.value,
                  })
                }
              >
                <MenuItem value={"dexterity"}>
                  {attributes["dexterity"].shortcaps}
                </MenuItem>
                <MenuItem value={"insight"}>
                  {attributes["insight"].shortcaps}
                </MenuItem>
                <MenuItem value={"might"}>
                  {attributes["might"].shortcaps}
                </MenuItem>
                <MenuItem value={"willpower"}>
                  {attributes["willpower"].shortcaps}
                </MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid
            size={{
              xs: 6,
              sm: 6,
            }}
          >
            <FormControl fullWidth>
              <InputLabel>{t("Attr 2")}</InputLabel>
              <Select
                fullWidth
                label={t("Attr 2")}
                value={formState.accuracy?.attr2 || "dexterity"}
                onChange={(e) =>
                  handleChange("accuracy", {
                    ...(formState.accuracy ?? {
                      attr1: "dexterity",
                      value: 0,
                      defense: "mdef",
                    }),
                    attr2: e.target.value,
                  })
                }
              >
                <MenuItem value={"dexterity"}>
                  {attributes["dexterity"].shortcaps}
                </MenuItem>
                <MenuItem value={"insight"}>
                  {attributes["insight"].shortcaps}
                </MenuItem>
                <MenuItem value={"might"}>
                  {attributes["might"].shortcaps}
                </MenuItem>
                <MenuItem value={"willpower"}>
                  {attributes["willpower"].shortcaps}
                </MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </>
      ) : null}
      <Grid
        size={{
          xs: 12,
          sm: 12,
        }}
      >
        <CustomTextarea
          label={t("Description")}
          fullWidth
          value={formState.description || ""}
          onChange={(e) => handleChange("description", e.target.value)}
          maxRows={10}
          maxLength={1500}
        />
      </Grid>
      <Grid
        size={{
          xs: 12,
          sm: 12,
        }}
      >
        <FormControlLabel
          control={
            <Switch
              checked={
                formState.showInPlayerSheet === undefined ||
                formState.showInPlayerSheet ||
                false
              }
              onChange={(e) =>
                handleChange("showInPlayerSheet", e.target.checked)
              }
            />
          }
          label={t("Show in Character Sheet")}
        />
      </Grid>
      <Grid
        size={{
          xs: 12,
          sm: 12,
        }}
      >
        <FormControlLabel
          control={
            <Switch
              checked={formState.isMagisphere || false}
              onChange={(e) => handleChange("isMagisphere", e.target.checked)}
            />
          }
          label={t("Is a Magisphere?")}
        />
      </Grid>
    </Grid>
  );
}
