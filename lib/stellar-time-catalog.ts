export type TimeCategoryId =
    | "format-calendar"
    | "timezone-dst"
    | "interval-business"
    | "recurrence-cron";

export type TimeSubpathId =
    | "format"
    | "parse"
    | "calendar"
    | "timezone"
    | "relative"
    | "interop"
    | "interval"
    | "business"
    | "recurrence"
    | "cron"
    | "compare"
    | "probe";

export interface TimeCategory {
    id: TimeCategoryId;
    label: string;
    shortLabel: string;
    subtitle: string;
}

export interface TimeSubpathMeta {
    id: TimeSubpathId;
    name: string;
    subpath: string;
    category: TimeCategoryId;
    summary: string;
    keyExports: string;
    useCase: string;
    snippet: string;
}

export const TIME_CATEGORIES: readonly TimeCategory[] = [
    {
        id: "format-calendar",
        label: "Format, Parse & Calendar",
        shortLabel: "Format & Calendar (4)",
        subtitle:
            "Token formatters, strict parsers, monthGrid & fiscal quarters",
    },
    {
        id: "timezone-dst",
        label: "Timezone, DST & Interop",
        shortLabel: "Timezone & DST (4)",
        subtitle:
            "Wall-time DST classification, transitions, relative & interop",
    },
    {
        id: "interval-business",
        label: "Intervals & Business SLA",
        shortLabel: "Intervals & SLA (2)",
        subtitle: "Free-busy subtractAll & holiday-aware business-hour SLAs",
    },
    {
        id: "recurrence-cron",
        label: "Recurrence & Cron",
        shortLabel: "RRULE & Cron (2)",
        subtitle: "RFC 5545 RRULE schedules & DST-safe cron next runs",
    },
] as const;

