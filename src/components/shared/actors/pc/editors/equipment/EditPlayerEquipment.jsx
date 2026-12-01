import React from "react";
import { Box } from "@mui/material";
import { useTranslate } from "/src/translation/translate";
import CardLoadout from "/src/components/shared/actors/pc/playerSheet/CardLoadout";
import PcEquipment from "/src/components/shared/actors/common/PcEquipment";
import SphereInventory from "/src/components/shared/actors/pc/editors/equipment/technospheres/SphereInventory";

export default function EditPlayerEquipment({ player, setPlayer, isEditMode }) {
  const _t = useTranslate();
  const isTechnospheres =
    player?.settings?.optionalRules?.technospheres ?? false;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
      <CardLoadout
        player={player}
        setPlayer={setPlayer}
        isEditMode={isEditMode}
        isOwner={isEditMode}
        showHeader
        showSideDivider
        showSupportColumn={false}
      />
      <PcEquipment
        player={player}
        setPlayer={setPlayer}
        isEditMode={isEditMode}
        compact={false}
        showSectionCard
      />

      {isTechnospheres && (
        <SphereInventory
          player={player}
          setPlayer={setPlayer}
          isEditMode={isEditMode}
          advancement={player?.settings?.advancement ?? false}
        />
      )}
    </Box>
  );
}
