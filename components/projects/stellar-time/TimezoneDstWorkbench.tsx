import { useMemo, useState } from "react";
import { format } from "stellar-time/format";
import { fromDate, fromUnixSeconds, toUnixSeconds } from "stellar-time/interop";
import { hasTemporalSupport } from "stellar-time/probe";
import { formatDuration, formatRelative } from "stellar-time/relative";
import {
    classifyWallTime,
    compareTimeZones,
    formatTimeZoneName,
    getTimeZoneOffset,
    isDST,
    nextDSTTransition,
} from "stellar-time/timezone";
import {
    getTimeSubpathById,
    type TimeSubpathId,
} from "@/lib/stellar-time-catalog";
import { TimeWorkbenchFrame, timePillClasses } from "./TimeWorkbenchFrame";

interface TimezoneDstWorkbenchProps {
    selected: TimeSubpathId;
    onSelect: (id: TimeSubpathId) => void;
    temporalMode: "native" | "polyfilled";
}

const SUB_TABS: readonly { id: TimeSubpathId; label: string }[] = [
    { id: "timezone", label: "Timezone & DST" },
    { id: "relative", label: "Relative & Duration" },
    { id: "interop", label: "Date / Unix Interop" },
    { id: "probe", label: "Runtime Probe" },
];

const DST_SCENARIOS = [
    {
        id: "spring-gap",
        label: "Spring-Forward Gap (Skipped)",
        wallTime: "2026-03-08T02:30:00",
        timeZone: "America/New_York",
        note: "Clocks jump 02:00 -> 03:00 EDT; 02:30 never exists.",
    },
    {
        id: "fall-fold",
        label: "Fall-Back Fold (Ambiguous)",
        wallTime: "2026-11-01T01:30:00",
        timeZone: "America/New_York",
        note: "Clocks repeat 01:00-02:00; 01:30 occurs twice (EDT & EST).",
    },
    {
        id: "summer-unique",
        label: "Summer Normal (Unique)",
        wallTime: "2026-06-15T14:30:00",
        timeZone: "America/New_York",
        note: "Standard summer afternoon with a single unambiguous instant.",
    },
    {
        id: "tokyo-no-dst",
        label: "No-DST Zone (Asia/Tokyo)",
        wallTime: "2026-06-15T14:30:00",
        timeZone: "Asia/Tokyo",
        note: "Japan does not observe DST; nextDSTTransition returns null.",
    },
] as const;

