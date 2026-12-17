import React, { Fragment } from "react";
import { Grid, Typography } from "@mui/material";
import { useActorCardSetup } from "/src/components/shared/actors/core-utils";
import Diamond, { ThemedDiamond } from "/src/components/Diamond";
import { SpanMarkdown } from "./NpcMarkdown";
import {
  effectChangeParts,
  summarizeEffectChanges,
} from "./editors/effectChangeSummary";

export function EffectChangeSummary({ effect, themed = false }) {
  return effectChangeParts(effect).map((part, i) => (
    <Fragment key={i}>
      {i > 0 && <> {themed ? <ThemedDiamond /> : <Diamond />} </>}
      {part}
    </Fragment>
  ));
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

// Enabled effects with a name, summary, or description; disabled ones are hidden.
function visibleEffects(npc) {
  return asArray(npc.effects).filter((effect) => {
    if (!effect || effect.disabled) return false;
    const summary = summarizeEffectChanges(effect);
    const hasDescription = asArray(effect.behaviors).some(
      (b) => typeof b?.description === "string" && b.description.trim(),
    );
    return Boolean(summary) || hasDescription || Boolean(effect.name);
  });
}

function EffectRow({ effect }) {
  const summary = summarizeEffectChanges(effect);
  const description = asArray(effect.behaviors)
    .map((b) =>
      typeof b?.description === "string" ? b.description.trim() : "",
    )
    .find(Boolean);

  return (
    <Grid sx={{ px: 2, py: 0.5 }} size={12}>
      <Typography component="div">
        <strong>{effect.name}</strong>
        {summary && (
          <>
            {" "}
            <Diamond /> <EffectChangeSummary effect={effect} />
          </>
        )}
        {description && (
          <>
            {" "}
            <Diamond /> <SpanMarkdown>{description}</SpanMarkdown>
          </>
        )}
      </Typography>
    </Grid>
  );
}

export function NpcEffects({ npc, variant = "interactive" }) {
  const { t, background } = useActorCardSetup(variant);
  const effects = visibleEffects(npc);

  if (!npc.settings?.showEffects || effects.length === 0) return null;

  return (
    <Grid container sx={{ pb: 0.75 }}>
      <Grid
        sx={{
          mt: 0,
          px: 2,
          py: 0.3,
          minHeight: 34,
          mb: 0.75,
          display: "flex",
          alignItems: "center",
          background,
        }}
        size={12}
      >
        <Typography
          sx={{
            color: "white.main",
            fontFamily: "Antonio",
            fontSize: "1.1rem",
            lineHeight: 1,
            fontWeight: "medium",
            textTransform: "uppercase",
          }}
        >
          {t("effects")}
        </Typography>
      </Grid>
      {effects.map((effect, i) => (
        <EffectRow key={effect.id ?? i} effect={effect} />
      ))}
    </Grid>
  );
}