export const STELLAR_TIME_SUBPATHS: readonly TimeSubpathMeta[] = [
    {
        id: "format",
        name: "Format",
        subpath: "stellar-time/format",
        category: "format-calendar",
        summary: "Token-based formatter with bounded Intl.DateTimeFormat cache",
        keyExports: "format()",
        useCase: "Human-readable dates, RFC 2822 headers, localized timestamps",
        snippet: `import { format } from "stellar-time/format";

const date = Temporal.PlainDate.from("2026-06-15");
format(date, "dddd, MMMM D, YYYY");
// "Monday, June 15, 2026"

const zdt = Temporal.ZonedDateTime.from("2026-06-15T14:30[America/New_York]");
format(zdt, "MMM D, YYYY [at] h:mm A zzz");
// "Jun 15, 2026 at 2:30 PM EDT"`,
    },
    {
        id: "parse",
        name: "Parse",
        subpath: "stellar-time/parse",
        category: "format-calendar",
        summary:
            "Strict token & RFC 9557 parsers that reject invalid calendar dates",
        keyExports:
            "parsePlainDate, parsePlainTime, parsePlainDateTime, parseZonedDateTime, parseInstant",
        useCase:
            "Validating user input and API timestamps without silent rollover",
        snippet: `import { parsePlainDate, parseZonedDateTime } from "stellar-time/parse";

const date = parsePlainDate("2026-06-15", "YYYY-MM-DD");
// Temporal.PlainDate 2026-06-15

parsePlainDate("2026-02-30", "YYYY-MM-DD");
// throws RangeError (never silently rolls over to March 2)

parseZonedDateTime("2026-06-15T12:00:00-04:00[America/New_York]");`,
    },
    {
        id: "calendar",
        name: "Calendar",
        subpath: "stellar-time/calendar",
        category: "format-calendar",
        summary:
            "DST-safe boundaries, 2D date-picker grids, and fiscal quarters",
        keyExports:
            "monthGrid, fiscalYear, fiscalQuarter, startOfWeek, endOfDay, isLeapYear",
        useCase: "Calendar pickers, financial reporting periods, week rollups",
        snippet: `import { fiscalQuarter, fiscalYear, monthGrid } from "stellar-time/calendar";

const ym = Temporal.PlainYearMonth.from("2026-10");
const weeks = monthGrid(ym, { weekStartsOn: 7, fixedWeeks: true });
// 6 rows x 7 Temporal.PlainDate cells

const date = Temporal.PlainDate.from("2026-10-15");
fiscalYear(date, { startMonth: 10 });    // 2027
fiscalQuarter(date, { startMonth: 10 }); // 1`,
    },
    {
        id: "compare",
        name: "Compare",
        subpath: "stellar-time/compare",
        category: "format-calendar",
        summary: "Type-safe comparators, range predicates, clamp, and sorting",
        keyExports:
            "compareTemporal, isBefore, isAfter, isBetween, clamp, sortAsc, sortDesc",
        useCase: "Deterministic chronological sorting and date-bound guards",
        snippet: `import { clamp, compareTemporal, sortAsc } from "stellar-time/compare";

const dates = [
    Temporal.PlainDate.from("2026-12-09"),
    Temporal.PlainDate.from("2026-06-01"),
];
sortAsc(dates); // [2026-06-01, 2026-12-09]
compareTemporal(dates[0]!, dates[1]!); // 1`,
    },
    {
        id: "timezone",
        name: "Timezone & DST",
        subpath: "stellar-time/timezone",
        category: "timezone-dst",
        summary:
            "Wall-time DST classification, offset diffing, and transition lookup",
        keyExports:
            "classifyWallTime, nextDSTTransition, isDST, inTimeZone, compareTimeZones",
        useCase:
            "Detecting spring-forward gaps, fall-back folds, and global offsets",
        snippet: `import { classifyWallTime, nextDSTTransition } from "stellar-time/timezone";

const springGap = Temporal.PlainDateTime.from("2026-03-08T02:30:00");
const info = classifyWallTime(springGap, "America/New_York");
// info.status === "skipped" (02:30 never exists on the wall clock)

const next = nextDSTTransition(
    Temporal.ZonedDateTime.from("2026-01-15T12:00[America/New_York]")
); // 2026-03-08T03:00:00-04:00[America/New_York]`,
    },
    {
        id: "relative",
        name: "Relative & Duration",
        subpath: "stellar-time/relative",
        category: "timezone-dst",
        summary:
            "Localized relative time and human-readable duration formatting",
        keyExports: "formatRelative, formatDuration",
        useCase: "Activity feeds, countdown labels, and SLA elapsed readouts",
        snippet: `import { formatDuration, formatRelative } from "stellar-time/relative";

const now = Temporal.Instant.from("2026-06-15T12:00:00Z");
const later = Temporal.Instant.from("2026-06-17T12:00:00Z");

formatRelative(later, { now, locale: "en-US" }); // "in 2 days"
formatDuration(Temporal.Duration.from({ hours: 2, minutes: 35 }));
// "2 hours, 35 minutes"`,
    },
    {
        id: "interop",
        name: "Interop",
        subpath: "stellar-time/interop",
        category: "timezone-dst",
        summary:
            "Lossless bridges between legacy Date, Unix epochs, and Temporal.Instant",
        keyExports:
            "fromDate, toDate, fromUnixSeconds, toUnixSeconds, fromUnixMilliseconds",
        useCase:
            "Boundary adapters for databases, JWT exp claims, and browser APIs",
        snippet: `import { fromDate, fromUnixSeconds, toUnixSeconds } from "stellar-time/interop";

const instant = fromDate(new Date("2026-06-15T12:00:00Z"));
const epochSec = toUnixSeconds(instant); // 1781524800
fromUnixSeconds(epochSec); // Temporal.Instant 2026-06-15T12:00:00Z`,
    },
    {
        id: "probe",
        name: "Runtime Probe",
        subpath: "stellar-time/probe",
        category: "timezone-dst",
        summary: "Stage 4 Temporal capability check for lazy polyfill loading",
        keyExports: "hasTemporalSupport, assertTemporalSupport",
        useCase:
            "Loading temporal-polyfill only in runtimes missing Stage 4 Temporal",
        snippet: `import { hasTemporalSupport } from "stellar-time/probe";

if (!hasTemporalSupport()) {
    await import("temporal-polyfill/global");
}
// Native runtimes (Bun 1.4+, Node 26+, Chrome 144+) pay 0 KB polyfill cost`,
    },
    {
        id: "interval",
        name: "Intervals",
        subpath: "stellar-time/interval",
        category: "interval-business",
        summary:
            "Immutable date, instant, and zoned intervals with O(n log n) set algebra",
        keyExports:
            "zonedInterval, subtractAll, intersectAll, merge, gaps, splitBy, intervalDuration",
        useCase:
            "Calendar free-busy availability, slot splitting, overlap detection",
        snippet: `import { instantInterval, subtractAll } from "stellar-time/interval";

const work = [
    instantInterval(
        Temporal.Instant.from("2026-06-15T09:00:00Z"),
        Temporal.Instant.from("2026-06-15T17:00:00Z")
    ),
];
const busy = [
    instantInterval(
        Temporal.Instant.from("2026-06-15T10:00:00Z"),
        Temporal.Instant.from("2026-06-15T11:30:00Z")
    ),
];
const free = subtractAll(work, busy); // [09:00-10:00, 11:30-17:00]`,
    },
    {
        id: "business",
        name: "Business & SLA",
        subpath: "stellar-time/business",
        category: "interval-business",
        summary:
            "Holiday-aware business calendars and DST-safe working-hours SLAs",
        keyExports:
            "createBusinessCalendar, addBusinessDays, addBusinessHours, businessHoursBetween, holidaysInYear",
        useCase:
            "Support ticket SLA deadlines, settlement dates, holiday observances",
        snippet: `import { addBusinessHours, createBusinessCalendar } from "stellar-time/business";

const us = createBusinessCalendar({
    holidays: [
        { kind: "fixed", month: 7, day: 4, observance: "nearestWeekday", name: "Independence Day" },
    ],
    workingHours: {
        start: Temporal.PlainTime.from("09:00"),
        end: Temporal.PlainTime.from("17:00"),
        timeZone: "America/New_York",
    },
});

// Thursday 4 PM before observed July 3rd holiday + 3 working hours
addBusinessHours(
    Temporal.ZonedDateTime.from("2026-07-02T16:00[America/New_York]"),
    { hours: 3 },
    us
); // Monday 2026-07-06T11:00:00-04:00[America/New_York]`,
    },
    {
        id: "recurrence",
        name: "Recurrence (RRULE)",
        subpath: "stellar-time/recurrence",
        category: "recurrence-cron",
        summary:
            "Lazy DST-safe RFC 5545 recurrence generator with exdates & serialization",
        keyExports:
            "createRecurrenceRule, parseRRule, toRRule, occurrences, occurrencesBetween, nextOccurrence",
        useCase:
            "Calendar series, billing cycles, nth-weekday meetings with exclusions",
        snippet: `import { occurrences, parseRRule } from "stellar-time/recurrence";

const rule = parseRRule(
    "FREQ=MONTHLY;BYDAY=3TU;COUNT=4",
    Temporal.ZonedDateTime.from("2026-01-01T09:00[America/New_York]")
);

const dates = Array.from(occurrences(rule));
// 3rd Tuesday of Jan, Feb, Mar, Apr 2026 at 09:00 America/New_York`,
    },
    {
        id: "cron",
        name: "Cron Schedules",
        subpath: "stellar-time/cron",
        category: "recurrence-cron",
        summary:
            "5- and 6-field Vixie cron parser with fast field jumping & DST policies",
        keyExports:
            "parseCron, nextCronRun, previousCronRun, cronRunsBetween, matchesCron",
        useCase:
            "Background job schedulers, maintenance windows, timezone-aware triggers",
        snippet: `import { nextCronRun, parseCron } from "stellar-time/cron";

const schedule = parseCron("30 9 * * MON-FRI", {
    timeZone: "America/New_York",
    disambiguation: "compatible",
});

nextCronRun(
    schedule,
    Temporal.ZonedDateTime.from("2026-06-12T10:00:00[America/New_York]")
); // 2026-06-15T09:30:00-04:00[America/New_York]`,
    },
] as const;

export function getTimeSubpathById(id: TimeSubpathId): TimeSubpathMeta {
    const found = STELLAR_TIME_SUBPATHS.find((item) => item.id === id);
    if (!found) {
        return STELLAR_TIME_SUBPATHS[0]!;
    }
    return found;
}
