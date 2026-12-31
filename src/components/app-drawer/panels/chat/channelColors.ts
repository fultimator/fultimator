import { yellow } from "@mui/material/colors";

export const ENCOUNTER_CHANNEL_COLOR = yellow[700];

const ROOM_COLORS = [
  "#3d8bfd",
  "#ef4444",
  "#43b65a",
  "#a855f7",
  "#22d3ee",
  "#f9a8d4",
];

export function roomChannelColor(room: string): string {
  let hash = 0;
  for (const char of room) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return ROOM_COLORS[hash % ROOM_COLORS.length];
}
