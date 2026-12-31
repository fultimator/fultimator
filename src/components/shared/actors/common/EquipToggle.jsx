import React, { useState } from "react";
import { Box, IconButton, Menu, MenuItem, Tooltip } from "@mui/material";
import { alpha } from "../../../../themes/colorUtils";
import {
  CheckCircle,
  Error as ErrorIcon,
  RadioButtonUnchecked,
} from "@mui/icons-material";

export default function EquipToggle({
  equipped,
  slotLabel,
  disabled = false,
  notProficient = false,
  chooseSlot = false,
  onToggle,
  onEquipToSlot,
  t,
}) {
  const [anchorEl, setAnchorEl] = useState(null);
  const opensSlotMenu = chooseSlot && !equipped;

  const title = equipped
    ? `${t("Unequip")}${slotLabel && slotLabel !== "E" ? ` (${slotLabel})` : ""}`
    : notProficient
      ? t("Not proficient with this martial item")
      : t("Equip");

  const Icon = equipped
    ? CheckCircle
    : notProficient
      ? ErrorIcon
      : RadioButtonUnchecked;

  const handleClick = (e) => {
    e.stopPropagation();
    if (opensSlotMenu) {
      setAnchorEl(e.currentTarget);
      return;
    }
    onToggle(e);
  };

  const handleSlot = (slot) => {
    onEquipToSlot(slot);
    setAnchorEl(null);
  };

  return (
    <>
      <Tooltip title={title}>
        <Box component="span" sx={{ display: "inline-flex" }}>
          <IconButton
            size="small"
            disabled={disabled}
            onClick={handleClick}
            aria-label={title}
            aria-pressed={equipped}
            aria-haspopup={opensSlotMenu ? "menu" : undefined}
            sx={(theme) => {
              const ink = theme.palette.primary.contrastText;
              return {
                borderRadius: 1,
                bgcolor: equipped ? alpha(ink, 0.16) : "transparent",
                "&:hover": { bgcolor: alpha(ink, 0.24) },
                "&.Mui-disabled": { opacity: 0.45 },
              };
            }}
          >
            <Icon />
          </IconButton>
        </Box>
      </Tooltip>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem onClick={() => handleSlot("mainHand")}>
          {t("Main Hand")}
        </MenuItem>
        <MenuItem onClick={() => handleSlot("offHand")}>
          {t("Off Hand")}
        </MenuItem>
      </Menu>
    </>
  );
}
