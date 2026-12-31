import { useState } from "react";
import { Divider, Grid, Typography } from "@mui/material";
import { SharedProjectCard, SharedRitualCard } from "../shared/items";
import AddToCompendiumButton from "./AddToCompendiumButton";
import { useTranslate } from "../../translation/translate";
import { TabbedSchemaFormRenderer } from "../../forms/rendering/TabbedSchemaFormRenderer";
import { createDefaultStateFromFields } from "../../forms/registry/helpers";
import { calculateRitualStats } from "../../forms/schema/itemSchemas/ritual";
import { calculateProjectStats } from "../../forms/schema/itemSchemas/project";
import {
  ritualFieldConfig,
  ritualGroupLabels,
  ritualTabs,
} from "../../forms/rendering/config/itemConfigs/ritual";
import {
  projectFieldConfig,
  projectGroupLabels,
  projectTabs,
} from "../../forms/rendering/config/itemConfigs/project";

function stripImportedMeta(item) {
  if (!item || typeof item !== "object") return {};
  const out = {};
  for (const [key, value] of Object.entries(item)) {
    if (key.startsWith("_") || key === "dataType") continue;
    out[key] = value;
  }
  return out;
}

export function RitualPanel({ PanelLayout, openImport }) {
  const { t } = useTranslate();
  const buildState = () => createDefaultStateFromFields(ritualFieldConfig);
  const [formState, setFormState] = useState(buildState);

  const applyImported = (item) => {
    if (!item || typeof item !== "object") return;
    if (
      item.dataType &&
      item.dataType !== "ritual" &&
      item.dataType !== "rituals"
    ) {
      return;
    }
    setFormState({ ...buildState(), ...stripImportedMeta(item) });
  };

  const handleBrowse = openImport
    ? () => openImport("rituals", applyImported)
    : undefined;

  const handleClear = () => setFormState(buildState());

  const dlReduction = Number(formState.dlReduction) || 0;
  const { pm, dl, clock } = calculateRitualStats({
    power: formState.power,
    area: formState.area,
    ingredient: Boolean(formState.ingredient),
    itemHeld: Boolean(formState.itemHeld),
    dlReduction,
    fastRitual: Boolean(formState.fastRitual),
  });

  const name = String(formState.name ?? "").trim();
  const data = {
    ...formState,
    fuid: formState.fuid || undefined,
    name: name || t("Custom Ritual"),
    dlReduction,
    pm,
    dl,
    clock,
    notes: [
      `${t("Area")}: ${t(formState.area || "individual")}`,
      formState.ingredient ? t("Using special ingredient") : null,
      formState.itemHeld ? `${t("Override DL")}: -${dlReduction}` : null,
      formState.fastRitual ? t("Fast Ritual") : null,
    ]
      .filter(Boolean)
      .join(" • "),
  };

  return (
    <PanelLayout
      data={data}
      itemName={name || t("Custom Ritual")}
      exportDataType="rituals"
      onImportFromCompendium={handleBrowse}
      onUploadJson={applyImported}
      onClear={handleClear}
      addButton={<AddToCompendiumButton itemType="ritual" data={data} />}
      formContent={
        <>
          <TabbedSchemaFormRenderer
            tabs={ritualTabs}
            config={ritualFieldConfig}
            groupLabels={ritualGroupLabels}
            state={formState}
            onChange={setFormState}
            surface="edit"
            cols={2}
            extraProps={{
              name,
              onBrowse: handleBrowse,
            }}
          />
          <Divider sx={{ my: 1.5 }} />
          <Grid container spacing={1}>
            <Grid size={4}>
              <Typography sx={{ fontWeight: "bold" }}>
                {pm} {t("MP")}
              </Typography>
            </Grid>
            <Grid size={4}>
              <Typography sx={{ fontWeight: "bold" }}>
                {dl} {t("DL")}
              </Typography>
            </Grid>
            <Grid size={4}>
              <Typography sx={{ fontWeight: "bold" }}>
                {t("Clock")} {clock}
              </Typography>
            </Grid>
          </Grid>
        </>
      }
      previewContent={
        <SharedRitualCard
          item={data}
          variant="print"
          showImageToggle
          imageMode="slot"
        />
      }
    />
  );
}

