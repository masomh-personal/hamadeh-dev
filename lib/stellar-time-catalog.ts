export type TimeCategoryId =
    | "format-calendar"
    | "timezone-dst"
    | "interval-business"
    | "recurrence-cron";

export type StellarTimeDemoId =
    | "dst"
    | "intervals"
    | "business"
    | "schedules"
    | "format-calendar";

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
}

export interface TimeSubpathMeta {
    id: TimeSubpathId;
    name: string;
    subpath: string;
    category: TimeCategoryId;
    tldr: string;
    keyExports: string;
    whenToUse: string;
    example: string;
    docsUrl: string;
    demoId?: StellarTimeDemoId;
}

export interface StellarTimeDemoMeta {
    id: StellarTimeDemoId;
    tabLabel: string;
    title: string;
    subpath: string;
    summary: string;
    snippet: string;
}

const DOCS_BASE = "https://stellar-time.hamadeh.dev/examples";

export const TIME_CATEGORIES: readonly TimeCategory[] = [
    {
        id: "format-calendar",
        label: "Format, Parse & Calendar",
        shortLabel: "Format & Calendar",
    },
    {
        id: "timezone-dst",
        label: "Timezone, DST & Interop",
        shortLabel: "Timezone & Interop",
    },
    {
        id: "interval-business",
        label: "Intervals & Business SLA",
        shortLabel: "Intervals & SLA",
    },
    {
        id: "recurrence-cron",
        label: "Recurrence & Cron",
        shortLabel: "RRULE & Cron",
    },
] as const;

export const STELLAR_TIME_DEMOS: readonly StellarTimeDemoMeta[] = [
    {
        id: "dst",
        tabLabel: "DST Traps",
        title: "DST Wall-Clock Classification",
        subpath: "stellar-time/timezone",
        summary:
            "Inspect whether a local wall-clock time is unique, skipped during spring-forward, or repeated during fall-back.",
        snippet: `import { classifyWallTime, nextDSTTransition } from "stellar-time/timezone";

const springGap = Temporal.PlainDateTime.from("2026-03-08T02:30:00");
classifyWallTime(springGap, "America/New_York");
// { status: "skipped", earlier, later }

nextDSTTransition(
    Temporal.ZonedDateTime.from("2026-01-15T12:00[America/New_York]")
); // 2026-03-08T03:00:00-04:00[America/New_York]`,
    },
    {
        id: "intervals",
        tabLabel: "Free-Busy",
        title: "Intervals & Non-Drifting Splits",
        subpath: "stellar-time/interval",
        summary:
            "Subtract booked meetings from a workday to find open slots, and split month-end ranges without calendar drift.",
        snippet: `import { dateRange, eachInterval, instantInterval, subtractAll } from "stellar-time/interval";

const free = subtractAll([workWindow], bookedMeetings);

// v2: cuts are start + n * step (Jan 31 -> Feb 28 -> Mar 31, never Mar 28)
const billing = dateRange(
    Temporal.PlainDate.from("2026-01-31"),
    Temporal.PlainDate.from("2026-04-30"),
    "[)"
);
const cycles = [...eachInterval(billing, { months: 1 })];`,
    },
    {
        id: "business",
        tabLabel: "Business SLA",
        title: "Business-Day & Working-Hours SLA",
        subpath: "stellar-time/business",
        summary:
            "Calculate forward and backward SLA deadlines across observed holidays, weekends, and working-hours windows.",
        snippet: `import {
    addBusinessHours,
    createBusinessCalendar,
    nextWorkingTime,
    subtractBusinessHours,
} from "stellar-time/business";

const us = createBusinessCalendar({
    holidays: [{ kind: "fixed", month: 7, day: 4, observance: "nearestWeekday" }],
    workingHours: {
        start: Temporal.PlainTime.from("09:00"),
        end: Temporal.PlainTime.from("17:00"),
        timeZone: "America/New_York",
    },
});

const start = Temporal.ZonedDateTime.from("2026-07-02T16:00[America/New_York]");
addBusinessHours(start, { hours: 3 }, us);      // Mon Jul 6 11:00 EDT
subtractBusinessHours(start, { hours: 2 }, us); // Thu Jul 2 14:00 EDT
nextWorkingTime(start.add({ hours: 2 }), us);   // Mon Jul 6 09:00 EDT`,
    },
    {
        id: "schedules",
        tabLabel: "RRULE & Cron",
        title: "Recurrence Rules & Vixie Cron",
        subpath: "stellar-time/recurrence · stellar-time/cron",
        summary:
            "Generate RFC 5545 recurring meeting series alongside Vixie cron runs with AND/OR day matching.",
        snippet: `import { nextCronRun, parseCron } from "stellar-time/cron";
import { occurrences, parseRRule } from "stellar-time/recurrence";

const rule = parseRRule(
    "FREQ=MONTHLY;BYDAY=3TU;COUNT=4",
    Temporal.ZonedDateTime.from("2026-01-01T09:00[America/New_York]")
);
const meetings = [...occurrences(rule)];

// v2 Vixie matching: "0 9 */2 * MON" ANDs wildcard-step DOM with MON
const cron = parseCron("0 9 */2 * MON", { timeZone: "America/New_York" });
nextCronRun(cron, Temporal.ZonedDateTime.from("2026-06-01T00:00[America/New_York]"));`,
    },
    {
        id: "format-calendar",
        tabLabel: "Format & Calendar",
        title: "Strict Parse, ISO Weeks & Locale Grids",
        subpath: "stellar-time/format · parse · calendar · relative",
        summary:
            "Reject impossible dates instead of rolling them over, convert ISO week dates, and read CLDR locale week settings.",
        snippet: `import { localeWeekSettings, monthGrid } from "stellar-time/calendar";
import { format, formatIsoWeekDate } from "stellar-time/format";
import { parsePlainDate } from "stellar-time/parse";
import { formatCalendarRelative } from "stellar-time/relative";

parsePlainDate("2026-02-30", "YYYY-MM-DD"); // throws RangeError (no rollover)
formatIsoWeekDate(Temporal.PlainDate.from("2027-01-01")); // "2026-W53-5"

const { firstDay } = localeWeekSettings("en-US");
const weeks = monthGrid(Temporal.PlainYearMonth.from("2026-10"), { weekStartsOn: firstDay });
formatCalendarRelative(Temporal.PlainDate.from("2026-11-15"), {
    now: Temporal.PlainDate.from("2026-10-15"),
    unit: "month",
}); // "next month"`,
    },
];

