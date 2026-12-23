import { useMemo, useState } from "react";
import { format } from "stellar-time/format";
import {
    classifyWallTime,
    isDST,
    nextDSTTransition,
} from "stellar-time/timezone";
import { getStellarTimeDemoById } from "@/lib/stellar-time-catalog";
import { TimeWorkbenchFrame, timePillClasses } from "./TimeWorkbenchFrame";

const SCENARIOS = [
    {
        id: "spring-gap",
        label: "Spring-Forward Gap",
        wallTime: "2026-03-08T02:30:00",
        zone: "America/New_York",
        note: "02:30 never exists on the wall clock when clocks jump from 02:00 to 03:00.",
    },
    {
        id: "fall-fold",
        label: "Fall-Back Fold",
        wallTime: "2026-11-01T01:30:00",
        zone: "America/New_York",
        note: "01:30 happens twice: once in EDT (-04:00) and again in EST (-05:00).",
    },
    {
        id: "unique",
        label: "Normal Summer Day",
        wallTime: "2026-06-15T14:30:00",
        zone: "America/New_York",
        note: "Maps unambiguously to a single exact instant.",
    },
] as const;

type ScenarioId = (typeof SCENARIOS)[number]["id"];

export function TimezoneDstWorkbench(): React.ReactElement {
    const [scenarioId, setScenarioId] = useState<ScenarioId>("spring-gap");
    const meta = getStellarTimeDemoById("dst");

    const scenario =
        SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0]!;

    const result = useMemo(() => {
        const pdt = Temporal.PlainDateTime.from(scenario.wallTime);
        const classification = classifyWallTime(pdt, scenario.zone);
        const probe = Temporal.ZonedDateTime.from(
            `2026-01-15T12:00[${scenario.zone}]`
        );
        const nextTransition = nextDSTTransition(probe);
        const dstActive = isDST(classification.earlier);

        return { classification, nextTransition, dstActive };
    }, [scenario]);

    return (
        <TimeWorkbenchFrame
            meta={meta}
            metrics={[
                { label: "Status", value: result.classification.status },
                { label: "Zone", value: scenario.zone },
            ]}
        >
            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
                    {SCENARIOS.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => setScenarioId(item.id)}
                            className={timePillClasses(scenarioId === item.id)}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>

                <p className="rounded-md border border-(--border) bg-surface-bar/70 px-3.5 py-2.5 text-xs leading-relaxed text-content">
                    {scenario.note}
                </p>

                <div className="space-y-3 rounded-lg border border-(--border) bg-surface-bar p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                        <span className="text-heading">
                            classifyWallTime(&ldquo;{scenario.wallTime}&rdquo;,
                            &ldquo;{scenario.zone}&rdquo;)
                        </span>
                        <span className="rounded border border-violet/45 bg-violet/14 px-2 py-0.5 font-semibold text-violet">
                            status: &quot;{result.classification.status}&quot;
                        </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {result.classification.status === "ambiguous" ? (
                            <>
                                <div className="rounded-md border border-(--border) bg-surface p-3 font-mono text-xs">
                                    <div className="text-[0.65rem] uppercase text-content-muted">
                                        Earlier Instant (DST)
                                    </div>
                                    <div className="mt-1 text-heading">
                                        {format(
                                            result.classification.earlier,
                                            "MMM D, h:mm A zzz (Z)"
                                        )}
                                    </div>
                                </div>
                                <div className="rounded-md border border-(--border) bg-surface p-3 font-mono text-xs">
                                    <div className="text-[0.65rem] uppercase text-content-muted">
                                        Later Instant (Standard)
                                    </div>
                                    <div className="mt-1 text-heading">
                                        {format(
                                            result.classification.later,
                                            "MMM D, h:mm A zzz (Z)"
                                        )}
                                    </div>
                                </div>
                            </>
                        ) : result.classification.status === "skipped" ? (
                            <>
                                <div className="rounded-md border border-(--border) bg-surface p-3 font-mono text-xs">
                                    <div className="text-[0.65rem] uppercase text-content-muted">
                                        disambiguation: &quot;earlier&quot;
                                    </div>
                                    <div className="mt-1 text-heading">
                                        {format(
                                            result.classification.earlier,
                                            "MMM D, h:mm A zzz (Z)"
                                        )}
                                    </div>
                                </div>
                                <div className="rounded-md border border-(--border) bg-surface p-3 font-mono text-xs">
                                    <div className="text-[0.65rem] uppercase text-content-muted">
                                        disambiguation: &quot;later&quot;
                                    </div>
                                    <div className="mt-1 text-heading">
                                        {format(
                                            result.classification.later,
                                            "MMM D, h:mm A zzz (Z)"
                                        )}
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="rounded-md border border-(--border) bg-surface p-3 font-mono text-xs sm:col-span-2">
                                <div className="text-[0.65rem] uppercase text-content-muted">
                                    Resolved ZonedDateTime (isDST:{" "}
                                    {String(result.dstActive)})
                                </div>
                                <div className="mt-1 text-heading">
                                    {format(
                                        result.classification.earlier,
                                        "dddd, MMM D YYYY h:mm A zzz (Z)"
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {result.nextTransition ? (
                        <p className="font-mono text-xs text-content-muted">
                            Next DST transition after Jan 15, 2026:{" "}
                            <span className="text-heading">
                                {format(
                                    result.nextTransition,
                                    "MMM D, YYYY h:mm A zzz"
                                )}
                            </span>
                        </p>
                    ) : null}
                </div>
            </div>
        </TimeWorkbenchFrame>
    );
}
