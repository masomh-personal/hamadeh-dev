import { useState } from "react";
import { LFUCache } from "stellar-ds/lfu-cache";
import { LRUCache } from "stellar-ds/lru-cache";
import { getStellarDsDemoById } from "@/lib/stellar-ds-catalog";
import {
    controlButtonClasses,
    primaryControlButtonClasses,
    WorkbenchFrame,
} from "./WorkbenchFrame";

interface CacheStats {
    hits: number;
    misses: number;
    evictions: number;
}

interface CachePair {
    lru: LRUCache<string, string>;
    lfu: LFUCache<string, string>;
}

const CAPACITY = 3;
const SAMPLE_KEYS = [
    "user:ada",
    "user:linus",
    "post:42",
    "scan:1",
    "scan:2",
    "scan:3",
] as const;

function createSeededCaches(): CachePair {
    const lru = new LRUCache<string, string>(CAPACITY);
    const lfu = new LFUCache<string, string>(CAPACITY);
    lru.set("user:ada", "hot").set("user:linus", "warm");
    lru.get("user:ada");
    lru.get("user:ada");
    lfu.set("user:ada", "hot").set("user:linus", "warm");
    lfu.get("user:ada");
    lfu.get("user:ada");
    return { lru, lfu };
}

function formatLfuEntries(
    lfu: LFUCache<string, string>
): { key: string; value: string; freq: number }[] {
    return lfu
        .toArray()
        .map(([k, v]) => ({
            key: k,
            value: v,
            freq: lfu.frequency(k),
        }))
        .sort((a, b) => a.freq - b.freq);
}