export function TimezoneDstWorkbench({
    selected,
    onSelect,
    temporalMode,
}: TimezoneDstWorkbenchProps): React.ReactElement {
    const activeId: TimeSubpathId = SUB_TABS.some((t) => t.id === selected)
        ? selected
        : "timezone";
    const meta = getTimeSubpathById(activeId);

    const [scenarioId, setScenarioId] =
        useState<(typeof DST_SCENARIOS)[number]["id"]>("spring-gap");
    const [offsetHours, setOffsetHours] = useState<number>(48);

    const scenario =
        DST_SCENARIOS.find((s) => s.id === scenarioId) ?? DST_SCENARIOS[0];

    const dstInspection = useMemo(() => {
        const pdt = Temporal.PlainDateTime.from(scenario.wallTime);
        const classification = classifyWallTime(pdt, scenario.timeZone);
        const transition = nextDSTTransition(classification.later);
        const zoneName = formatTimeZoneName(classification.later, {
            style: "long",
        });
        const dstActive = isDST(classification.later);
        const diffSeconds = compareTimeZones(
            "Europe/London",
            scenario.timeZone,
            classification.later.toInstant()
        );
        const utcOffset = getTimeZoneOffset(
            scenario.timeZone,
            classification.later.toInstant()
        );
        return {
            classification,
            transition,
            zoneName,
            dstActive,
            diffHours: diffSeconds / 3600,
            utcOffset,
        };
    }, [scenario]);

    const relativeDemo = useMemo(() => {
        const base = Temporal.Instant.from("2026-06-15T12:00:00Z");
        const target = base.add({ hours: offsetHours });
        const label = formatRelative(target, { now: base, locale: "en-US" });
        const dur = formatDuration(
            Temporal.Duration.from({
                hours: Math.abs(offsetHours),
                minutes: 25,
            })
        );
        return { base, target, label, dur };
    }, [offsetHours]);

    const interopDemo = useMemo(() => {
        const jsDate = new Date("2026-06-15T14:30:00Z");
        const instant = fromDate(jsDate);
        const unixSeconds = toUnixSeconds(instant);
        const roundTrip = fromUnixSeconds(unixSeconds);
        return {
            jsIso: jsDate.toISOString(),
            instantIso: instant.toString(),
            unixSeconds,
            roundTripIso: roundTrip.toString(),
        };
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
                    activeId === "timezone"
                        ? [
                              {
                                  label: "Status",
                                  value: dstInspection.classification.status,
                              },
                              {
                                  label: "UTC Offset",
                                  value: dstInspection.utcOffset,
                              },
                          ]
                        : undefined
                }
            >
                {activeId === "timezone" ? (
                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            {DST_SCENARIOS.map((item) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => setScenarioId(item.id)}
                                    className={timePillClasses(
                                        scenarioId === item.id
                                    )}
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>

                        <p className="text-content-muted text-xs">
                            {scenario.note}
                        </p>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="rounded-lg border border-violet/35 bg-violet/8 p-3.5 font-mono text-xs space-y-1.5">
                                <div className="text-[0.65rem] uppercase tracking-wider text-violet">
                                    classifyWallTime({scenario.wallTime})
                                </div>
                                <div className="text-sm font-bold text-heading">
                                    status: &quot;
                                    {dstInspection.classification.status}&quot;
                                </div>
                                <div className="text-content-muted">
                                    earlier:{" "}
                                    <span className="text-heading">
                                        {dstInspection.classification.earlier.toString()}
                                    </span>
                                </div>
                                <div className="text-content-muted">
                                    later:{" "}
                                    <span className="text-heading">
                                        {dstInspection.classification.later.toString()}
                                    </span>
                                </div>
                            </div>

                            <div className="rounded-lg border border-(--border) bg-surface-bar p-3.5 font-mono text-xs space-y-1.5">
                                <div className="text-[0.65rem] uppercase tracking-wider text-content-muted">
                                    Zone Diagnostics ({scenario.timeZone})
                                </div>
                                <div className="text-heading">
                                    Zone: {dstInspection.zoneName}
                                </div>
                                <div className="text-content-muted">
                                    isDST:{" "}
                                    <span className="font-semibold text-heading">
                                        {dstInspection.dstActive
                                            ? "true"
                                            : "false"}
                                    </span>{" "}
                                    · vs London:{" "}
                                    <span className="font-semibold text-heading">
                                        {dstInspection.diffHours >= 0
                                            ? `+${dstInspection.diffHours}h`
                                            : `${dstInspection.diffHours}h`}
                                    </span>
                                </div>
                                <div className="text-content-muted">
                                    nextDSTTransition:{" "}
                                    <span className="text-heading">
                                        {dstInspection.transition
                                            ? format(
                                                  dstInspection.transition,
                                                  "MMM D, YYYY HH:mm zzz"
                                              )
                                            : "null (no DST transitions)"}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : null}

                {activeId === "relative" ? (
                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            {[-72, -3, 2, 48, 168].map((hrs) => (
                                <button
                                    key={hrs}
                                    type="button"
                                    onClick={() => setOffsetHours(hrs)}
                                    className={timePillClasses(
                                        offsetHours === hrs
                                    )}
                                >
                                    {hrs > 0 ? `+${hrs}h` : `${hrs}h`}
                                </button>
                            ))}
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="rounded-lg border border-violet/35 bg-violet/8 p-3.5 font-mono text-xs">
                                <div className="text-[0.65rem] uppercase tracking-wider text-violet">
                                    formatRelative(target, base)
                                </div>
                                <div className="mt-1.5 text-base font-bold text-heading">
                                    {relativeDemo.label}
                                </div>
                            </div>
                            <div className="rounded-lg border border-(--border) bg-surface-bar p-3.5 font-mono text-xs">
                                <div className="text-[0.65rem] uppercase tracking-wider text-content-muted">
                                    formatDuration(&#123; hours, minutes: 25
                                    &#125;)
                                </div>
                                <div className="mt-1.5 text-base font-bold text-heading">
                                    {relativeDemo.dur}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : null}

                {activeId === "interop" ? (
                    <div className="rounded-lg border border-(--border) bg-surface-bar p-4 font-mono text-xs space-y-1.5">
                        <div className="text-content-muted">
                            JS Date:{" "}
                            <span className="text-heading">
                                {interopDemo.jsIso}
                            </span>
                        </div>
                        <div className="text-content-muted">
                            fromDate(date):{" "}
                            <span className="text-violet font-semibold">
                                {interopDemo.instantIso}
                            </span>
                        </div>
                        <div className="text-content-muted">
                            toUnixSeconds(instant):{" "}
                            <span className="text-heading">
                                {interopDemo.unixSeconds}
                            </span>
                        </div>
                        <div className="text-content-muted">
                            fromUnixSeconds(epoch):{" "}
                            <span className="text-secondary font-semibold">
                                {interopDemo.roundTripIso}
                            </span>
                        </div>
                    </div>
                ) : null}

                {activeId === "probe" ? (
                    <div className="rounded-lg border border-violet/35 bg-violet/8 p-4 font-mono text-xs space-y-1.5">
                        <div className="text-sm font-bold text-heading">
                            hasTemporalSupport():{" "}
                            <span className="text-secondary">
                                {String(hasTemporalSupport())}
                            </span>
                        </div>
                        <div className="text-content-muted">
                            Active runtime engine on this page:{" "}
                            <span className="font-semibold text-heading">
                                {temporalMode === "native"
                                    ? "Native Browser Stage 4 Temporal (0 KB polyfill)"
                                    : "Lazy-loaded temporal-polyfill/global fallback"}
                            </span>
                        </div>
                    </div>
                ) : null}
            </TimeWorkbenchFrame>
        </div>
    );
}
