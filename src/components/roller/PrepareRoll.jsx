import {
  Badge,
  Button,
  Typography,
  Grid,
  IconButton,
  Paper,
  TextField,
} from "@mui/material";
import {
  AddCircleOutlined,
  Close,
  RemoveCircleOutlined,
  SouthEast,
  SouthWest,
} from "@mui/icons-material";

import {
  D100Icon,
  D10Icon,
  D12Icon,
  D20Icon,
  D4Icon,
  D6Icon,
  D8Icon,
} from "../icons";
import { useCallback, useEffect, useState } from "react";
import { prepareDice } from "../../libs/rolls";
import { useTranslate } from "../../translation/translate";
import { ThemedDiamond } from "../Diamond";
import { useTheme } from "@mui/material/styles";

const badgeSx = {
  "& .MuiBadge-badge": {
    minWidth: 26,
    height: 26,
    borderRadius: 13,
    fontSize: "1.15rem",
    fontWeight: 700,
  },
};

export default function PrepareRoll({ savePreparedRoll, createRoll }) {
  const { t } = useTranslate();
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === "dark";
  const [d4, setd4] = useState(0);
  const [d6, setd6] = useState(0);
  const [d8, setd8] = useState(0);
  const [d10, setd10] = useState(0);
  const [d12, setd12] = useState(0);
  const [d20, setd20] = useState(0);
  const [d100, setd100] = useState(0);
  const [bonus, setBonus] = useState(0);
  const [malus, setMalus] = useState(0);
  const [label, setLabel] = useState("");

  const onRaise = (set) => {
    return (e) => {
      set((prevState) => prevState + 1);
      e.preventDefault();
    };
  };

  const onLower = (set) => {
    return (e) => {
      set((prevState) => (prevState > 0 ? prevState - 1 : 0));
      e.preventDefault();
    };
  };

  const onRoll = useCallback(() => {
    const { dice, modifier } = prepareDice(
      d4,
      d6,
      d8,
      d10,
      d12,
      d20,
      d100,
      bonus,
      malus,
    );

    if (dice.length > 0) {
      createRoll(dice, modifier, label);
    }
  }, [d4, d6, d8, d10, d12, d20, d100, bonus, malus, createRoll, label]);

  const onReset = () => {
    setd4(0);
    setd6(0);
    setd8(0);
    setd10(0);
    setd12(0);
    setd20(0);
    setd100(0);
    setBonus(0);
    setMalus(0);
    setLabel("");
  };

  const onSave = () => {
    const { dice, modifier } = prepareDice(
      d4,
      d6,
      d8,
      d10,
      d12,
      d20,
      d100,
      bonus,
      malus,
    );

    if (dice.length > 0) {
      savePreparedRoll(dice, modifier, label);
    }
  };

  const handleEnter = useCallback(
    (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        onRoll();
      }
    },
    [onRoll], // Necessary so that roll keeps track of them
  );

  useEffect(() => {
    document.addEventListener("keydown", handleEnter);
    return () => {
      document.removeEventListener("keydown", handleEnter);
    };
  });

  return (
    <Paper elevation={3} sx={{ p: 2 }}>
      <Grid container spacing={2} sx={{ justifyContent: "center" }}>
        <Grid sx={{ display: { xs: "none", sm: "block" } }} size={12}>
          <Typography
            variant="body1"
            sx={{
              color: "text.primary",
              fontSize: "1rem",
              textAlign: "center",
            }}
          >
            {t("Left-click on a die to add it to your pool")} <ThemedDiamond />{" "}
            {t("Right-click a die to remove it from your hand")}{" "}
            <ThemedDiamond /> {t("Press enter to roll")}
          </Typography>
        </Grid>
        {/* Dice Row */}
        <Grid size={{ xs: 12, md: 9.5 }}>
          <Grid container spacing={2} sx={{ justifyContent: "space-around" }}>
            {[
              { icon: <D4Icon />, count: d4, set: setd4 },
              { icon: <D6Icon />, count: d6, set: setd6 },
              { icon: <D8Icon />, count: d8, set: setd8 },
              { icon: <D10Icon />, count: d10, set: setd10 },
              { icon: <D12Icon />, count: d12, set: setd12 },
              { icon: <D20Icon />, count: d20, set: setd20 },
              { icon: <D100Icon />, count: d100, set: setd100 },
            ].map(({ icon, count, set }, index) => (
              <Grid key={index}>
                <IconButton
                  sx={{
                    fontSize: "3rem",
                    color: isDarkMode ? "secondary.main" : "primary.main",
                  }}
                  onClick={onRaise(set)}
                  onContextMenu={onLower(set)}
                >
                  <Badge badgeContent={count} color="secondary" sx={badgeSx}>
                    {icon}
                  </Badge>
                </IconButton>
              </Grid>
            ))}
          </Grid>
        </Grid>

        {/* Modifiers */}
        <Grid
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderLeft: { md: 1 },
            borderColor: { md: "divider" },
          }}
          size={{ xs: 12, md: 2.5 }}
        >
          <Grid
            container
            spacing={1}
            sx={{
              justifyContent: "center",
              alignItems: "center",
              flexWrap: "nowrap",
            }}
          >
            <Grid>
              <IconButton
                onClick={onRaise(setBonus)}
                onContextMenu={onLower(setBonus)}
                sx={{ color: "text.primary" }}
              >
                <Badge badgeContent={bonus} color="success" sx={badgeSx}>
                  <AddCircleOutlined sx={{ fontSize: "3rem" }} />
                </Badge>
              </IconButton>
            </Grid>
            <Grid>
              <Typography
                aria-live="polite"
                sx={{
                  minWidth: 36,
                  textAlign: "center",
                  fontSize: "1.6rem",
                  fontWeight: 700,
                }}
              >
                {bonus > malus ? `+${bonus - malus}` : bonus - malus}
              </Typography>
            </Grid>
            <Grid>
              <IconButton
                onClick={onRaise(setMalus)}
                onContextMenu={onLower(setMalus)}
                sx={{ color: "text.primary" }}
              >
                <Badge badgeContent={malus} color="error" sx={badgeSx}>
                  <RemoveCircleOutlined sx={{ fontSize: "3rem" }} />
                </Badge>
              </IconButton>
            </Grid>
          </Grid>
        </Grid>

        {/* Label */}
        <Grid size={{ xs: 12, md: "grow" }}>
          <TextField
            fullWidth
            label={t("Description")}
            size="small"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            variant="outlined"
          />
        </Grid>

        {/* Buttons */}
        <Grid size={{ xs: 12, md: "auto" }}>
          <Grid
            container
            spacing={2}
            sx={{
              justifyContent: "center",
              flexWrap: "nowrap",
              "& > *": { flex: { xs: 1, md: "0 0 auto" } },
              "& .MuiButton-root": {
                width: { xs: "100%", md: "auto" },
                height: 40,
              },
            }}
          >
            <Grid>
              <Button
                variant="contained"
                startIcon={
                  <SouthWest
                    sx={{ display: { xs: "none", sm: "inline-flex" } }}
                  />
                }
                onClick={onRoll}
                color="primary"
              >
                {t("Roll")}
              </Button>
            </Grid>
            <Grid>
              <Button
                variant="outlined"
                startIcon={
                  <Close sx={{ display: { xs: "none", sm: "inline-flex" } }} />
                }
                onClick={onReset}
                color="inherit"
              >
                {t("Reset")}
              </Button>
            </Grid>
            <Grid>
              <Button
                variant="outlined"
                startIcon={
                  <SouthEast
                    sx={{ display: { xs: "none", sm: "inline-flex" } }}
                  />
                }
                onClick={onSave}
                color="primary"
              >
                {t("Prepare")}
              </Button>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Paper>
  );
}
