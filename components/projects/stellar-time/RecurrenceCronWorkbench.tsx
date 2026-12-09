import { useMemo, useState } from "react";
import {
    type CronDisambiguation,
    nextCronRun,
    parseCron,
} from "stellar-time/cron";
import { format } from "stellar-time/format";
import { occurrences, parseRRule, toRRule } from "stellar-time/recurrence";
import {
    getTimeSubpathById,
    type TimeSubpathId,
} from "@/lib/stellar-time-catalog";
import { TimeWorkbenchFrame, timePillClasses } from "./TimeWorkbenchFrame";

interface RecurrenceCronWorkbenchProps {
    selected: TimeSubpathId;
    onSelect: (id: TimeSubpathId) => void;
}

const SUB_TABS: readonly { id: TimeSubpathId; label: string }[] = [
    { id: "recurrence", label: "RFC 5545 RRULE" },
    { id: "cron", label: "DST-Safe Cron" },
];

const RRULE_PRESETS = [
    {
        label: "3rd Tuesday Monthly",
        rrule: "FREQ=MONTHLY;BYDAY=3TU;COUNT=5",
    },
    {
        label: "Biweekly Mon/Wed/Fri",
        rrule: "FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE,FR;COUNT=6",
    },
    {
        label: "Last Friday Monthly",
        rrule: "FREQ=MONTHLY;BYDAY=-1FR;COUNT=5",
    },
] as const;

const CRON_PRESETS = [
    {
        label: "Weekdays 09:30 NY",
        expr: "30 9 * * MON-FRI",
        tz: "America/New_York",
        after: "2026-06-12T10:00:00[America/New_York]",
    },
    {
        label: "Spring-Forward 02:30 NY",
        expr: "30 2 * * *",
        tz: "America/New_York",
        after: "2026-03-07T00:00:00[America/New_York]",
    },
    {
        label: "Every 6h UTC",
        expr: "0 */6 * * *",
        tz: "UTC",
        after: "2026-06-15T00:00:00[UTC]",
    },
] as const;

