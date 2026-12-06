import { useState } from "react";
import { LFUCache } from "stellar-ds/lfu-cache";
import { LRUCache } from "stellar-ds/lru-cache";
import { getStructureById, type StructureId } from "@/lib/stellar-ds-catalog";
import {
    controlButtonClasses,
    pillSelectorClasses,
    primaryControlButtonClasses,
    WorkbenchFrame,
} from "./WorkbenchFrame";

type CacheStructureId = "lru-cache" | "lfu-cache";

interface CacheStats {
    hits: number;
    misses: number;
    evictions: number;
}

interface CachePair {
    lru: LRUCache<string, string>;
    lfu: LFUCache<string, string>;
}

interface CacheWorkbenchProps {
    selectedId: StructureId;
    onSelectStructure: (id: StructureId) => void;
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

export function CacheWorkbench({
    selectedId,
    onSelectStructure,
}: CacheWorkbenchProps): React.ReactElement {
    const activeId: CacheStructureId =
        selectedId === "lfu-cache" ? "lfu-cache" : "lru-cache";

    const [caches] = useState<CachePair>(() => createSeededCaches());
    const [lruEntries, setLruEntries] = useState<[string, string][]>(() =>
        caches.lru.toArray()
    );
    const [lfuEntries, setLfuEntries] = useState<
        { key: string; value: string; freq: number }[]
    >(() =>
        caches.lfu.toArray().map(([k, v]) => ({
            key: k,
            value: v,
            freq: caches.lfu.frequency(k),
        }))
    );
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
        'Seeded both caches (cap 3). "user:ada" has 3 accesses. Try "Run Scan Pollution" to see LFU protect hot keys!'
    );

    function syncViews(): void {
        setLruEntries(caches.lru.toArray());
        setLfuEntries(
            caches.lfu.toArray().map(([k, v]) => ({
                key: k,
                value: v,
                freq: caches.lfu.frequency(k),
            }))
        );
    }

    function accessKey(key: string): void {
        const lruHit = caches.lru.get(key) !== undefined;
        let lruEvicted = false;
        if (!lruHit) {
            lruEvicted = caches.lru.isFull;
            caches.lru.set(key, `payload:${key}`);
        }

        const lfuHit = caches.lfu.get(key) !== undefined;
        let lfuEvicted = false;
        if (!lfuHit) {
            lfuEvicted = caches.lfu.isFull;
            caches.lfu.set(key, `payload:${key}`);
        }

        setLruStats((prev) => ({
            hits: prev.hits + (lruHit ? 1 : 0),
            misses: prev.misses + (lruHit ? 0 : 1),
            evictions: prev.evictions + (lruEvicted ? 1 : 0),
        }));
        setLfuStats((prev) => ({
            hits: prev.hits + (lfuHit ? 1 : 0),
            misses: prev.misses + (lfuHit ? 0 : 1),
            evictions: prev.evictions + (lfuEvicted ? 1 : 0),
        }));
        syncViews();
        setLastAction(
            `Access "${key}" -> LRU: ${lruHit ? "HIT" : "MISS"}${lruEvicted ? " (evicted oldest)" : ""} | LFU: ${lfuHit ? "HIT" : "MISS"}${lfuEvicted ? " (evicted lowest freq)" : ""}`
        );
    }

    function runScanWorkload(): void {
        const sequence = ["scan:1", "scan:2", "scan:3", "user:ada"];
        let lruH = 0;
        let lruM = 0;
        let lruE = 0;
        let lfuH = 0;
        let lfuM = 0;
        let lfuE = 0;

        for (const key of sequence) {
            const lh = caches.lru.get(key) !== undefined;
            if (lh) {
                lruH++;
            } else {
                lruM++;
                if (caches.lru.isFull) lruE++;
                caches.lru.set(key, `payload:${key}`);
            }

            const fh = caches.lfu.get(key) !== undefined;
            if (fh) {
                lfuH++;
            } else {
                lfuM++;
                if (caches.lfu.isFull) lfuE++;
                caches.lfu.set(key, `payload:${key}`);
            }
        }

        setLruStats((p) => ({
            hits: p.hits + lruH,
            misses: p.misses + lruM,
            evictions: p.evictions + lruE,
        }));
        setLfuStats((p) => ({
            hits: p.hits + lfuH,
            misses: p.misses + lfuM,
            evictions: p.evictions + lfuE,
        }));
        syncViews();
        setLastAction(
            'Ran one-off scan [scan:1, scan:2, scan:3, user:ada] -> LRU evicted "user:ada", while LFU kept "user:ada" hot!'
        );
    }

    function resetBoth(): void {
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
        syncViews();
        setLastAction("Reset both LRUCache and LFUCache (capacity 3)");
    }

