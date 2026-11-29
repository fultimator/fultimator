import React from "react";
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

export default function EditPlayerStatuses({ player, setPlayer, isEditMode }) {
  const { t } = useTranslate();

  const handleStatusChange = (status) => {
    setPlayer((prevPlayer) => {
      // Check if the current status corresponds to an immunity
      const isImmune = player.immunities && player.immunities[status] === true;

      return {
        ...prevPlayer,
        statuses: {
          ...prevPlayer.statuses,
          [status]: isImmune ? false : !prevPlayer.statuses[status],
        },
      };
    });
  };

  const statusDescriptions = {
    slow: "Dexterity is lowered by 2",
    dazed: "Insight is lowered by 2",
    enraged: "Both Dexterity and Insight are lowered by 2",
    weak: "Might is lowered by 2",
    shaken: "Willpower is lowered by 2",
    poisoned: "Both Might and Willpower are lowered by 2",
    dexUp: "Dexterity is increased by 2",
    insUp: "Insight is increased by 2",
    migUp: "Might is increased by 2",
    wlpUp: "Willpower is increased by 2",
  };

  const statusIcons = {
    slow: "/assets/icons/statuses/Slow.webp",
    dazed: "/assets/icons/statuses/Dazed.webp",
    enraged: "/assets/icons/statuses/Enraged.webp",
    weak: "/assets/icons/statuses/Weak.webp",
    shaken: "/assets/icons/statuses/Shaken.webp",
    poisoned: "/assets/icons/statuses/Poisoned.webp",
    dexUp: "/assets/icons/statuses/DexUp.webp",
    insUp: "/assets/icons/statuses/InsUp.webp",
    migUp: "/assets/icons/statuses/MigUp.webp",
    wlpUp: "/assets/icons/statuses/WlpUp.webp",
  };

  return (
    <SectionCard title={t("Statuses")}>
      <Box sx={{ p: 2 }}>
        <Grid container spacing={1}>
          {Object.keys(statusDescriptions).map((status) => {
            // Check if the immunity for the current status is true
            const isImmune =
              player.immunities && player.immunities[status] === true;

            return (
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
                      checked={player.statuses[status]}
                      onChange={() => handleStatusChange(status)}
                      disabled={!isEditMode || isImmune}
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
                        src={statusIcons[status]}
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
            );
          })}
        </Grid>
      </Box>
    </SectionCard>
  );
}
