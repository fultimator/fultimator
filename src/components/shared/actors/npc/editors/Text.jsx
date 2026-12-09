import { Typography } from "@mui/material";
import { Fragment } from "react";
import {
  calcHP,
  calcInit,
  calcMP,
  formatNpcDef,
  formatNpcMDef,
} from "/src/libs/npcs";
import { TypeName } from "/src/components/types";
import { typeList } from "/src/components/typeConstants";
import { ThemedDiamond } from "/src/components/Diamond";

export default function NpcText({ npc }) {
  return (
    <Typography sx={{ border: "1px solid black", p: 1 }}>
      {npc.name} <ThemedDiamond /> {npc.species} lvl {npc.lvl}
      <br />
      {npc.description} <br />
      Typical Traits: {npc.traits}
      <br />
      <br />
      Dex d{npc.attributes.dexterity?.base} · Ins d
      {npc.attributes.insight?.base} · Mig d{npc.attributes.might?.base} · Wip d
      {npc.attributes.willpower?.base} <ThemedDiamond /> HP {calcHP(npc)} · MP{" "}
      {calcMP(npc)} · Init {calcInit(npc)}
      <br />
      Def {formatNpcDef(npc)} · D. Mag {formatNpcMDef(npc)} <ThemedDiamond />{" "}
      {typeList.map((type) => {
        if (!npc.affinities[type]) {
          return null;
        }
        return (
          <Fragment key={type}>
            <TypeName type={type} /> {npc.affinities[type].toUpperCase()} ·{" "}
          </Fragment>
        );
      })}
    </Typography>
  );
}