export function CacheWorkbench(): React.ReactElement {
    const [caches] = useState<CachePair>(() => createSeededCaches());
    const [lruEntries, setLruEntries] = useState<[string, string][]>(() =>
        caches.lru.toArray()
    );
    const [lfuEntries, setLfuEntries] = useState<
        { key: string; value: string; freq: number }[]
    >(() => formatLfuEntries(caches.lfu));
    const [lruStats, setLruStats] = useState<CacheStats>({
        hits: 2,
        misses: 0,
        evictions: 0,
    });
    const [lfuStats, setLfuStats] = useState<CacheStats>({
        hits: 2,
        misses: 0,
        evictions: 0,
    });
    const [lastAction, setLastAction] = useState(
        'Seeded both caches (cap 3). "user:ada" has 3 accesses. Run the scan demo to compare eviction.'
    );

    const meta = getStellarDsDemoById("caches");

    function syncViews(): void {
        setLruEntries(caches.lru.toArray());
        setLfuEntries(formatLfuEntries(caches.lfu));
    }

    function accessKey(key: string): void {
        const lruHit = caches.lru.get(key) !== undefined;
        let lruEvicted = false;
        if (!lruHit) {
            lruEvicted = caches.lru.size >= CAPACITY;
            caches.lru.set(key, `val(${key})`);
        }

        const lfuHit = caches.lfu.get(key) !== undefined;
        let lfuEvicted = false;
        if (!lfuHit) {
            lfuEvicted = caches.lfu.size >= CAPACITY;
            caches.lfu.set(key, `val(${key})`);
        }

        setLruStats((s) => ({
            hits: s.hits + (lruHit ? 1 : 0),
            misses: s.misses + (lruHit ? 0 : 1),
            evictions: s.evictions + (lruEvicted ? 1 : 0),
        }));
        setLfuStats((s) => ({
            hits: s.hits + (lfuHit ? 1 : 0),
            misses: s.misses + (lfuHit ? 0 : 1),
            evictions: s.evictions + (lfuEvicted ? 1 : 0),
        }));
        setLastAction(
            `Access "${key}": LRU ${lruHit ? "HIT" : "MISS"}${lruEvicted ? " (evicted)" : ""} · LFU ${lfuHit ? "HIT" : "MISS"}${lfuEvicted ? " (evicted)" : ""}`
        );
        syncViews();
    }

    function runScanPollution(): void {
        let lruMiss = 0;
        let lruEvict = 0;
        let lfuMiss = 0;
        let lfuEvict = 0;

        for (const key of ["scan:1", "scan:2", "scan:3"]) {
            if (caches.lru.get(key) === undefined) {
                lruMiss += 1;
                if (caches.lru.size >= CAPACITY) {
                    lruEvict += 1;
                }
                caches.lru.set(key, "one-off");
            }
            if (caches.lfu.get(key) === undefined) {
                lfuMiss += 1;
                if (caches.lfu.size >= CAPACITY) {
                    lfuEvict += 1;
                }
                caches.lfu.set(key, "one-off");
            }
        }

        setLruStats((s) => ({
            hits: s.hits,
            misses: s.misses + lruMiss,
            evictions: s.evictions + lruEvict,
        }));
        setLfuStats((s) => ({
            hits: s.hits,
            misses: s.misses + lfuMiss,
            evictions: s.evictions + lfuEvict,
        }));
        setLastAction(
            'Scan burst (scan:1..3): LRU evicted "user:ada", while LFU kept "user:ada" hot.'
        );
        syncViews();
    }

    function handleReset(): void {
        caches.lru.clear();
        caches.lfu.clear();
        caches.lru.set("user:ada", "hot").set("user:linus", "warm");
        caches.lru.get("user:ada");
        caches.lru.get("user:ada");
        caches.lfu.set("user:ada", "hot").set("user:linus", "warm");
        caches.lfu.get("user:ada");
        caches.lfu.get("user:ada");
        setLruStats({ hits: 2, misses: 0, evictions: 0 });
        setLfuStats({ hits: 2, misses: 0, evictions: 0 });
        setLastAction("Reset both caches to seeded state.");
        syncViews();
    }

    return (
        <WorkbenchFrame
            meta={meta}
            metrics={[
                { label: "Capacity", value: CAPACITY },
                { label: "LRU Hits", value: lruStats.hits },
                { label: "LFU Hits", value: lfuStats.hits },
            ]}
        >
            <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={runScanPollution}
                        className={primaryControlButtonClasses}
                    >
                        Run Scan Pollution Demo
                    </button>
                    {SAMPLE_KEYS.map((key) => (
                        <button
                            key={key}
                            type="button"
                            onClick={() => accessKey(key)}
                            className={controlButtonClasses}
                        >
                            {key}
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

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-lg border border-(--border) bg-surface-bar p-4">
                        <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-primary">
                                LRUCache (linked list · LRU → MRU)
                            </span>
                            <span className="font-mono text-[0.7rem] text-content-muted">
                                {lruStats.hits}H / {lruStats.misses}M /{" "}
                                {lruStats.evictions}E
                            </span>
                        </div>
                        <ol className="mt-3 space-y-1.5">
                            {lruEntries.map(([key], idx) => (
                                <li
                                    key={key}
                                    className="flex items-center justify-between rounded-md border border-(--border) bg-surface px-3 py-2 font-mono text-xs"
                                >
                                    <span className="font-semibold text-heading">
                                        {key}
                                    </span>
                                    <span className="text-[0.65rem] text-content-muted">
                                        {idx === 0
                                            ? "LRU (next evict)"
                                            : idx === lruEntries.length - 1
                                              ? "MRU"
                                              : "cached"}
                                    </span>
                                </li>
                            ))}
                        </ol>
                    </div>

                    <div className="rounded-lg border border-(--border) bg-surface-bar p-4">
                        <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-secondary">
                                LFUCache (frequency buckets)
                            </span>
                            <span className="font-mono text-[0.7rem] text-content-muted">
                                {lfuStats.hits}H / {lfuStats.misses}M /{" "}
                                {lfuStats.evictions}E
                            </span>
                        </div>
                        <ol className="mt-3 space-y-1.5">
                            {lfuEntries.map((entry, idx) => (
                                <li
                                    key={entry.key}
                                    className="flex items-center justify-between rounded-md border border-(--border) bg-surface px-3 py-2 font-mono text-xs"
                                >
                                    <span className="font-semibold text-heading">
                                        {entry.key}
                                    </span>
                                    <span className="text-[0.65rem] text-secondary">
                                        freq {entry.freq}
                                        {idx === 0 ? " (next evict)" : ""}
                                    </span>
                                </li>
                            ))}
                        </ol>
                    </div>
                </div>

                <p className="font-mono text-xs text-content-muted">
                    {lastAction}
                </p>
            </div>
        </WorkbenchFrame>
    );
}