export function ProjectPanel({ PanelLayout, openImport }) {
  const { t } = useTranslate();
  const buildState = () => createDefaultStateFromFields(projectFieldConfig);
  const [formState, setFormState] = useState(buildState);

  const applyImported = (item) => {
    if (!item || typeof item !== "object") return;
    if (
      item.dataType &&
      item.dataType !== "project" &&
      item.dataType !== "projects"
    ) {
      return;
    }
    setFormState({ ...buildState(), ...stripImportedMeta(item) });
  };

  const handleBrowse = openImport
    ? () => openImport("projects", applyImported)
    : undefined;

  const handleClear = () => setFormState(buildState());

  const tinkerers = Number(formState.tinkerers) || 0;
  const helpers = Number(formState.helpers) || 0;
  const visionary = Number(formState.visionary) || 0;
  const { cost, progress, progressPerDay, days } = calculateProjectStats({
    power: formState.power,
    area: formState.area,
    uses: formState.uses,
    defect: Boolean(formState.defect),
    tinkerers,
    helpers,
    visionary,
  });

  const name = String(formState.name ?? "").trim();
  const data = {
    ...formState,
    fuid: formState.fuid || undefined,
    name: name || t("Custom Project"),
    tinkerers,
    helpers,
    visionary,
    cost,
    progress,
    progressPerDay,
    days,
    notes: [
      `${t("Area")}: ${t(formState.area || "individual")}`,
      `${t("Uses")}: ${t(formState.uses || "consumable")}`,
      formState.defect ? t("Has terrible flaw") : null,
      `${t("Crew")}: ${tinkerers} ${t("Tinkerers")}, ${helpers} ${t("Helpers")}, ${visionary} ${t("Visionary")}`,
      `${t("progress per day")}: ${progressPerDay}`,
    ]
      .filter(Boolean)
      .join(" • "),
  };

  return (
    <PanelLayout
      data={data}
      itemName={name || t("Custom Project")}
      exportDataType="projects"
      onImportFromCompendium={handleBrowse}
      onUploadJson={applyImported}
      onClear={handleClear}
      addButton={<AddToCompendiumButton itemType="project" data={data} />}
      formContent={
        <>
          <TabbedSchemaFormRenderer
            tabs={projectTabs}
            config={projectFieldConfig}
            groupLabels={projectGroupLabels}
            state={formState}
            onChange={setFormState}
            surface="edit"
            cols={2}
            extraProps={{
              name,
              onBrowse: handleBrowse,
            }}
          />
          <Divider sx={{ my: 1.5 }} />
          <Grid container spacing={1}>
            <Grid size={4}>
              <Typography sx={{ fontWeight: "bold" }}>
                {cost} {t("Zenit")}
              </Typography>
              {visionary > 0 && (
                <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                  {visionary * 100} {t("Cost covered by Visionary")}
                </Typography>
              )}
            </Grid>
            <Grid size={4}>
              <Typography sx={{ fontWeight: "bold" }}>
                {progress} {t("Progress")}
              </Typography>
            </Grid>
            <Grid size={4}>
              {days < 1 ? (
                <Typography sx={{ fontWeight: "bold" }}>
                  {t("Number of days")} {days}
                </Typography>
              ) : (
                <Typography sx={{ fontWeight: "bold" }}>
                  {progressPerDay} {t("progress per day")}/ {days} {t("days")}
                </Typography>
              )}
            </Grid>
          </Grid>
        </>
      }
      previewContent={
        <SharedProjectCard
          item={data}
          variant="print"
          showImageToggle
          imageMode="slot"
        />
      }
    />
  );
}