export function RecurrenceCronWorkbench({
    selected,
    onSelect,
}: RecurrenceCronWorkbenchProps): React.ReactElement {
    const activeId: TimeSubpathId = SUB_TABS.some((t) => t.id === selected)
        ? selected
        : "recurrence";
    const meta = getTimeSubpathById(activeId);

    const [rruleText, setRruleText] = useState<string>(RRULE_PRESETS[0].rrule);

    const [cronExpr, setCronExpr] = useState<string>(CRON_PRESETS[0].expr);
    const [cronTz, setCronTz] = useState<string>(CRON_PRESETS[0].tz);
    const [cronAfter, setCronAfter] = useState<string>(CRON_PRESETS[0].after);
    const [disambiguation, setDisambiguation] =
        useState<CronDisambiguation>("compatible");

    const rruleResult = useMemo(() => {
        try {
            const dtstart = Temporal.ZonedDateTime.from(
                "2026-01-01T09:00:00[America/New_York]"
            );
            const rule = parseRRule(rruleText, dtstart);
            const list: Temporal.ZonedDateTime[] = [];
            for (const occ of occurrences(rule)) {
                list.push(occ);
                if (list.length >= 6) {
                    break;
                }
            }
            return {
                ok: true as const,
                serialized: toRRule(rule),
                list,
            };
        } catch (error) {
            return {
                ok: false as const,
                error: error instanceof Error ? error.message : String(error),
            };
        }
    }, [rruleText]);

    const cronResult = useMemo(() => {
        try {
            const schedule = parseCron(cronExpr, {
                timeZone: cronTz,
                disambiguation,
            });
            let cursor: Temporal.ZonedDateTime | null =
                Temporal.ZonedDateTime.from(cronAfter);
            const runs: Temporal.ZonedDateTime[] = [];
            for (let i = 0; i < 5; i += 1) {
                const next = nextCronRun(schedule, cursor);
                if (!next) {
                    break;
                }
                runs.push(next);
                cursor = next;
            }
            return { ok: true as const, runs };
        } catch (error) {
            return {
                ok: false as const,
                error: error instanceof Error ? error.message : String(error),
            };
        }
    }, [cronExpr, cronTz, cronAfter, disambiguation]);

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

            <TimeWorkbenchFrame meta={meta}>
                {activeId === "recurrence" ? (
                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            {RRULE_PRESETS.map((preset) => (
                                <button
                                    key={preset.label}
                                    type="button"
                                    onClick={() => setRruleText(preset.rrule)}
                                    className={timePillClasses(
                                        rruleText === preset.rrule
                                    )}
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>

                        <label className="block space-y-1 text-xs">
                            <span className="font-mono font-semibold text-content-muted">
                                RFC 5545 RRULE (dtstart: 2026-01-01 09:00
                                America/New_York)
                            </span>
                            <input
                                type="text"
                                value={rruleText}
                                onChange={(e) => setRruleText(e.target.value)}
                                className="w-full rounded-md border border-(--border) bg-surface-bar px-3 py-1.5 font-mono text-xs text-heading"
                            />
                        </label>

                        {rruleResult.ok ? (
                            <div className="rounded-lg border border-violet/35 bg-violet/8 p-4 font-mono text-xs space-y-2">
                                <div className="text-[0.65rem] uppercase tracking-wider text-violet">
                                    toRRule(rule): {rruleResult.serialized}
                                </div>
                                <ol className="space-y-1 text-heading">
                                    {rruleResult.list.map((occ, idx) => (
                                        <li key={occ.toString()}>
                                            <span className="text-content-muted">
                                                #{idx + 1}
                                            </span>{" "}
                                            {format(
                                                occ,
                                                "ddd, MMM D, YYYY [at] HH:mm zzz"
                                            )}
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        ) : (
                            <div className="rounded-lg border border-tertiary/45 bg-tertiary/10 p-3 font-mono text-xs text-tertiary">
                                {rruleResult.error}
                            </div>
                        )}
                    </div>
                ) : null}

                {activeId === "cron" ? (
                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            {CRON_PRESETS.map((preset) => (
                                <button
                                    key={preset.label}
                                    type="button"
                                    onClick={() => {
                                        setCronExpr(preset.expr);
                                        setCronTz(preset.tz);
                                        setCronAfter(preset.after);
                                    }}
                                    className={timePillClasses(
                                        cronExpr === preset.expr &&
                                            cronTz === preset.tz
                                    )}
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <label className="space-y-1 text-xs">
                                <span className="font-mono font-semibold text-content-muted">
                                    Cron Expression
                                </span>
                                <input
                                    type="text"
                                    value={cronExpr}
                                    onChange={(e) =>
                                        setCronExpr(e.target.value)
                                    }
                                    className="w-full rounded-md border border-(--border) bg-surface-bar px-3 py-1.5 font-mono text-xs text-heading"
                                />
                            </label>
                            <label className="space-y-1 text-xs">
                                <span className="font-mono font-semibold text-content-muted">
                                    IANA Time Zone
                                </span>
                                <select
                                    value={cronTz}
                                    onChange={(e) => setCronTz(e.target.value)}
                                    className="w-full rounded-md border border-(--border) bg-surface-bar px-3 py-1.5 font-mono text-xs text-heading"
                                >
                                    <option value="America/New_York">
                                        America/New_York
                                    </option>
                                    <option value="Europe/London">
                                        Europe/London
                                    </option>
                                    <option value="UTC">UTC</option>
                                    <option value="Asia/Tokyo">
                                        Asia/Tokyo
                                    </option>
                                </select>
                            </label>
                            <label className="space-y-1 text-xs">
                                <span className="font-mono font-semibold text-content-muted">
                                    DST Disambiguation
                                </span>
                                <select
                                    value={disambiguation}
                                    onChange={(e) =>
                                        setDisambiguation(
                                            e.target.value as CronDisambiguation
                                        )
                                    }
                                    className="w-full rounded-md border border-(--border) bg-surface-bar px-3 py-1.5 font-mono text-xs text-heading"
                                >
                                    <option value="compatible">
                                        compatible
                                    </option>
                                    <option value="earlier">earlier</option>
                                    <option value="later">later</option>
                                    <option value="reject">reject</option>
                                </select>
                            </label>
                        </div>

                        {cronResult.ok ? (
                            <div className="rounded-lg border border-violet/35 bg-violet/8 p-4 font-mono text-xs space-y-2">
                                <div className="text-[0.65rem] uppercase tracking-wider text-violet">
                                    Next 5 Runs ({cronTz})
                                </div>
                                <ol className="space-y-1 text-heading">
                                    {cronResult.runs.map((run, idx) => (
                                        <li key={run.toString()}>
                                            <span className="text-content-muted">
                                                #{idx + 1}
                                            </span>{" "}
                                            {format(
                                                run,
                                                "ddd, MMM D, YYYY [at] HH:mm:ss zzz"
                                            )}
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        ) : (
                            <div className="rounded-lg border border-tertiary/45 bg-tertiary/10 p-3 font-mono text-xs text-tertiary">
                                {cronResult.error}
                            </div>
                        )}
                    </div>
                ) : null}
            </TimeWorkbenchFrame>
        </div>
    );
}
