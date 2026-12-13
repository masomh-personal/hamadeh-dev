import { useMemo, useState } from "react";
import { nextCronRun, parseCron } from "stellar-time/cron";
import { format } from "stellar-time/format";
import { occurrences, parseRRule, toRRule } from "stellar-time/recurrence";
import { getStellarTimeDemoById } from "@/lib/stellar-time-catalog";
import { TimeWorkbenchFrame, timePillClasses } from "./TimeWorkbenchFrame";

const RRULE_PRESETS = [
    { label: "3rd Tuesday Monthly", rule: "FREQ=MONTHLY;BYDAY=3TU;COUNT=4" },
    { label: "Mon/Wed/Fri Weekly", rule: "FREQ=WEEKLY;BYDAY=MO,WE,FR;COUNT=5" },
] as const;

const CRON_PRESETS = [
    {
        label: "Vixie AND (0 9 */2 * MON)",
        expr: "0 9 */2 * MON",
        note: "v2 Vixie rule: wildcard-step DOM (*/2) is ANDed with MON.",
    },
    {
        label: "Weekdays 9:30 AM",
        expr: "30 9 * * MON-FRI",
        note: "Standard 5-field weekday schedule in America/New_York.",
    },
] as const;

export function RecurrenceCronWorkbench(): React.ReactElement {
    const [rruleIndex, setRruleIndex] = useState(0);
    const [cronIndex, setCronIndex] = useState(0);

    const meta = getStellarTimeDemoById("schedules");
    const rrulePreset = RRULE_PRESETS[rruleIndex] ?? RRULE_PRESETS[0]!;
    const cronPreset = CRON_PRESETS[cronIndex] ?? CRON_PRESETS[0]!;

    const rruleResult = useMemo(() => {
        const dtstart = Temporal.ZonedDateTime.from(
            "2026-06-01T09:00[America/New_York]"
        );
        const parsed = parseRRule(rrulePreset.rule, dtstart);
        const dates = [...occurrences(parsed)].map((zdt) =>
            format(zdt, "ddd MMM D, YYYY h:mm A zzz")
        );
        return { serialized: toRRule(parsed), dates };
    }, [rrulePreset]);

    const cronRuns = useMemo(() => {
        const schedule = parseCron(cronPreset.expr, {
            timeZone: "America/New_York",
            disambiguation: "compatible",
        });
        const runs: string[] = [];
        let cursor = Temporal.ZonedDateTime.from(
            "2026-06-01T00:00:00[America/New_York]"
        );
        for (let i = 0; i < 4; i += 1) {
            const next = nextCronRun(schedule, cursor);
            if (!next) {
                break;
            }
            runs.push(format(next, "ddd MMM D, YYYY h:mm A zzz"));
            cursor = next;
        }
        return runs;
    }, [cronPreset]);

    return (
        <TimeWorkbenchFrame
            meta={meta}
            metrics={[
                { label: "RRULE Count", value: rruleResult.dates.length },
                { label: "Cron Next Runs", value: cronRuns.length },
            ]}
        >
            <div className="space-y-4">
                <p className="rounded-md border border-(--border) bg-surface-bar/70 px-3.5 py-2.5 text-xs leading-relaxed text-content">
                    Compare RFC 5545 calendar recurrence rules on the left with
                    5-field Vixie cron schedules on the right. Switch presets to
                    see how each engine resolves the next timezone-aware runs in
                    America/New_York.
                </p>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-3 rounded-lg border border-(--border) bg-surface-bar p-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                            {RRULE_PRESETS.map((preset, idx) => (
                                <button
                                    key={preset.label}
                                    type="button"
                                    onClick={() => setRruleIndex(idx)}
                                    className={timePillClasses(
                                        rruleIndex === idx
                                    )}
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>
                        <p className="font-mono text-[0.7rem] text-violet">
                            toRRule(rule): {rruleResult.serialized}
                        </p>
                        <ul className="space-y-1.5">
                            {rruleResult.dates.map((dateStr) => (
                                <li
                                    key={dateStr}
                                    className="rounded-md border border-(--border) bg-surface px-3 py-1.5 font-mono text-xs text-heading"
                                >
                                    {dateStr}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="space-y-3 rounded-lg border border-(--border) bg-surface-bar p-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                            {CRON_PRESETS.map((preset, idx) => (
                                <button
                                    key={preset.label}
                                    type="button"
                                    onClick={() => setCronIndex(idx)}
                                    className={timePillClasses(
                                        cronIndex === idx
                                    )}
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>
                        <p className="text-xs text-content-muted">
                            {cronPreset.note}
                        </p>
                        <ul className="space-y-1.5">
                            {cronRuns.map((run) => (
                                <li
                                    key={run}
                                    className="rounded-md border border-(--border) bg-surface px-3 py-1.5 font-mono text-xs text-heading"
                                >
                                    {run}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </TimeWorkbenchFrame>
    );
}
