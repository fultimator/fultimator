import React, { useEffect } from "react";
import {
  Box,
  Grid,
  Checkbox,
  FormControlLabel,
  Typography,
} from "@mui/material";
import { useTranslate } from "/src/translation/translate";
import SectionCard from "/src/components/shared/actors/common/SectionCard";
import ReactMarkdown from "/src/components/common/Markdown";

export default function EditPlayerImmunities({
  player,
  setPlayer,
  isEditMode,
}) {
  const { t } = useTranslate();

  // Ensure player.immunities is defined with default values if not present
  useEffect(() => {
    if (!player.immunities) {
      setPlayer((prevPlayer) => ({
        ...prevPlayer,
        immunities: {
          slow: false,
          dazed: false,
          enraged: false,
          weak: false,
          shaken: false,
          poisoned: false,
        },
      }));
    }
  }, [player, setPlayer]);

  if (!player.immunities) {
    return null;
  }

  const handleStatusChange = (status) => {
    setPlayer((prevPlayer) => ({
      ...prevPlayer,
      immunities: {
        ...prevPlayer.immunities,
        [status]: !prevPlayer.immunities[status],
      },
    }));
  };

  const statusDescriptions = {
    slow: "Dexterity is lowered by 2",
    dazed: "Insight is lowered by 2",
    enraged: "Both Dexterity and Insight are lowered by 2",
    weak: "Might is lowered by 2",
    shaken: "Willpower is lowered by 2",
    poisoned: "Both Might and Willpower are lowered by 2",
  };

  const immunityIcons = {
    slow: "/assets/icons/statuses/immunities/SlowImmune.webp",
    dazed: "/assets/icons/statuses/immunities/DazedImmune.webp",
    enraged: "/assets/icons/statuses/immunities/EnragedImmune.webp",
    weak: "/assets/icons/statuses/immunities/WeakImmune.webp",
    shaken: "/assets/icons/statuses/immunities/ShakenImmune.webp",
    poisoned: "/assets/icons/statuses/immunities/PoisonedImmune.webp",
  };

  return (
    <SectionCard title={t("Status Effect Immunities")}>
      <Box sx={{ p: 2 }}>
        <Grid container spacing={1}>
          {Object.keys(statusDescriptions).map((status) => (
            <Grid
              key={status}
              size={{
                xs: 12,
                md: 6,
              }}
            >
              <FormControlLabel
                control={
                  <Checkbox
                    checked={!!player.immunities[status]}
                    onChange={() => handleStatusChange(status)}
                    disabled={!isEditMode}
                  />
                }
                label={
                  <Box
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 0.75,
                    }}
                  >
                    <Box
                      component="img"
                      src={immunityIcons[status]}
                      alt=""
                      sx={{ width: 22, height: 22, objectFit: "contain" }}
                    />
                    <span>
                      {t(status.charAt(0).toUpperCase() + status.slice(1))}
                    </span>
                  </Box>
                }
                sx={{ marginRight: 2 }}
              />
              <Typography
                variant="body2"
                component="span"
                sx={{
                  fontSize: "0.9rem",
                  lineHeight: 1.3,
                  color: "text.secondary",
                }}
              >
                <ReactMarkdown
                  allowedElements={["strong"]}
                  unwrapDisallowed={true}
                >
                  {t(statusDescriptions[status])}
                </ReactMarkdown>
              </Typography>
            </Grid>
          ))}
        </Grid>
      </Box>
    </SectionCard>
  );
}
