import { Fragment } from "react";
import { format } from "date-fns";

import { Box, Button, Paper, Typography } from "@mui/material";
import { random } from "../../libs/rolls";
import { ThemedDiamond } from "../Diamond";
import { useTranslate } from "../../translation/translate";

const formatTime = (timestamp, pattern = "dd/MM/yyyy hh:mm:ss") =>
  format(timestamp instanceof Date ? timestamp : timestamp.toDate(), pattern);

const formatCalculation = (values, modifier) => {
  const sign = modifier < 0 ? "-" : "+";
  const suffix = modifier ? ` ${sign} ${Math.abs(modifier)}` : "";
  return `【${values.join(" + ")}${suffix}】`;
};

function Cell({ label, value }) {
  return (
    <Box sx={{ minWidth: 32, textAlign: "center" }}>
      <Typography
        sx={{ fontSize: "1.25rem", fontWeight: 700, lineHeight: 1.1 }}
      >
        {value}
      </Typography>
      <Typography
        variant="caption"
        sx={{
          display: "block",
          color: "text.secondary",
          fontSize: "0.9rem",
          fontWeight: 700,
          lineHeight: 1.2,
        }}
      >
        {label}
      </Typography>
    </Box>
  );
}

function Operator({ children }) {
  return (
    <Typography
      sx={{
        alignSelf: "center",
        fontSize: "1.25rem",
        lineHeight: 1,
        color: "text.secondary",
      }}
    >
      {children}
    </Typography>
  );
}

export default function Roll({ roll, saveRoll, currentUser }) {
  const { t } = useTranslate();
  const isCheck = roll.dice.length === 2;
  const lastRoll = roll.attempts[roll.attempts.length - 1].attempt;

  const sum = () => {
    let sum = 0;
    lastRoll.forEach((el) => {
      sum = sum + el;
    });
    return sum;
  };

  const hr = () => {
    let highest = 0;

    lastRoll.forEach((el) => {
      if (el > highest) {
        highest = el;
      }
    });

    return highest;
  };

  const crit = () => {
    let previous = 0;

    for (let i = 0; i < lastRoll.length; i++) {
      if (lastRoll[i] < 6) {
        return false;
      }
      if (previous === 0) {
        previous = lastRoll[i];
      }
      if (lastRoll[i] !== previous) {
        return false;
      }
    }

    return true;
  };

  const fumble = () => {
    for (let i = 0; i < lastRoll.length; i++) {
      if (lastRoll[i] !== 1) {
        return false;
      }
    }

    return true;
  };

  const reRoll = (dice) => {
    return () => {
      const newRoll = [lastRoll[0], lastRoll[1]];

      if (dice === "first" || dice === "both") {
        newRoll[0] = random(roll.dice[0]);
      }

      if (dice === "second" || dice === "both") {
        newRoll[1] = random(roll.dice[1]);
      }

      roll.attempts.push({
        timestamp: new Date(),
        attempt: newRoll,
      });

      saveRoll(roll);
    };
  };

  const latest = roll.attempts[roll.attempts.length - 1];
  const total = sum() + roll.modifier;
  const isCrit = isCheck && crit();
  const isFumble = isCheck && fumble();

  return (
    <Paper
      variant="outlined"
      sx={{
        px: 2,
        py: 1,
        ...(isCrit && { borderColor: "success.main" }),
        ...(isFumble && { borderColor: "error.main" }),
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          columnGap: 2,
          rowGap: 1,
        }}
      >
        {(roll.label || roll.username) && (
          <Typography
            variant="body1"
            sx={{
              width: "100%",
              pb: 0.5,
              borderBottom: 1,
              borderColor: "divider",
              fontWeight: 700,
              overflowWrap: "anywhere",
            }}
          >
            {[roll.label, roll.username].filter(Boolean).join(" · ")}
          </Typography>
        )}

        <Typography
          variant="caption"
          sx={{
            color: "text.secondary",
            width: 76,
            fontSize: "0.9rem",
            lineHeight: 1.35,
          }}
        >
          {formatTime(latest.timestamp, "hh:mm:ss")}
          <br />
          {formatTime(latest.timestamp, "dd/MM/yyyy")}
        </Typography>

        <Box sx={{ flex: 1, minWidth: 120 }}>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {lastRoll.map((value, i) => (
              <Fragment key={i}>
                {i > 0 && <Operator>+</Operator>}
                <Cell label={roll.dice[i]} value={value} />
              </Fragment>
            ))}
            {roll.modifier !== 0 && (
              <>
                <Operator>{roll.modifier > 0 ? "+" : "−"}</Operator>
                <Cell label={t("Mod")} value={Math.abs(roll.modifier)} />
              </>
            )}
          </Box>
        </Box>

        {isCheck && currentUser === roll.uid && (
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 1,
              order: { xs: 2, sm: 0 },
              width: { xs: "100%", sm: "auto" },
              "& .MuiButton-root": { flex: { xs: 1, sm: "0 0 auto" } },
            }}
          >
            <Button
              size="small"
              variant="outlined"
              sx={{ fontSize: "0.95rem" }}
              onClick={reRoll("first")}
            >
              {t("roller_reroll")} {roll.dice[0]}
            </Button>
            <Button
              size="small"
              variant="outlined"
              sx={{ fontSize: "0.95rem" }}
              onClick={reRoll("second")}
            >
              {t("roller_reroll")} {roll.dice[1]}
            </Button>
            <Button
              size="small"
              variant="outlined"
              sx={{ fontSize: "0.95rem" }}
              onClick={reRoll("both")}
            >
              {t("roller_reroll_both")}
            </Button>
          </Box>
        )}

        {isCheck && <Cell label={t("HR")} value={hr()} />}

        <Button
          component="div"
          role="presentation"
          tabIndex={-1}
          variant="contained"
          sx={{
            order: { xs: 1, sm: 0 },
            width: { xs: "100%", sm: 136 },
            px: 1,
            flexShrink: 0,
            ml: "auto",
            gap: 1.5,
            pointerEvents: "none",
          }}
        >
          <Typography
            sx={{
              color: "inherit",
              fontSize: "1.6rem",
              fontWeight: 900,
              lineHeight: 1,
            }}
          >
            {total}
          </Typography>
          <Typography
            sx={{
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              fontWeight: 800,
              color: "inherit",
              fontSize: "1.6rem",
              lineHeight: 1,
            }}
          >
            {t("Total")}
          </Typography>
        </Button>
      </Box>

      {(isCrit || isFumble) && (
        <Typography
          variant="body2"
          sx={{
            mt: 0.75,
            textAlign: "center",
            textTransform: "uppercase",
            fontWeight: 800,
            color: isCrit ? "success.main" : "error.main",
          }}
        >
          {isCrit ? t("Critical Success") : t("Critical Failure")}!
        </Typography>
      )}

      {roll.attempts.length > 1 && (
        <Box sx={{ mt: 0.5 }}>
          {roll.attempts.slice(0, -1).map((attempt, i) => (
            <Typography
              key={i}
              variant="caption"
              sx={{ display: "block", color: "text.secondary" }}
            >
              {attempt.attempt
                .map((value, die) => `${value} (${roll.dice[die]})`)
                .join(", ")}{" "}
              <ThemedDiamond />{" "}
              {formatCalculation(attempt.attempt, roll.modifier)}{" "}
              <ThemedDiamond /> {formatTime(attempt.timestamp)}
            </Typography>
          ))}
        </Box>
      )}
    </Paper>
  );
}
