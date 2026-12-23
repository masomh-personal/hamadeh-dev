import { useMemo, useState } from "react";
import {
    fiscalQuarter,
    fiscalYear,
    localeWeekSettings,
    monthGrid,
} from "stellar-time/calendar";
import { format, formatIsoWeekDate } from "stellar-time/format";
import { parseIsoWeekDate, parsePlainDate } from "stellar-time/parse";
import { formatCalendarRelative } from "stellar-time/relative";
import { getStellarTimeDemoById } from "@/lib/stellar-time-catalog";
import { TimeWorkbenchFrame, timePillClasses } from "./TimeWorkbenchFrame";

const LOCALES = ["en-US", "de-DE", "ar-EG"] as const;

export function FormatCalendarWorkbench(): React.ReactElement {
    const [parseInput, setParseInput] = useState("2026-02-30");
    const [locale, setLocale] = useState<(typeof LOCALES)[number]>("en-US");

    const meta = getStellarTimeDemoById("format-calendar");

    const parseResult = useMemo(() => {
        try {
            const parsed = parsePlainDate(parseInput, "YYYY-MM-DD");
            return {
                ok: true as const,
                formatted: format(parsed, "dddd, MMMM D, YYYY", { locale }),
                isoWeek: formatIsoWeekDate(parsed),
                roundTrip: parseIsoWeekDate(
                    formatIsoWeekDate(parsed)
                ).toString(),
            };
        } catch (err) {
            return {
                ok: false as const,
                error:
                    err instanceof Error
                        ? `${err.name}: ${err.message}`
                        : "Invalid date",
            };
        }
    }, [parseInput, locale]);

    const calendarSummary = useMemo(() => {
        const weekInfo = localeWeekSettings(locale);
        const ym = Temporal.PlainYearMonth.from("2026-10");
        const weeks = monthGrid(ym, {
            weekStartsOn: weekInfo.firstDay,
            fixedWeeks: true,
        });
        const oct15 = Temporal.PlainDate.from("2026-10-15");
        const nov15 = Temporal.PlainDate.from("2026-11-15");

        return {
            firstDay: weekInfo.firstDay,
            weekend: weekInfo.weekend,
            rowCount: weeks.length,
            fy: fiscalYear(oct15, { startMonth: 10 }),
            fq: fiscalQuarter(oct15, { startMonth: 10 }),
            relative: formatCalendarRelative(nov15, {
                now: oct15,
                unit: "month",
                locale,
            }),
        };
    }, [locale]);

    return (
        <TimeWorkbenchFrame
            meta={meta}
            metrics={[
                {
                    label: "Fiscal (Oct)",
                    value: `FY${calendarSummary.fy} Q${calendarSummary.fq}`,
                },
                {
                    label: "Week Starts",
                    value: `ISO ${calendarSummary.firstDay}`,
                },
                { label: "Grid Rows", value: calendarSummary.rowCount },
            ]}
        >
            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
                    <span className="font-mono text-xs text-content-muted">
                        Locale:
                    </span>
                    {LOCALES.map((loc) => (
                        <button
                            key={loc}
                            type="button"
                            onClick={() => setLocale(loc)}
                            className={timePillClasses(locale === loc)}
                        >
                            {loc}
                        </button>
                    ))}
                    <button
                        type="button"
                        onClick={() => setParseInput("2026-02-30")}
                        className={timePillClasses(parseInput === "2026-02-30")}
                    >
                        Test Invalid (2026-02-30)
                    </button>
                    <button
                        type="button"
                        onClick={() => setParseInput("2027-01-01")}
                        className={timePillClasses(parseInput === "2027-01-01")}
                    >
                        Test ISO Week Edge (2027-01-01)
                    </button>
                </div>

                <p className="rounded-md border border-(--border) bg-surface-bar/70 px-3.5 py-2.5 text-xs leading-relaxed text-content">
                    {parseResult.ok
                        ? `Valid date "${parseInput}" parsed cleanly and mapped to ISO week ${parseResult.isoWeek}. Switch locales above to see how week start days and calendar-relative labels adapt.`
                        : `Unlike JS Date (which silently rolls Feb 30 into Mar 2), strict parsePlainDate immediately rejects "${parseInput}". Try clicking "Test ISO Week Edge (2027-01-01)" next.`}
                </p>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-2 rounded-lg border border-(--border) bg-surface-bar p-4">
                        <label
                            htmlFor="strict-parse-input"
                            className="block font-mono text-xs font-bold text-violet"
                        >
                            parsePlainDate(input, &quot;YYYY-MM-DD&quot;)
                        </label>
                        <input
                            id="strict-parse-input"
                            type="text"
                            value={parseInput}
                            onChange={(e) => setParseInput(e.target.value)}
                            className="w-full rounded-md border border-(--border) bg-surface px-3 py-1.5 font-mono text-xs text-heading focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-violet/60"
                        />
                        {parseResult.ok ? (
                            <div className="space-y-1 rounded-md border border-secondary/40 bg-secondary/10 p-3 font-mono text-xs">
                                <div className="font-semibold text-heading">
                                    {parseResult.formatted}
                                </div>
                                <div className="text-content-muted">
                                    formatIsoWeekDate:{" "}
                                    <span className="text-secondary">
                                        {parseResult.isoWeek}
                                    </span>{" "}
                                    → {parseResult.roundTrip}
                                </div>
                            </div>
                        ) : (
                            <div className="rounded-md border border-primary/40 bg-primary/10 p-3 font-mono text-xs text-primary">
                                Rejected with {parseResult.error}
                            </div>
                        )}
                    </div>

                    <div className="space-y-2 rounded-lg border border-(--border) bg-surface-bar p-4 font-mono text-xs">
                        <p className="font-bold text-secondary">
                            v2 localeWeekSettings &amp; formatCalendarRelative
                        </p>
                        <div className="rounded-md border border-(--border) bg-surface p-3 space-y-1.5">
                            <div className="flex justify-between">
                                <span className="text-content-muted">
                                    localeWeekSettings(&quot;{locale}&quot;)
                                </span>
                                <span className="text-heading">
                                    firstDay: {calendarSummary.firstDay},
                                    weekend: [
                                    {calendarSummary.weekend.join(",")}]
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-content-muted">
                                    Oct 15 → Nov 15 (month)
                                </span>
                                <span className="text-violet font-semibold">
                                    &ldquo;{calendarSummary.relative}&rdquo;
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-content-muted">
                                    Fiscal (startMonth: 10)
                                </span>
                                <span className="text-heading">
                                    FY{calendarSummary.fy} Q{calendarSummary.fq}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </TimeWorkbenchFrame>
    );
}
