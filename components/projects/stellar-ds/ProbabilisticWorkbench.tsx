import { useMemo, useState } from "react";
import { BloomFilter } from "stellar-ds/bloom-filter";
import { CountMinSketch } from "stellar-ds/count-min-sketch";
import { getStellarDsDemoById } from "@/lib/stellar-ds-catalog";
import {
    controlButtonClasses,
    primaryControlButtonClasses,
    WorkbenchFrame,
} from "./WorkbenchFrame";

const ROUTES = [
    "/api/search",
    "/api/checkout",
    "/api/health",
    "/docs/v2",
] as const;

const SEED_EVENTS: readonly string[] = [
    "/api/search",
    "/api/search",
    "/api/search",
    "/api/search",
    "/api/checkout",
    "/api/checkout",
    "/api/health",
];

export function ProbabilisticWorkbench(): React.ReactElement {
    const [events, setEvents] = useState<readonly string[]>(SEED_EVENTS);
    const [probeKey, setProbeKey] = useState("/docs/v2");

    const meta = getStellarDsDemoById("probabilistic");

    const { sketch, bloom, exact } = useMemo(() => {
        const nextSketch = new CountMinSketch(128, 4);
        const nextBloom = BloomFilter.optimal(256, 0.01);
        const nextExact: Record<string, number> = {};

        for (const key of events) {
            nextSketch.add(key);
            nextBloom.add(key);
            nextExact[key] = (nextExact[key] ?? 0) + 1;
        }

        return { sketch: nextSketch, bloom: nextBloom, exact: nextExact };
    }, [events]);

    const recordEvent = (key: string, times = 1): void => {
        setEvents((prev) => [
            ...prev,
            ...Array.from({ length: times }, () => key),
        ]);
    };

    const handleReset = (): void => {
        setEvents(SEED_EVENTS);
        setProbeKey("/docs/v2");
    };

    const bloomHasProbe = bloom.has(probeKey);
    const exactProbe = exact[probeKey] ?? 0;

    return (
        <WorkbenchFrame
            meta={meta}
            metrics={[
                { label: "Total Events", value: sketch.size },
                {
                    label: "Sketch Cells",
                    value: `${sketch.width}x${sketch.depth}`,
                },
                { label: "Bloom Bits", value: bloom.bitCount },
            ]}
        >
            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
                    <button
                        type="button"
                        onClick={() => recordEvent("/api/search", 5)}
                        className={primaryControlButtonClasses}
                    >
                        +5 /api/search
                    </button>
                    {ROUTES.map((route) => (
                        <button
                            key={route}
                            type="button"
                            onClick={() => recordEvent(route, 1)}
                            className={controlButtonClasses}
                        >
                            +1 {route}
                        </button>
                    ))}
                    <button
                        type="button"
                        onClick={handleReset}
                        className={controlButtonClasses}
                    >
                        Reset
                    </button>
                </div>

                <p className="rounded-md border border-(--border) bg-surface-bar/70 px-3.5 py-2.5 text-xs leading-relaxed text-content">
                    Click any route button to stream traffic into both
                    fixed-size sketches. CountMinSketch estimates frequencies
                    without storing every key, while BloomFilter checks
                    membership with zero false negatives.
                </p>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-2 rounded-lg border border-(--border) bg-surface-bar p-4">
                        <p className="font-mono text-xs font-bold text-primary">
                            CountMinSketch (exact vs estimate)
                        </p>
                        <ul className="space-y-1.5">
                            {ROUTES.map((route) => {
                                const exactCount = exact[route] ?? 0;
                                const estimate = sketch.estimate(route);
                                return (
                                    <li
                                        key={route}
                                        className="flex items-center justify-between rounded-md border border-(--border) bg-surface px-3 py-1.5 font-mono text-xs"
                                    >
                                        <span className="text-heading">
                                            {route}
                                        </span>
                                        <span className="text-content-muted">
                                            est{" "}
                                            <strong className="text-primary">
                                                {estimate}
                                            </strong>{" "}
                                            (exact {exactCount})
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>

                    <div className="space-y-2 rounded-lg border border-(--border) bg-surface-bar p-4">
                        <label
                            htmlFor="bloom-probe-key"
                            className="block font-mono text-xs font-bold text-secondary"
                        >
                            BloomFilter membership probe
                        </label>
                        <input
                            id="bloom-probe-key"
                            type="text"
                            value={probeKey}
                            onChange={(e) => setProbeKey(e.target.value)}
                            className="w-full rounded-md border border-(--border) bg-surface px-3 py-1.5 font-mono text-xs text-heading focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60"
                        />
                        <div className="rounded-md border border-(--border) bg-surface px-3 py-2 font-mono text-xs">
                            <span className="text-content-muted">
                                bloom.has(&ldquo;{probeKey}&rdquo;) ={" "}
                            </span>
                            <strong
                                className={
                                    bloomHasProbe
                                        ? "text-primary"
                                        : "text-secondary"
                                }
                            >
                                {String(bloomHasProbe)}
                            </strong>
                            <p className="mt-1 text-[0.7rem] text-content-muted">
                                {bloomHasProbe
                                    ? exactProbe > 0
                                        ? "True positive (seen in stream)."
                                        : "Possible false positive (never added)."
                                    : "Definitely not seen (zero false negatives)."}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </WorkbenchFrame>
    );
}