    const hitRate = (s: CacheStats): string => {
        const total = s.hits + s.misses;
        return total === 0 ? "0%" : `${Math.round((s.hits / total) * 100)}%`;
    };

    const meta = getStructureById(activeId);

    return (
        <div className="space-y-5">
            <fieldset className="flex flex-wrap gap-2">
                <legend className="sr-only">Select cache focus</legend>
                {(["lru-cache", "lfu-cache"] as const).map((id) => {
                    const item = getStructureById(id);
                    return (
                        <button
                            key={id}
                            type="button"
                            onClick={() => onSelectStructure(id)}
                            aria-pressed={activeId === id}
                            className={pillSelectorClasses(activeId === id)}
                        >
                            {item.name}
                        </button>
                    );
                })}
            </fieldset>

            <WorkbenchFrame
                meta={meta}
                metrics={[
                    { label: "capacity", value: CAPACITY },
                    { label: "LRU hit rate", value: hitRate(lruStats) },
                    { label: "LFU hit rate", value: hitRate(lfuStats) },
                ]}
            >
                <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                        {SAMPLE_KEYS.map((key) => (
                            <button
                                key={key}
                                type="button"
                                className={controlButtonClasses}
                                onClick={() => accessKey(key)}
                            >
                                get/set(&quot;{key}&quot;)
                            </button>
                        ))}
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            className={primaryControlButtonClasses}
                            onClick={runScanWorkload}
                        >
                            Run Scan Pollution Demo
                        </button>
                        <button
                            type="button"
                            className={controlButtonClasses}
                            onClick={() => {
                                const evictedLru = caches.lru.evict();
                                const evictedLfu = caches.lfu.evict();
                                syncViews();
                                setLastAction(
                                    `evict() -> LRU dropped "${evictedLru?.[0] ?? "none"}" | LFU dropped "${evictedLfu?.[0] ?? "none"}"`
                                );
                            }}
                        >
                            evict() both
                        </button>
                        <button
                            type="button"
                            className={controlButtonClasses}
                            onClick={resetBoth}
                        >
                            Reset
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div
                            className={`rounded-lg border p-4 ${
                                activeId === "lru-cache"
                                    ? "border-primary/45 bg-surface-bar"
                                    : "border-(--border) bg-surface-bar"
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-xs font-bold text-primary">
                                    LRUCache (LRU -&gt; MRU)
                                </span>
                                <span className="font-mono text-[0.7rem] text-content-muted">
                                    {lruStats.hits}H / {lruStats.misses}M /{" "}
                                    {lruStats.evictions} evict
                                </span>
                            </div>
                            <div className="mt-3 space-y-2">
                                {lruEntries.length === 0 ? (
                                    <p className="font-mono text-xs text-content-muted">
                                        Empty
                                    </p>
                                ) : (
                                    lruEntries.map(([key], idx) => (
                                        <div
                                            key={key}
                                            className="flex items-center justify-between rounded-md border border-(--border) bg-surface px-3 py-2 font-mono text-xs"
                                        >
                                            <span className="font-semibold text-heading">
                                                {key}
                                            </span>
                                            <span className="text-[0.65rem] text-content-muted">
                                                {idx === 0
                                                    ? "next to evict (LRU)"
                                                    : idx ===
                                                        lruEntries.length - 1
                                                      ? "most recent (MRU)"
                                                      : "warm"}
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        <div
                            className={`rounded-lg border p-4 ${
                                activeId === "lfu-cache"
                                    ? "border-secondary/45 bg-surface-bar"
                                    : "border-(--border) bg-surface-bar"
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-xs font-bold text-secondary">
                                    LFUCache (Frequency Buckets)
                                </span>
                                <span className="font-mono text-[0.7rem] text-content-muted">
                                    {lfuStats.hits}H / {lfuStats.misses}M /{" "}
                                    {lfuStats.evictions} evict
                                </span>
                            </div>
                            <div className="mt-3 space-y-2">
                                {lfuEntries.length === 0 ? (
                                    <p className="font-mono text-xs text-content-muted">
                                        Empty
                                    </p>
                                ) : (
                                    lfuEntries.map(({ key, freq }) => (
                                        <div
                                            key={key}
                                            className="flex items-center justify-between rounded-md border border-(--border) bg-surface px-3 py-2 font-mono text-xs"
                                        >
                                            <span className="font-semibold text-heading">
                                                {key}
                                            </span>
                                            <span className="rounded border border-secondary/35 bg-secondary/12 px-1.5 py-0.5 text-[0.65rem] font-bold text-secondary">
                                                freq {freq}
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    <p className="font-mono text-xs text-content-muted">
                        {lastAction}
                    </p>
                </div>
            </WorkbenchFrame>
        </div>
    );
}
