import { useMemo, useState } from "react";
import {
    type DayOfWeek,
    fiscalQuarter,
    fiscalYear,
    isLeapYear,
    isWeekend,
    monthGrid,
    quarterOfYear,
} from "stellar-time/calendar";
import { compareTemporal, sortAsc } from "stellar-time/compare";
import { format } from "stellar-time/format";
import { parsePlainDate } from "stellar-time/parse";
import {
    getTimeSubpathById,
    type TimeSubpathId,
} from "@/lib/stellar-time-catalog";
import { TimeWorkbenchFrame, timePillClasses } from "./TimeWorkbenchFrame";

interface FormatCalendarWorkbenchProps {
    selected: TimeSubpathId;
    onSelect: (id: TimeSubpathId) => void;
}

const SUB_TABS: readonly { id: TimeSubpathId; label: string }[] = [
    { id: "format", label: "Format" },
    { id: "parse", label: "Strict Parse" },
    { id: "calendar", label: "Calendar & Fiscal" },
    { id: "compare", label: "Compare" },
];

const PATTERN_PRESETS = [
    { label: "Full Date", pattern: "dddd, MMMM D, YYYY" },
    { label: "Short Stamp", pattern: "MMM D, YYYY" },
    { label: "RFC-Style", pattern: "ddd, DD MMM YYYY" },
    { label: "Escaped Literal", pattern: "[Week of] MMMM D, YYYY" },
] as const;

const LOCALE_PRESETS = ["en-US", "fr-FR", "de-DE", "es-ES", "ja-JP"] as const;

const PARSE_SAMPLES = [
    { label: "Valid ISO", input: "2026-06-15", pattern: "YYYY-MM-DD" },
    { label: "Leap Day 2024", input: "2024-02-29", pattern: "YYYY-MM-DD" },
    {
        label: "Invalid Feb 30 (Rejects)",
        input: "2026-02-30",
        pattern: "YYYY-MM-DD",
    },
    { label: "US Slash", input: "12/09/2026", pattern: "MM/DD/YYYY" },
] as const;

