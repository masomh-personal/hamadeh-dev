import { eachAvailableSlot } from "stellar-time/availability";
import { createBusinessCalendar } from "stellar-time/business";

const hours = [{ start: "09:00", end: "17:00" }];
const weekly = { 1: hours, 2: hours, 3: hours, 4: hours, 5: hours };

const newYork = createBusinessCalendar({
    workingSchedule: { timeZone: "America/New_York", weekly },
});
const london = createBusinessCalendar({
    workingSchedule: { timeZone: "Europe/London", weekly },
});

const from = Temporal.ZonedDateTime.from("2026-06-15T00:00[America/New_York]");
export const slots = Array.from(
    eachAvailableSlot(from, from.add({ days: 1 }), {
        calendars: [newYork, london],
        duration: { minutes: 30 },
    })
);

export const firstSlot = slots[0]?.start.toString();
// "2026-06-15T09:00:00-04:00[America/New_York]"
