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
    summary: string;
    keyExports: string;
    useCase: string;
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
            "Classify spring-forward gaps, fall-back folds, and upcoming IANA transitions without guessing.",
        snippet: `import { classifyWallTime, nextDSTTransition } from "stellar-time/timezone";

const springGap = Temporal.PlainDateTime.from("2026-03-08T02:30:00");
classifyWallTime(springGap, "America/New_York");
// { status: "skipped", ... }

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
            "Compute free-busy availability with O(n log n) set algebra and non-drifting calendar splits via eachInterval.",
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
            "Holiday-aware business calendars with DST-safe addBusinessHours, subtractBusinessHours, and nextWorkingTime.",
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
            "RFC 5545 RRULE round-tripping alongside v2 Vixie cron day-of-month/day-of-week AND/OR semantics.",
        snippet: `import { nextCronRun, parseCron } from "stellar-time/cron";
import { occurrences, parseRRule } from "stellar-time/recurrence";

const rule = parseRRule(
    "FREQ=MONTHLY;BYDAY=3TU;COUNT=4",
    Temporal.ZonedDateTime.from("2026-01-01T09:00[America/New_York]")
);
const meetings = [...occurrences(rule)];

// v2 Vixie matching: "0 0 */2 * MON" ANDs wildcard-step DOM with MON
const cron = parseCron("0 9 */2 * MON", { timeZone: "America/New_York" });
nextCronRun(cron, Temporal.ZonedDateTime.from("2026-06-01T00:00[America/New_York]"));`,
    },
    {
        id: "format-calendar",
        tabLabel: "Format & Calendar",
        title: "Strict Parse, ISO Weeks & Locale Grids",
        subpath: "stellar-time/format · parse · calendar · relative",
        summary:
            "Zero-rollover parsing, ISO week dates, CLDR localeWeekSettings month grids, and calendar-aware relative labels.",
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
        summary:
            "Calendar-faithful token formatter with SSSSSS/SSSSSSSSS & ISO week dates",
        keyExports: "format, formatIsoWeekDate",
        useCase: "Human-readable dates, sub-ms timestamps, ISO week strings",
        docsUrl: `${DOCS_BASE}/format/`,
        demoId: "format-calendar",
    },
    {
        id: "parse",
        name: "Parse",
        subpath: "stellar-time/parse",
        category: "format-calendar",
        summary:
            "Strict pattern, ISO date/week, and RFC 3339/9557 interchange parsers",
        keyExports:
            "parsePlainDate, parseIsoDate, parseIsoWeekDate, parseRfc3339Instant, parseRfc9557ZonedDateTime",
        useCase: "Validating API timestamps and user input without rollover",
        docsUrl: `${DOCS_BASE}/parse/`,
        demoId: "format-calendar",
    },
    {
        id: "calendar",
        name: "Calendar",
        subpath: "stellar-time/calendar",
        category: "format-calendar",
        summary:
            "DST-safe boundaries, monthGrid, fiscal quarters, and CLDR localeWeekSettings",
        keyExports:
            "monthGrid, localeWeekSettings, fiscalYear, fiscalQuarter, startOfWeek, endOfDay",
        useCase: "Date pickers, financial reporting periods, week rollups",
        docsUrl: `${DOCS_BASE}/calendar/`,
        demoId: "format-calendar",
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
        docsUrl: `${DOCS_BASE}/compare/`,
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
        docsUrl: `${DOCS_BASE}/timezone/`,
        demoId: "dst",
    },
    {
        id: "relative",
        name: "Relative & Duration",
        subpath: "stellar-time/relative",
        category: "timezone-dst",
        summary:
            "Deterministic relative time, calendar-aware relative units, and duration formatting",
        keyExports: "formatRelative, formatCalendarRelative, formatDuration",
        useCase: "Activity feeds, calendar-unit labels, SLA elapsed readouts",
        docsUrl: `${DOCS_BASE}/relative/`,
        demoId: "format-calendar",
    },
    {
        id: "interop",
        name: "Interop",
        subpath: "stellar-time/interop",
        category: "timezone-dst",
        summary:
            "Lossless bridges between legacy Date, sub-ms Unix epochs, and Temporal.Instant",
        keyExports:
            "fromDate, toDate, fromUnixSeconds, toUnixSeconds, fromUnixMilliseconds",
        useCase:
            "Boundary adapters for databases, JWT claims, and browser APIs",
        docsUrl: `${DOCS_BASE}/interop/`,
    },
    {
        id: "probe",
        name: "Runtime Probe",
        subpath: "stellar-time/probe",
        category: "timezone-dst",
        summary: "Stage 4 Temporal capability check for lazy polyfill loading",
        keyExports: "hasTemporalSupport, assertTemporalSupport",
        useCase:
            "Loading temporal-polyfill only when native Temporal is absent",
        docsUrl: `${DOCS_BASE}/probe/`,
    },
    {
        id: "interval",
        name: "Intervals",
        subpath: "stellar-time/interval",
        category: "interval-business",
        summary:
            "Immutable date/instant/zoned intervals, set algebra, and non-drifting eachInterval",
        keyExports:
            "dateRange, instantInterval, zonedInterval, subtractAll, merge, gaps, splitBy, eachInterval",
        useCase: "Free-busy availability, billing splits, overlap detection",
        docsUrl: `${DOCS_BASE}/interval/`,
        demoId: "intervals",
    },
    {
        id: "business",
        name: "Business & SLA",
        subpath: "stellar-time/business",
        category: "interval-business",
        summary:
            "Holiday-aware business calendars and bidirectional DST-safe working-hours SLAs",
        keyExports:
            "createBusinessCalendar, addBusinessHours, subtractBusinessHours, nextWorkingTime, eachWorkingInterval",
        useCase: "Support SLA deadlines, settlement dates, holiday observances",
        docsUrl: `${DOCS_BASE}/business/`,
        demoId: "business",
    },
    {
        id: "recurrence",
        name: "Recurrence (RRULE)",
        subpath: "stellar-time/recurrence",
        category: "recurrence-cron",
        summary:
            "Lazy DST-safe RFC 5545 recurrence generator with exdates & strict serialization",
        keyExports:
            "createRecurrenceRule, parseRRule, toRRule, occurrences, occurrencesBetween, nextOccurrence",
        useCase: "Calendar series, billing cycles, nth-weekday meetings",
        docsUrl: `${DOCS_BASE}/recurrence/`,
        demoId: "schedules",
    },
    {
        id: "cron",
        name: "Cron Schedules",
        subpath: "stellar-time/cron",
        category: "recurrence-cron",
        summary:
            "5- and 6-field Vixie cron with AND/OR day matching, fast jumping & DST policies",
        keyExports:
            "parseCron, nextCronRun, previousCronRun, cronRunsBetween, matchesCron",
        useCase:
            "Background job schedulers, timezone-aware maintenance triggers",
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
