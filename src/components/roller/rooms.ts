import type { ResultSides, RollMessage } from "../app-drawer/panels/chat/types";
import { IS_CAPACITOR, IS_ELECTRON } from "../../platform";

const shareOrigin =
  IS_ELECTRON || IS_CAPACITOR
    ? "https://fultimator.com"
    : window.location.origin;

export const roomLink = (room: string) =>
  `${shareOrigin}/roller/${encodeURIComponent(room)}`;

export const parseRoom = (input: string) =>
  input
    .trim()
    .replace(/[?#].*$/, "")
    .replace(/\/+$/, "")
    .replace(/^.*\//, "")
    .replace(/\s+/g, "-");

export interface RoomRoll {
  id: string;
  username: string;
  dice: string[];
  modifier: number;
  attempts: { attempt: number[] }[];
  timestamp: Date | string | { toDate: () => Date };
}

export function toChatRoll(roll: RoomRoll): RollMessage {
  const results = roll.attempts[roll.attempts.length - 1].attempt.map(
    (value, i) => ({
      sides: Number(roll.dice[i].slice(1)) as ResultSides,
      value,
    }),
  );
  const { timestamp } = roll;

  return {
    id: roll.id,
    createdAt: new Date(
      typeof timestamp === "object" && "toDate" in timestamp
        ? timestamp.toDate()
        : timestamp,
    ).getTime(),
    speaker: roll.username,
    kind: "generic",
    roll: {
      counts: {},
      results,
      modifier: roll.modifier,
      total: results.reduce((sum, r) => sum + r.value, roll.modifier),
    },
  };
}
