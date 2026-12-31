import React from "react";
import { Box, Tooltip } from "@mui/material";
import {
  D4Icon,
  D6Icon,
  D8Icon,
  D10Icon,
  D12Icon,
  D20Icon,
  D100Icon,
} from "../../../../icons";

const DIE_ICONS: Record<number, React.ComponentType> = {
  4: D4Icon,
  6: D6Icon,
  8: D8Icon,
  10: D10Icon,
  12: D12Icon,
  20: D20Icon,
  100: D100Icon,
};

export function DieIcon({ sides }: { sides: number }) {
  const Icon = DIE_ICONS[sides] ?? D20Icon;
  return (
    <Tooltip title={`d${sides}`} enterTouchDelay={0}>
      <Box
        role="img"
        aria-label={`d${sides}`}
        sx={{ fontSize: 30, lineHeight: 0 }}
      >
        <Icon />
      </Box>
    </Tooltip>
  );
}
