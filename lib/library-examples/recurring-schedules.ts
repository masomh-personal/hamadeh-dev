import { nextCronRun, parseCron } from "stellar-time/cron";
import { occurrences, parseRecurrenceSet } from "stellar-time/recurrence";

// First and third Tuesday, with one meeting cancelled
const standUp = parseRecurrenceSet(
    [
        "DTSTART:20260106T090000Z",
        "RRULE:FREQ=MONTHLY;BYDAY=1TU,3TU;COUNT=4",
        "EXDATE:20260120T090000Z",
    ].join("\n")
);
export const meetings = Array.from(occurrences(standUp), (date) =>
    date.toPlainDate().toString()
); // ["2026-01-06", "2026-02-03", "2026-02-17"]

const weekdays = parseCron("0 9 * * 1-5", { timeZone: "America/New_York" });
const friday = Temporal.Instant.from("2026-06-12T17:00:00Z");
export const nextRun = String(nextCronRun(weekdays, friday));
// Monday: "2026-06-15T09:00:00-04:00[America/New_York]"