const WEEKDAY_HEADERS_MON = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const WEEKDAY_HEADERS_SUN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function FormatCalendarWorkbench({
    selected,
    onSelect,
}: FormatCalendarWorkbenchProps): React.ReactElement {
    const activeId: TimeSubpathId = SUB_TABS.some((t) => t.id === selected)
        ? selected
        : "format";
    const meta = getTimeSubpathById(activeId);

    const [dateStr, setDateStr] = useState("2026-10-15");
    const [pattern, setPattern] = useState("dddd, MMMM D, YYYY");
    const [locale, setLocale] =
        useState<(typeof LOCALE_PRESETS)[number]>("en-US");

    const [parseInput, setParseInput] = useState("2026-02-30");
    const [parsePattern, setParsePattern] = useState("YYYY-MM-DD");

    const [yearMonthStr, setYearMonthStr] = useState("2026-10");
    const [weekStartsOn, setWeekStartsOn] = useState<DayOfWeek>(1);
    const [fixedWeeks, setFixedWeeks] = useState(true);
    const [fiscalStartMonth, setFiscalStartMonth] = useState<number>(10);

    const formattedResult = useMemo(() => {
        try {
            const plain = parsePlainDate(dateStr, "YYYY-MM-DD");
            return {
                ok: true as const,
                output: format(plain, pattern, { locale }),
                iso: plain.toString(),
                quarter: quarterOfYear(plain),
            };
        } catch (error) {
            return {
                ok: false as const,
                error: error instanceof Error ? error.message : String(error),
            };
        }
    }, [dateStr, pattern, locale]);

    const parseResult = useMemo(() => {
        try {
            const parsed = parsePlainDate(parseInput, parsePattern);
            return {
                ok: true as const,
                iso: parsed.toString(),
                dayOfWeek: format(parsed, "dddd", { locale: "en-US" }),
                leap: isLeapYear(parsed),
            };
        } catch (error) {
            return {
                ok: false as const,
                error: error instanceof Error ? error.message : String(error),
            };
        }
    }, [parseInput, parsePattern]);

    const calendarData = useMemo(() => {
        const ym = Temporal.PlainYearMonth.from(yearMonthStr);
        const weeks = monthGrid(ym, { weekStartsOn, fixedWeeks });
        const anchor = ym.toPlainDate({ day: 15 });
        return {
            ym,
            weeks,
            fy: fiscalYear(anchor, { startMonth: fiscalStartMonth }),
            fq: fiscalQuarter(anchor, { startMonth: fiscalStartMonth }),
            cq: quarterOfYear(anchor),
            leap: isLeapYear(ym),
        };
    }, [yearMonthStr, weekStartsOn, fixedWeeks, fiscalStartMonth]);

    const compareDemo = useMemo(() => {
        const raw = [
            Temporal.PlainDate.from("2026-12-09"),
            Temporal.PlainDate.from("2026-03-08"),
            Temporal.PlainDate.from("2026-10-15"),
            Temporal.PlainDate.from("2026-01-01"),
        ];
        const sorted = sortAsc(raw);
        const diff = compareTemporal(raw[0]!, raw[1]!);
        return { raw, sorted, diff };
    }, []);

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
                {SUB_TABS.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => onSelect(tab.id)}
                        className={timePillClasses(activeId === tab.id)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <TimeWorkbenchFrame
                meta={meta}
                metrics={
                    activeId === "calendar"
                        ? [
                              {
                                  label: "Grid Rows",
                                  value: `${calendarData.weeks.length} x 7`,
                              },
                              {
                                  label: "Fiscal",
                                  value: `FY${calendarData.fy} Q${calendarData.fq}`,
                              },
                          ]
                        : undefined
                }
            >
                {activeId === "format" ? (
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <label className="space-y-1 text-xs">
                                <span className="font-mono font-semibold text-content-muted">
                                    PlainDate (YYYY-MM-DD)
                                </span>
                                <input
                                    type="date"
                                    value={dateStr}
                                    onChange={(e) => setDateStr(e.target.value)}
                                    className="w-full rounded-md border border-(--border) bg-surface-bar px-3 py-1.5 font-mono text-xs text-heading"
                                />
                            </label>

                            <label className="space-y-1 text-xs">
                                <span className="font-mono font-semibold text-content-muted">
                                    Token Pattern
                                </span>
                                <input
                                    type="text"
                                    value={pattern}
                                    onChange={(e) => setPattern(e.target.value)}
                                    className="w-full rounded-md border border-(--border) bg-surface-bar px-3 py-1.5 font-mono text-xs text-heading"
                                />
                            </label>

                            <label className="space-y-1 text-xs">
                                <span className="font-mono font-semibold text-content-muted">
                                    BCP 47 Locale
                                </span>
                                <select
                                    value={locale}
                                    onChange={(e) =>
                                        setLocale(
                                            e.target
                                                .value as (typeof LOCALE_PRESETS)[number]
                                        )
                                    }
                                    className="w-full rounded-md border border-(--border) bg-surface-bar px-3 py-1.5 font-mono text-xs text-heading"
                                >
                                    {LOCALE_PRESETS.map((loc) => (
                                        <option key={loc} value={loc}>
                                            {loc}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {PATTERN_PRESETS.map((preset) => (
                                <button
                                    key={preset.label}
                                    type="button"
                                    onClick={() => setPattern(preset.pattern)}
                                    className={timePillClasses(
                                        pattern === preset.pattern
                                    )}
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>

                        <div className="rounded-lg border border-violet/35 bg-violet/8 p-4">
                            <div className="font-mono text-[0.65rem] uppercase tracking-wider text-violet">
                                format(plainDate, pattern, &#123; locale &#125;)
                            </div>
                            {formattedResult.ok ? (
                                <p className="mt-1.5 font-mono text-base font-bold text-heading sm:text-lg">
                                    {formattedResult.output}
                                </p>
                            ) : (
                                <p className="mt-1.5 font-mono text-xs text-tertiary">
                                    Error: {formattedResult.error}
                                </p>
                            )}
                        </div>
                    </div>
                ) : null}

                {activeId === "parse" ? (
                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            {PARSE_SAMPLES.map((sample) => (
                                <button
                                    key={sample.label}
                                    type="button"
                                    onClick={() => {
                                        setParseInput(sample.input);
                                        setParsePattern(sample.pattern);
                                    }}
                                    className={timePillClasses(
                                        parseInput === sample.input &&
                                            parsePattern === sample.pattern
                                    )}
                                >
                                    {sample.label}
                                </button>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <label className="space-y-1 text-xs">
                                <span className="font-mono font-semibold text-content-muted">
                                    Input String
                                </span>
                                <input
                                    type="text"
                                    value={parseInput}
                                    onChange={(e) =>
                                        setParseInput(e.target.value)
                                    }
                                    className="w-full rounded-md border border-(--border) bg-surface-bar px-3 py-1.5 font-mono text-xs text-heading"
                                />
                            </label>
                            <label className="space-y-1 text-xs">
                                <span className="font-mono font-semibold text-content-muted">
                                    Expected Pattern
                                </span>
                                <input
                                    type="text"
                                    value={parsePattern}
                                    onChange={(e) =>
                                        setParsePattern(e.target.value)
                                    }
                                    className="w-full rounded-md border border-(--border) bg-surface-bar px-3 py-1.5 font-mono text-xs text-heading"
                                />
                            </label>
                        </div>

                        <div
                            className={`rounded-lg border p-4 font-mono text-xs ${
                                parseResult.ok
                                    ? "border-secondary/40 bg-secondary/10 text-heading"
                                    : "border-tertiary/45 bg-tertiary/10 text-heading"
                            }`}
                        >
                            {parseResult.ok ? (
                                <div className="space-y-1">
                                    <div className="font-bold text-secondary">
                                        Parsed Temporal.PlainDate:{" "}
                                        {parseResult.iso}
                                    </div>
                                    <div className="text-content-muted">
                                        Weekday: {parseResult.dayOfWeek} · Leap
                                        year: {parseResult.leap ? "yes" : "no"}
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-1">
                                    <div className="font-bold text-tertiary">
                                        Rejected with RangeError (no silent
                                        rollover)
                                    </div>
                                    <div className="text-content-muted">
                                        {parseResult.error}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                ) : null}

                {activeId === "calendar" ? (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-end gap-3">
                            <label className="space-y-1 text-xs">
                                <span className="font-mono font-semibold text-content-muted">
                                    Year-Month
                                </span>
                                <select
                                    value={yearMonthStr}
                                    onChange={(e) =>
                                        setYearMonthStr(e.target.value)
                                    }
                                    className="block rounded-md border border-(--border) bg-surface-bar px-3 py-1.5 font-mono text-xs text-heading"
                                >
                                    <option value="2026-02">
                                        2026-02 (Feb)
                                    </option>
                                    <option value="2026-06">
                                        2026-06 (Jun)
                                    </option>
                                    <option value="2026-10">
                                        2026-10 (Oct)
                                    </option>
                                    <option value="2026-12">
                                        2026-12 (Dec)
                                    </option>
                                </select>
                            </label>

                            <label className="space-y-1 text-xs">
                                <span className="font-mono font-semibold text-content-muted">
                                    Fiscal Start Month
                                </span>
                                <select
                                    value={fiscalStartMonth}
                                    onChange={(e) =>
                                        setFiscalStartMonth(
                                            Number(e.target.value)
                                        )
                                    }
                                    className="block rounded-md border border-(--border) bg-surface-bar px-3 py-1.5 font-mono text-xs text-heading"
                                >
                                    <option value={1}>January (Cal)</option>
                                    <option value={4}>April (UK/JP)</option>
                                    <option value={7}>July (AU)</option>
                                    <option value={10}>October (US Fed)</option>
                                </select>
                            </label>

                            <button
                                type="button"
                                onClick={() =>
                                    setWeekStartsOn(weekStartsOn === 1 ? 7 : 1)
                                }
                                className={timePillClasses(true)}
                            >
                                Week Starts:{" "}
                                {weekStartsOn === 1 ? "Mon (ISO)" : "Sun"}
                            </button>

                            <button
                                type="button"
                                onClick={() => setFixedWeeks((prev) => !prev)}
                                className={timePillClasses(fixedWeeks)}
                            >
                                fixedWeeks: {fixedWeeks ? "true (6)" : "false"}
                            </button>
                        </div>

                        <div className="overflow-x-auto rounded-lg border border-(--border) bg-surface-bar p-3">
                            <div className="grid grid-cols-7 gap-1 text-center font-mono text-[0.65rem] font-semibold uppercase tracking-wider text-content-muted">
                                {(weekStartsOn === 1
                                    ? WEEKDAY_HEADERS_MON
                                    : WEEKDAY_HEADERS_SUN
                                ).map((day) => (
                                    <div key={day} className="py-1">
                                        {day}
                                    </div>
                                ))}
                            </div>
                            <div className="mt-1 space-y-1">
                                {calendarData.weeks.map((week, rowIdx) => (
                                    <div
                                        key={week[0]?.toString() ?? rowIdx}
                                        className="grid grid-cols-7 gap-1 text-center font-mono text-xs"
                                    >
                                        {week.map((day) => {
                                            const inMonth =
                                                day.month ===
                                                calendarData.ym.month;
                                            const weekend = isWeekend(day);
                                            return (
                                                <div
                                                    key={day.toString()}
                                                    className={`rounded-md py-1.5 tabular-nums ${
                                                        inMonth
                                                            ? weekend
                                                                ? "border border-violet/35 bg-violet/12 font-semibold text-violet"
                                                                : "border border-(--border) bg-surface font-semibold text-heading"
                                                            : "text-content-muted/45"
                                                    }`}
                                                >
                                                    {day.day}
                                                </div>
                                            );
                                        })}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <p className="font-mono text-xs text-content-muted">
                            Calendar Quarter: Q{calendarData.cq} · Fiscal
                            Period: FY{calendarData.fy} Q{calendarData.fq} (
                            startMonth={fiscalStartMonth}) · Leap Year:{" "}
                            {calendarData.leap ? "Yes" : "No"}
                        </p>
                    </div>
                ) : null}

                {activeId === "compare" ? (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="rounded-lg border border-(--border) bg-surface-bar p-3.5 font-mono text-xs">
                            <div className="text-[0.65rem] uppercase tracking-wider text-content-muted">
                                Unsorted Input
                            </div>
                            <ul className="mt-2 space-y-1 text-heading">
                                {compareDemo.raw.map((d) => (
                                    <li key={d.toString()}>{d.toString()}</li>
                                ))}
                            </ul>
                        </div>
                        <div className="rounded-lg border border-violet/35 bg-violet/8 p-3.5 font-mono text-xs">
                            <div className="text-[0.65rem] uppercase tracking-wider text-violet">
                                sortAsc(dates) · compareTemporal
                            </div>
                            <ul className="mt-2 space-y-1 font-semibold text-heading">
                                {compareDemo.sorted.map((d) => (
                                    <li key={d.toString()}>{d.toString()}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                ) : null}
            </TimeWorkbenchFrame>
        </div>
    );
}
