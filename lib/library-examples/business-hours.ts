import {
    addBusinessHours,
    createBusinessCalendar,
} from "stellar-time/business";
import { US_FEDERAL_HOLIDAYS } from "stellar-time/holidays";

const hours = [{ start: "09:00", end: "17:00" }];

const support = createBusinessCalendar({
    workingSchedule: {
        timeZone: "America/New_York",
        weekly: { 1: hours, 2: hours, 3: hours, 4: hours, 5: hours },
    },
    holidays: US_FEDERAL_HOLIDAYS,
});

// Thursday 4 p.m. before the holiday weekend
const opened = Temporal.ZonedDateTime.from(
    "2026-07-02T16:00[America/New_York]"
);

export const replyBy = addBusinessHours(
    opened,
    { hours: 4 },
    support
).toString();
// Monday noon: "2026-07-06T12:00:00-04:00[America/New_York]"