export const STELLAR_TIME_SUBPATHS: readonly TimeSubpathMeta[] = [
    {
        id: "format",
        name: "Format",
        subpath: "stellar-time/format",
        category: "format-calendar",
        tldr: "Calendar-faithful token formatter supporting microsecond/nanosecond tokens (SSSSSS/SSSSSSSSS) and ISO week dates.",
        keyExports: "format, formatIsoWeekDate",
        whenToUse:
            "Human-readable dates, sub-millisecond log timestamps, and ISO 8601 week strings.",
        example: `import { format, formatIsoWeekDate } from "stellar-time/format";
format(Temporal.PlainDate.from("2026-06-15"), "dddd, MMM D, YYYY");
formatIsoWeekDate(Temporal.PlainDate.from("2027-01-01")); // "2026-W53-5"`,
        docsUrl: `${DOCS_BASE}/format/`,
        demoId: "format-calendar",
    },
    {
        id: "parse",
        name: "Parse",
        subpath: "stellar-time/parse",
        category: "format-calendar",
        tldr: "Strict pattern, ISO date/week, and RFC 3339/9557 parsers that throw on impossible dates instead of rolling over.",
        keyExports:
            "parsePlainDate, parseIsoDate, parseIsoWeekDate, parseRfc3339Instant, parseRfc9557ZonedDateTime",
        whenToUse:
            "Validating API timestamps, form inputs, and strict interchange formats.",
        example: `import { parsePlainDate, parseRfc3339Instant } from "stellar-time/parse";
parsePlainDate("2026-02-30", "YYYY-MM-DD"); // throws RangeError
parseRfc3339Instant("2026-06-15T12:00:00Z");`,
        docsUrl: `${DOCS_BASE}/parse/`,
        demoId: "format-calendar",
    },
    {
        id: "calendar",
        name: "Calendar",
        subpath: "stellar-time/calendar",
        category: "format-calendar",
        tldr: "DST-safe day/week/month boundaries, 2D date-picker grids, fiscal quarters, and CLDR locale week settings.",
        keyExports:
            "monthGrid, localeWeekSettings, fiscalYear, fiscalQuarter, startOfWeek, endOfDay",
        whenToUse:
            "Calendar UIs, financial reporting quarters, and locale-aware week rollups.",
        example: `import { localeWeekSettings, monthGrid } from "stellar-time/calendar";
const { firstDay } = localeWeekSettings("en-US");
monthGrid(Temporal.PlainYearMonth.from("2026-10"), { weekStartsOn: firstDay });`,
        docsUrl: `${DOCS_BASE}/calendar/`,
        demoId: "format-calendar",
    },
    {
        id: "compare",
        name: "Compare",
        subpath: "stellar-time/compare",
        category: "format-calendar",
        tldr: "Type-safe comparators, range predicates, clamping, and non-mutating ascending/descending sorts.",
        keyExports:
            "compareTemporal, isBefore, isAfter, isBetween, clamp, sortAsc, sortDesc",
        whenToUse:
            "Sorting Temporal collections and enforcing date-range bounds.",
        example: `import { sortAsc } from "stellar-time/compare";
sortAsc([Temporal.PlainDate.from("2026-12-09"), Temporal.PlainDate.from("2026-06-01")]);`,
        docsUrl: `${DOCS_BASE}/compare/`,
    },
    {
        id: "timezone",
        name: "Timezone & DST",
        subpath: "stellar-time/timezone",
        category: "timezone-dst",
        tldr: "IANA zone validation, DST transition lookup, and wall-time classification (unique, ambiguous, or skipped).",
        keyExports:
            "classifyWallTime, nextDSTTransition, isDST, inTimeZone, compareTimeZones",
        whenToUse:
            "Catching spring-forward gaps, fall-back folds, and comparing offsets across zones.",
        example: `import { classifyWallTime } from "stellar-time/timezone";
classifyWallTime(Temporal.PlainDateTime.from("2026-03-08T02:30"), "America/New_York").status;
// "skipped"`,
        docsUrl: `${DOCS_BASE}/timezone/`,
        demoId: "dst",
    },
    {
        id: "relative",
        name: "Relative & Duration",
        subpath: "stellar-time/relative",
        category: "timezone-dst",
        tldr: "Deterministic relative time, calendar-aware relative units (formatCalendarRelative), and duration formatting.",
        keyExports: "formatRelative, formatCalendarRelative, formatDuration",
        whenToUse:
            "Activity feeds, calendar-accurate month/year labels, and human-readable elapsed durations.",
        example: `import { formatCalendarRelative } from "stellar-time/relative";
formatCalendarRelative(Temporal.PlainDate.from("2026-11-15"), {
    now: Temporal.PlainDate.from("2026-10-15"),
    unit: "month",
}); // "next month"`,
        docsUrl: `${DOCS_BASE}/relative/`,
        demoId: "format-calendar",
    },
    {
        id: "interop",
        name: "Interop",
        subpath: "stellar-time/interop",
        category: "timezone-dst",
        tldr: "Lossless adapters between legacy JS Date, sub-millisecond Unix epochs, and Temporal.Instant.",
        keyExports:
            "fromDate, toDate, fromUnixSeconds, toUnixSeconds, fromUnixMilliseconds",
        whenToUse:
            "Database drivers, JWT exp/iat claims, and third-party APIs still using Date or epoch numbers.",
        example: `import { fromDate, toUnixSeconds } from "stellar-time/interop";
const instant = fromDate(new Date("2026-06-15T12:00:00Z"));
toUnixSeconds(instant); // 1781524800`,
        docsUrl: `${DOCS_BASE}/interop/`,
    },
    {
        id: "probe",
        name: "Runtime Probe",
        subpath: "stellar-time/probe",
        category: "timezone-dst",
        tldr: "Tiny runtime feature check for native Stage 4 Temporal support.",
        keyExports: "hasTemporalSupport, assertTemporalSupport",
        whenToUse:
            "Lazy-loading temporal-polyfill only in runtimes that do not ship Temporal natively.",
        example: `import { hasTemporalSupport } from "stellar-time/probe";
if (!hasTemporalSupport()) {
    await import("temporal-polyfill/global");
}`,
        docsUrl: `${DOCS_BASE}/probe/`,
    },
    {
        id: "interval",
        name: "Intervals",
        subpath: "stellar-time/interval",
        category: "interval-business",
        tldr: "Immutable date, instant, and zoned intervals with O(n log n) set algebra and non-drifting lazy splits.",
        keyExports:
            "dateRange, instantInterval, zonedInterval, subtractAll, merge, gaps, splitBy, eachInterval",
        whenToUse:
            "Calendar free-busy availability, billing cycle splits, and overlap/gap detection.",
        example: `import { dateRange, eachInterval } from "stellar-time/interval";
const range = dateRange(Temporal.PlainDate.from("2026-01-31"), Temporal.PlainDate.from("2026-04-30"), "[)");
[...eachInterval(range, { months: 1 })];`,
        docsUrl: `${DOCS_BASE}/interval/`,
        demoId: "intervals",
    },
    {
        id: "business",
        name: "Business & SLA",
        subpath: "stellar-time/business",
        category: "interval-business",
        tldr: "Holiday-aware business calendars and bidirectional DST-safe working-hours SLA helpers.",
        keyExports:
            "createBusinessCalendar, addBusinessHours, subtractBusinessHours, nextWorkingTime, eachWorkingInterval",
        whenToUse:
            "Support ticket SLA deadlines, banking settlement dates, and observed holiday rules.",
        example: `import { addBusinessHours, createBusinessCalendar } from "stellar-time/business";
const cal = createBusinessCalendar();
addBusinessHours(Temporal.Instant.from("2026-06-12T16:00Z"), { hours: 3 }, cal);`,
        docsUrl: `${DOCS_BASE}/business/`,
        demoId: "business",
    },
    {
        id: "recurrence",
        name: "Recurrence (RRULE)",
        subpath: "stellar-time/recurrence",
        category: "recurrence-cron",
        tldr: "Lazy DST-safe RFC 5545 recurrence generator with exdates and strict RRULE serialization.",
        keyExports:
            "createRecurrenceRule, parseRRule, toRRule, occurrences, occurrencesBetween, nextOccurrence",
        whenToUse:
            "Recurring calendar series, subscription billing dates, and nth-weekday schedules.",
        example: `import { occurrences, parseRRule } from "stellar-time/recurrence";
const rule = parseRRule("FREQ=MONTHLY;BYDAY=3TU;COUNT=3", Temporal.ZonedDateTime.from("2026-01-01T09:00[UTC]"));
[...occurrences(rule)];`,
        docsUrl: `${DOCS_BASE}/recurrence/`,
        demoId: "schedules",
    },
    {
        id: "cron",
        name: "Cron Schedules",
        subpath: "stellar-time/cron",
        category: "recurrence-cron",
        tldr: "5- and 6-field Vixie cron engine with AND/OR day matching, fast jumping, and explicit DST policies.",
        keyExports:
            "parseCron, nextCronRun, previousCronRun, cronRunsBetween, matchesCron",
        whenToUse:
            "Background job schedulers, timezone-aware maintenance windows, and cron validation.",
        example: `import { nextCronRun, parseCron } from "stellar-time/cron";
const job = parseCron("0 9 */2 * MON", { timeZone: "America/New_York" });
nextCronRun(job, Temporal.ZonedDateTime.from("2026-06-01T00:00[America/New_York]"));`,
        docsUrl: `${DOCS_BASE}/cron/`,
        demoId: "schedules",
    },
] as const;

export function getTimeSubpathById(id: TimeSubpathId): TimeSubpathMeta {
    const found = STELLAR_TIME_SUBPATHS.find((item) => item.id === id);
    if (!found) {
        return STELLAR_TIME_SUBPATHS[0]!;
    }
    return found;
}

export function getStellarTimeDemoById(
    id: StellarTimeDemoId
): StellarTimeDemoMeta {
    const match = STELLAR_TIME_DEMOS.find((item) => item.id === id);
    if (!match) {
        throw new Error(`Unknown stellar-time demo: ${id}`);
    }
    return match;
}
