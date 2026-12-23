import { useMemo, useState } from "react";
import { IntervalTree } from "stellar-ds/interval-tree";
import { getStellarDsDemoById } from "@/lib/stellar-ds-catalog";
import {
    controlButtonClasses,
    primaryControlButtonClasses,
    WorkbenchFrame,
} from "./WorkbenchFrame";

const INITIAL_WINDOWS: readonly [number, number, string][] = [
    [9, 11, "Deploy Window"],
    [10, 13, "On-Call Shift"],
    [12, 14, "Database Migration"],
    [15, 17, "Load Test"],
    [16, 18, "Release Freeze"],
];

const HOURS_START = 8;
const HOURS_END = 19;
const TOTAL_SPAN = HOURS_END - HOURS_START;

export function IntervalTreeWorkbench(): React.ReactElement {
    const [stabHour, setStabHour] = useState(12);
    const [rangeStart, setRangeStart] = useState(10);
    const [rangeEnd, setRangeEnd] = useState(13);

    const meta = getStellarDsDemoById("interval");

    const { all, stabbingHits, rangeHits } = useMemo(() => {
        const tree = IntervalTree.from(INITIAL_WINDOWS);
        return {
            all: tree.toArray(),
            stabbingHits: [...tree.atPoint(stabHour)],
            rangeHits: [...tree.overlaps(rangeStart, rangeEnd)],
        };
    }, [stabHour, rangeStart, rangeEnd]);

    const rangeHitKeys = new Set(
        rangeHits.map(([s, e, v]) => `${s}-${e}-${v}`)
    );

    return (
        <WorkbenchFrame
            meta={meta}
            metrics={[
                { label: "Intervals", value: all.length },
                { label: `atPoint(${stabHour})`, value: stabbingHits.length },
                {
                    label: `overlaps(${rangeStart}..${rangeEnd})`,
                    value: rangeHits.length,
                },
            ]}
        >
            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-center gap-3 md:justify-start">
                    <div className="flex items-center gap-2 font-mono text-xs text-content-muted">
                        <label htmlFor="interval-stab-hour">
                            atPoint({stabHour}:00)
                        </label>
                        <input
                            id="interval-stab-hour"
                            type="range"
                            min={HOURS_START}
                            max={HOURS_END}
                            value={stabHour}
                            onChange={(e) =>
                                setStabHour(Number(e.target.value))
                            }
                            className="accent-primary"
                        />
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-1.5 md:justify-start">
                        {(
                            [
                                [10, 13],
                                [13, 16],
                                [15, 18],
                            ] as const
                        ).map(([s, e]) => (
                            <button
                                key={`${s}-${e}`}
                                type="button"
                                onClick={() => {
                                    setRangeStart(s);
                                    setRangeEnd(e);
                                }}
                                className={
                                    rangeStart === s && rangeEnd === e
                                        ? primaryControlButtonClasses
                                        : controlButtonClasses
                                }
                            >
                                overlaps({s}:00–{e}:00)
                            </button>
                        ))}
                    </div>
                </div>

                <p className="rounded-md border border-(--border) bg-surface-bar/70 px-3.5 py-2.5 text-xs leading-relaxed text-content">
                    Drag the hour slider to check which maintenance windows are
                    active at {stabHour}:00 (marked &ldquo;hit&rdquo;), or pick
                    a time window preset to highlight every overlapping block
                    between {rangeStart}:00 and {rangeEnd}:00.
                </p>

                <div className="space-y-2 rounded-lg border border-(--border) bg-surface-bar p-4">
                    <div className="flex justify-between font-mono text-[0.65rem] text-content-muted">
                        <span>08:00</span>
                        <span>11:00</span>
                        <span>14:00</span>
                        <span>17:00</span>
                        <span>19:00</span>
                    </div>

                    <div className="space-y-2">
                        {all.map(([start, end, label]) => {
                            const leftPct =
                                ((start - HOURS_START) / TOTAL_SPAN) * 100;
                            const widthPct = ((end - start) / TOTAL_SPAN) * 100;
                            const isOverlap = rangeHitKeys.has(
                                `${start}-${end}-${label}`
                            );
                            const isStabbed =
                                stabHour >= start && stabHour <= end;

                            return (
                                <div
                                    key={`${start}-${end}-${label}`}
                                    className="relative h-8 rounded-md bg-surface"
                                >
                                    <div
                                        style={{
                                            left: `${leftPct}%`,
                                            width: `${widthPct}%`,
                                        }}
                                        className={`absolute top-1 bottom-1 flex items-center justify-between truncate rounded border px-2 font-mono text-[0.7rem] font-semibold transition-colors ${
                                            isOverlap
                                                ? "border-primary/60 bg-primary/18 text-primary"
                                                : "border-(--border) bg-surface-bar text-content-muted"
                                        }`}
                                    >
                                        <span className="truncate">
                                            {label}
                                        </span>
                                        {isStabbed ? (
                                            <span className="ml-1 shrink-0 text-[0.6rem] text-secondary">
                                                hit
                                            </span>
                                        ) : null}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <p className="pt-1 font-mono text-xs text-content-muted">
                        atPoint({stabHour}):{" "}
                        <span className="text-heading">
                            {stabbingHits.length > 0
                                ? stabbingHits.map(([, , v]) => v).join(", ")
                                : "none"}
                        </span>
                    </p>
                </div>
            </div>
        </WorkbenchFrame>
    );
}
