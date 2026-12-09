import React, { useState, useEffect } from "react";
import { Box, Grid, InputAdornment, TextField } from "@mui/material";
import { useTranslate } from "/src/translation/translate";
import SectionCard from "/src/components/shared/actors/common/SectionCard";
import {
  HpResourceIcon,
  MpResourceIcon,
  IpResourceIcon,
  CheckMagicIcon,
} from "/src/components/icons";

export default function EditManualStats({
  player,
  setPlayer,
  updateMaxStats,
  isEditMode,
}) {
  const { t } = useTranslate();

  // Initialize state with player's current manual modifier values
  const [hpModifier, setHPModifier] = useState(player.modifiers?.hp || 0);
  const [mpModifier, setMPModifier] = useState(player.modifiers?.mp || 0);
  const [ipModifier, setIPModifier] = useState(player.modifiers?.ip || 0);
  const [defModifier, setDefModifier] = useState(player.modifiers?.def || 0);
  const [mdefModifier, setMdefModifier] = useState(player.modifiers?.mdef || 0);
  const [initModifier, setInitModifier] = useState(player.modifiers?.init || 0);
  const [meleePrecModifier, setMeleePrecModifier] = useState(
    player.modifiers?.meleePrec || 0,
  );
  const [rangedPrecModifier, setRangedPrecModifier] = useState(
    player.modifiers?.rangedPrec || 0,
  );
  const [magicPrecModifier, setMagicPrecModifier] = useState(
    player.modifiers?.magicPrec || 0,
  );

  // Update player object with manual modifiers and trigger max stats update
  useEffect(() => {
    setPlayer((prevPlayer) => ({
      ...prevPlayer,
      resources: prevPlayer.resources && {
        hp: { ...prevPlayer.resources.hp, bonus: parseInt(hpModifier) || 0 },
        mp: { ...prevPlayer.resources.mp, bonus: parseInt(mpModifier) || 0 },
      },
      modifiers: {
        hp: parseInt(hpModifier) || 0,
        mp: parseInt(mpModifier) || 0,
        ip: parseInt(ipModifier) || 0,
        def: parseInt(defModifier) || 0,
        mdef: parseInt(mdefModifier) || 0,
        init: parseInt(initModifier) || 0,
        meleePrec: parseInt(meleePrecModifier) || 0,
        rangedPrec: parseInt(rangedPrecModifier) || 0,
        magicPrec: parseInt(magicPrecModifier) || 0,
      },
    }));
    updateMaxStats();
  }, [
    hpModifier,
    mpModifier,
    ipModifier,
    defModifier,
    mdefModifier,
    initModifier,
    meleePrecModifier,
    rangedPrecModifier,
    magicPrecModifier,
    setPlayer,
    updateMaxStats,
  ]);

  const iconSize = "24px";

  const modifierFields = [
    {
      label: t("Max HP Modifier"),
      value: hpModifier,
      onChange: setHPModifier,
      icon: <HpResourceIcon size={iconSize} />,
    },
    {
      label: t("Max MP Modifier"),
      value: mpModifier,
      onChange: setMPModifier,
      icon: <MpResourceIcon size={iconSize} />,
    },
    {
      label: t("Max IP Modifier"),
      value: ipModifier,
      onChange: setIPModifier,
      icon: <IpResourceIcon size={iconSize} />,
    },
    {
      label: t("Max DEF Modifier"),
      value: defModifier,
      onChange: setDefModifier,
      icon: (
        <Box
          component="img"
          src="/assets/icons/stats/icon_def.png"
          alt=""
          sx={{
            width: iconSize,
            height: iconSize,
            display: "block",
            objectFit: "contain",
          }}
        />
      ),
    },
    {
      label: t("Max MDEF Modifier"),
      value: mdefModifier,
      onChange: setMdefModifier,
      icon: (
        <Box
          component="img"
          src="/assets/icons/stats/icon_mdef.png"
          alt=""
          sx={{
            width: iconSize,
            height: iconSize,
            display: "block",
            objectFit: "contain",
          }}
        />
      ),
    },
    {
      label: t("Max INIT Modifier"),
      value: initModifier,
      onChange: setInitModifier,
      icon: (
        <Box
          component="img"
          src="/assets/icons/stats/icon_clock.png"
          alt=""
          sx={{
            width: iconSize,
            height: iconSize,
            display: "block",
            objectFit: "contain",
          }}
        />
      ),
    },
    {
      label: t("Melee Accuracy Modifier"),
      value: meleePrecModifier,
      onChange: setMeleePrecModifier,
      icon: (
        <Box
          component="img"
          src="/assets/icons/affinities/melee.svg"
          alt=""
          sx={(theme) => ({
            width: iconSize,
            height: iconSize,
            display: "block",
            objectFit: "contain",
            filter: theme.palette.mode === "dark" ? "invert(1)" : "none",
          })}
        />
      ),
    },
    {
      label: t("Ranged Accuracy Modifier"),
      value: rangedPrecModifier,
      onChange: setRangedPrecModifier,
      icon: (
        <Box
          component="img"
          src="/assets/icons/affinities/ranged.svg"
          alt=""
          sx={(theme) => ({
            width: iconSize,
            height: iconSize,
            display: "block",
            objectFit: "contain",
            filter: theme.palette.mode === "dark" ? "invert(1)" : "none",
          })}
        />
      ),
    },
    {
      label: t("Magic Precision Modifier"),
      value: magicPrecModifier,
      onChange: setMagicPrecModifier,
      icon: <CheckMagicIcon size={iconSize} />,
    },
  ];

  return (
    <SectionCard title={t("Edit Stats Manually")}>
      <Box sx={{ p: "15px" }}>
        <Grid container spacing={2}>
          {modifierFields.map(({ label, value, onChange, icon }) => (
            <Grid
              key={label}
              size={{
                xs: 12,
                sm: 6,
                md: 4,
              }}
            >
              <TextField
                label={label}
                type="number"
                fullWidth
                value={value}
                onChange={(e) => onChange(e.target.value)}
                color={value > 0 ? "success" : value < 0 ? "error" : "primary"}
                focused={value > 0 || value < 0}
                slotProps={{
                  input: {
                    readOnly: !isEditMode,
                    startAdornment: (
                      <InputAdornment
                        position="start"
                        sx={{
                          height: "auto",
                          maxHeight: "none",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          my: 0,
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: 24,
                            height: 24,
                            flexShrink: 0,
                          }}
                        >
                          {icon}
                        </Box>
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Grid>
          ))}
        </Grid>
      </Box>
    </SectionCard>
  );
}
