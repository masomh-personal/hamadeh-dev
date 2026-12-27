import { classifyWallTime } from "stellar-time/timezone";

// The night New York's clocks go back
const pickup = classifyWallTime(
    Temporal.PlainDateTime.from("2026-11-01T01:30"),
    "America/New_York"
);

export const status = pickup.status; // "ambiguous"
export const offsets = [pickup.earlier.offset, pickup.later.offset];
// ["-04:00", "-05:00"]
