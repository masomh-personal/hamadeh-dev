import { useMemo, useState } from "react";
import { BinaryHeap } from "stellar-ds/heap";
import { IndexedBinaryHeap } from "stellar-ds/indexed-heap";
import { TreeMap } from "stellar-ds/tree-map";
import { TreeSet } from "stellar-ds/tree-set";
import { getStructureById, type StructureId } from "@/lib/stellar-ds-catalog";
import {
    controlButtonClasses,
    pillSelectorClasses,
    primaryControlButtonClasses,
    WorkbenchFrame,
} from "./WorkbenchFrame";

type OrderedStructureId = "heap" | "indexed-heap" | "tree-map" | "tree-set";

const ORDERED_IDS: readonly OrderedStructureId[] = [
    "heap",
    "indexed-heap",
    "tree-map",
    "tree-set",
];

function isOrderedId(id: StructureId): id is OrderedStructureId {
    return (ORDERED_IDS as readonly string[]).includes(id);
}

interface OrderedWorkbenchProps {
    selectedId: StructureId;
    onSelectStructure: (id: StructureId) => void;
}

const INITIAL_HEAP_SEED = [42, 12, 27, 8, 19, 35] as const;
const INITIAL_JOBS: readonly [string, number][] = [
    ["render", 10],
    ["network", 5],
    ["analytics", 22],
    ["hydration", 14],
];
const INITIAL_TREE_MAP: readonly [number, string][] = [
    [100, "bid-alpha"],
    [104, "bid-beta"],
    [108, "bid-gamma"],
    [115, "bid-delta"],
    [122, "bid-epsilon"],
];
const INITIAL_TREE_SET = [1000, 2500, 4000, 5200, 7500] as const;

export function OrderedWorkbench({
    selectedId,
    onSelectStructure,
}: OrderedWorkbenchProps): React.ReactElement {
    const activeId: OrderedStructureId = isOrderedId(selectedId)
        ? selectedId
        : "heap";

    // BinaryHeap
    const [heapMode, setHeapMode] = useState<"min" | "max">("min");
    const [heap, setHeap] = useState<BinaryHeap<number>>(() =>
        BinaryHeap.min(INITIAL_HEAP_SEED)
    );
    const [heapItems, setHeapItems] = useState<number[]>(() =>
        BinaryHeap.min(INITIAL_HEAP_SEED).toSortedArray()
    );
    const [heapInput, setHeapInput] = useState("15");
    const [heapLog, setHeapLog] = useState(
        "Min-heap built in O(n) via Floyd bottom-up heapify"
    );

    // IndexedBinaryHeap
    const [indexed, setIndexed] = useState<IndexedBinaryHeap<string, number>>(
        () => IndexedBinaryHeap.min(INITIAL_JOBS)
    );
    const [indexedItems, setIndexedItems] = useState<[string, number][]>(() =>
        IndexedBinaryHeap.min(INITIAL_JOBS).toSortedArray()
    );
    const [indexedLog, setIndexedLog] = useState(
        'Click "Boost" on any job to reprioritize in-place via set(key, priority) in O(log n)'
    );

    // TreeMap
    const [treeMapEntries, setTreeMapEntries] = useState<[number, string][]>(
        () => [...INITIAL_TREE_MAP]
    );
    const [probeKey, setProbeKey] = useState(106);
    const [rangeLow, setRangeLow] = useState(102);
    const [rangeHigh, setRangeHigh] = useState(116);

    const treeMap = useMemo(
        () => TreeMap.from(treeMapEntries),
        [treeMapEntries]
    );
    const sortedMapEntries = useMemo(() => treeMap.toArray(), [treeMap]);

    // TreeSet
    const [treeSetValues, setTreeSetValues] = useState<number[]>(() => [
        ...INITIAL_TREE_SET,
    ]);
    const [setInput, setSetInput] = useState("3200");
    const [setProbe, setSetProbe] = useState(3000);

    const treeSet = useMemo(() => TreeSet.from(treeSetValues), [treeSetValues]);
    const sortedSetItems = useMemo(() => treeSet.toArray(), [treeSet]);

    function switchHeapMode(next: "min" | "max"): void {
        const current = heap.toArray();
        const rebuilt =
            next === "min" ? BinaryHeap.min(current) : BinaryHeap.max(current);
        setHeap(rebuilt);
        setHeapMode(next);
        setHeapItems(rebuilt.toSortedArray());
        setHeapLog(`Switched to ${next}-heap via BinaryHeap.${next}()`);
    }

    const meta = getStructureById(activeId);

    const floorEntry = treeMap.floor(probeKey);
    const ceilEntry = treeMap.ceil(probeKey);
    const rangeKeys = new Set(
        [...treeMap.range(rangeLow, rangeHigh)].map(([k]) => k)
    );

    const setFloor = treeSet.floor(setProbe);
    const setCeil = treeSet.ceil(setProbe);

    const metrics =
        activeId === "heap"
            ? [
                  { label: "mode", value: `${heapMode}-heap` },
                  { label: "peek()", value: heapItems[0] ?? "—" },
                  { label: "size", value: heapItems.length },
              ]
            : activeId === "indexed-heap"
              ? [
                    { label: "size", value: indexedItems.length },
                    {
                        label: "next job",
                        value: indexedItems[0]
                            ? `${indexedItems[0][0]} (${indexedItems[0][1]})`
                            : "—",
                    },
                ]
              : activeId === "tree-map"
                ? [
                      { label: "size", value: sortedMapEntries.length },
                      {
                          label: `floor(${probeKey})`,
                          value: floorEntry ? `${floorEntry[0]}` : "—",
                      },
                      {
                          label: `ceil(${probeKey})`,
                          value: ceilEntry ? `${ceilEntry[0]}` : "—",
                      },
                  ]
                : [
                      { label: "size", value: sortedSetItems.length },
                      {
                          label: "min / max",
                          value: `${treeSet.min() ?? "—"} / ${treeSet.max() ?? "—"}`,
                      },
                  ];

    return (
        <div className="space-y-5">
            <fieldset className="flex flex-wrap gap-2">
                <legend className="sr-only">
                    Select heap or balanced tree structure
                </legend>
                {ORDERED_IDS.map((id) => {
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

            <WorkbenchFrame meta={meta} metrics={metrics}>
                {activeId === "heap" ? (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                className={pillSelectorClasses(
                                    heapMode === "min"
                                )}
                                onClick={() => switchHeapMode("min")}
                            >
                                Min-Heap
                            </button>
                            <button
                                type="button"
                                className={pillSelectorClasses(
                                    heapMode === "max"
                                )}
                                onClick={() => switchHeapMode("max")}
                            >
                                Max-Heap
                            </button>
                            <label className="sr-only" htmlFor="heap-val-input">
                                Numeric value to push
                            </label>
                            <input
                                id="heap-val-input"
                                type="number"
                                value={heapInput}
                                onChange={(e) => setHeapInput(e.target.value)}
                                className="w-20 rounded-md border border-(--border) bg-surface-bar px-2.5 py-1.5 font-mono text-xs text-heading"
                            />
                            <button
                                type="button"
                                className={primaryControlButtonClasses}
                                onClick={() => {
                                    const num = Number(heapInput);
                                    if (!Number.isFinite(num)) return;
                                    heap.push(num);
                                    setHeapItems(heap.toSortedArray());
                                    setHeapLog(`push(${num}) -> O(log n)`);
                                }}
                            >
                                push()
                            </button>
                            <button
                                type="button"
                                className={controlButtonClasses}
                                disabled={heapItems.length === 0}
                                onClick={() => {
                                    const val = heap.pop();
                                    setHeapItems(heap.toSortedArray());
                                    setHeapLog(
                                        `pop() -> ${val ?? "undefined"}`
                                    );
                                }}
                            >
                                pop()
                            </button>
                            <button
                                type="button"
                                className={controlButtonClasses}
                                onClick={() => {
                                    const rebuilt =
                                        heapMode === "min"
                                            ? BinaryHeap.min(INITIAL_HEAP_SEED)
                                            : BinaryHeap.max(INITIAL_HEAP_SEED);
                                    setHeap(rebuilt);
                                    setHeapItems(rebuilt.toSortedArray());
                                    setHeapLog("Reset heap");
                                }}
                            >
                                Reset
                            </button>
                        </div>

                        <div className="rounded-lg border border-(--border) bg-surface-bar p-4">
                            <p className="font-mono text-[0.7rem] uppercase tracking-wider text-content-muted">
                                Priority Order (toSortedArray() —
                                non-destructive)
                            </p>
                            <div className="mt-3 flex flex-wrap gap-2">
                                {heapItems.map((num, idx) => (
                                    <div
                                        key={`${num}-${idx}`}
                                        className={`rounded-md border px-3 py-2 font-mono text-xs ${
                                            idx === 0
                                                ? "border-primary/50 bg-primary/14 font-bold text-primary"
                                                : "border-(--border) bg-surface text-heading"
                                        }`}
                                    >
                                        {num}
                                        {idx === 0 ? " (root)" : ""}
                                    </div>
                                ))}
                            </div>
                            <p className="mt-3 font-mono text-xs text-content-muted">
                                {heapLog}
                            </p>
                        </div>
                    </div>
                ) : null}

                {activeId === "indexed-heap" ? (
                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                className={primaryControlButtonClasses}
                                disabled={indexedItems.length === 0}
                                onClick={() => {
                                    const popped = indexed.pop();
                                    setIndexedItems(indexed.toSortedArray());
                                    setIndexedLog(
                                        popped
                                            ? `pop() dispatched "${popped[0]}" (priority ${popped[1]})`
                                            : "Queue empty"
                                    );
                                }}
                            >
                                pop() highest priority
                            </button>
                            <button
                                type="button"
                                className={controlButtonClasses}
                                onClick={() => {
                                    const fresh =
                                        IndexedBinaryHeap.min(INITIAL_JOBS);
                                    setIndexed(fresh);
                                    setIndexedItems(fresh.toSortedArray());
                                    setIndexedLog("Reset task scheduler");
                                }}
                            >
                                Reset
                            </button>
                        </div>

                        <div className="rounded-lg border border-(--border) bg-surface-bar p-4">
                            <p className="font-mono text-[0.7rem] uppercase tracking-wider text-content-muted">
                                Dynamic Priority Queue (lower score = higher
                                priority)
                            </p>
                            <div className="mt-3 space-y-2">
                                {indexedItems.map(([key, prio], idx) => (
                                    <div
                                        key={key}
                                        className={`flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 font-mono text-xs ${
                                            idx === 0
                                                ? "border-secondary/50 bg-secondary/12 text-heading"
                                                : "border-(--border) bg-surface text-heading"
                                        }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold">
                                                {key}
                                            </span>
                                            <span className="rounded border border-(--border) bg-surface-bar px-1.5 py-0.5 text-[0.65rem] text-content-muted">
                                                priority {prio}
                                            </span>
                                        </div>
                                        <div className="flex gap-1.5">
                                            <button
                                                type="button"
                                                className="cursor-pointer rounded border border-primary/40 bg-primary/10 px-2 py-0.5 text-[0.65rem] font-semibold text-primary hover:bg-primary/20"
                                                onClick={() => {
                                                    const next = Math.max(
                                                        1,
                                                        prio - 6
                                                    );
                                                    indexed.set(key, next);
                                                    setIndexedItems(
                                                        indexed.toSortedArray()
                                                    );
                                                    setIndexedLog(
                                                        `set("${key}", ${next}) -> reprioritized in O(log n)`
                                                    );
                                                }}
                                            >
                                                Boost (-6)
                                            </button>
                                            <button
                                                type="button"
                                                className="cursor-pointer rounded border border-danger/40 bg-danger/10 px-2 py-0.5 text-[0.65rem] font-semibold text-danger hover:bg-danger/20"
                                                onClick={() => {
                                                    indexed.delete(key);
                                                    setIndexedItems(
                                                        indexed.toSortedArray()
                                                    );
                                                    setIndexedLog(
                                                        `delete("${key}") -> removed in O(log n)`
                                                    );
                                                }}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <p className="mt-3 font-mono text-xs text-content-muted">
                                {indexedLog}
                            </p>
                        </div>
                    </div>
                ) : null}

                {activeId === "tree-map" ? (
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <label className="block rounded-lg border border-(--border) bg-surface-bar p-3 font-mono text-xs">
                                <span className="text-content-muted">
                                    floor / ceil probe:{" "}
                                    <strong>{probeKey}</strong>
                                </span>
                                <input
                                    type="range"
                                    min={98}
                                    max={125}
                                    value={probeKey}
                                    onChange={(e) =>
                                        setProbeKey(Number(e.target.value))
                                    }
                                    className="mt-2 w-full accent-primary"
                                />
                            </label>
                            <label className="block rounded-lg border border-(--border) bg-surface-bar p-3 font-mono text-xs">
                                <span className="text-content-muted">
                                    range low: <strong>{rangeLow}</strong>
                                </span>
                                <input
                                    type="range"
                                    min={98}
                                    max={124}
                                    value={rangeLow}
                                    onChange={(e) =>
                                        setRangeLow(Number(e.target.value))
                                    }
                                    className="mt-2 w-full accent-secondary"
                                />
                            </label>
                            <label className="block rounded-lg border border-(--border) bg-surface-bar p-3 font-mono text-xs">
                                <span className="text-content-muted">
                                    range high: <strong>{rangeHigh}</strong>
                                </span>
                                <input
                                    type="range"
                                    min={98}
                                    max={125}
                                    value={rangeHigh}
                                    onChange={(e) =>
                                        setRangeHigh(Number(e.target.value))
                                    }
                                    className="mt-2 w-full accent-secondary"
                                />
                            </label>
                        </div>

                        <div className="rounded-lg border border-(--border) bg-surface-bar p-4">
                            <p className="font-mono text-[0.7rem] uppercase tracking-wider text-content-muted">
                                Red-Black Tree Entries (highlighted = inside
                                range({rangeLow}, {rangeHigh}))
                            </p>
                            <div className="mt-3 flex flex-wrap gap-2">
                                {sortedMapEntries.map(([k, v]) => {
                                    const inRange = rangeKeys.has(k);
                                    const isFloor = floorEntry?.[0] === k;
                                    const isCeil = ceilEntry?.[0] === k;
                                    return (
                                        <div
                                            key={k}
                                            className={`rounded-md border px-3 py-2 font-mono text-xs ${
                                                inRange
                                                    ? "border-secondary/55 bg-secondary/14 text-heading"
                                                    : "border-(--border) bg-surface text-content-muted"
                                            }`}
                                        >
                                            <div className="font-bold text-heading">
                                                ${k}{" "}
                                                <span className="font-normal text-content-muted">
                                                    -&gt; {v}
                                                </span>
                                            </div>
                                            {isFloor || isCeil ? (
                                                <div className="mt-0.5 text-[0.65rem] font-semibold text-primary">
                                                    {isFloor && isCeil
                                                        ? "exact match"
                                                        : isFloor
                                                          ? "floor"
                                                          : "ceil"}
                                                </div>
                                            ) : null}
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="mt-3 flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    className={primaryControlButtonClasses}
                                    onClick={() => {
                                        const next =
                                            TreeMap.from(treeMapEntries);
                                        next.set(probeKey, `bid-${probeKey}`);
                                        setTreeMapEntries(next.toArray());
                                    }}
                                >
                                    set({probeKey}, &quot;bid-{probeKey}&quot;)
                                </button>
                                <button
                                    type="button"
                                    className={controlButtonClasses}
                                    onClick={() =>
                                        setTreeMapEntries([...INITIAL_TREE_MAP])
                                    }
                                >
                                    Reset
                                </button>
                            </div>
                        </div>
                    </div>
                ) : null}

                {activeId === "tree-set" ? (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2">
                            <label
                                className="sr-only"
                                htmlFor="treeset-val-input"
                            >
                                Timestamp to add
                            </label>
                            <input
                                id="treeset-val-input"
                                type="number"
                                value={setInput}
                                onChange={(e) => setSetInput(e.target.value)}
                                className="w-24 rounded-md border border-(--border) bg-surface-bar px-2.5 py-1.5 font-mono text-xs text-heading"
                            />
                            <button
                                type="button"
                                className={primaryControlButtonClasses}
                                onClick={() => {
                                    const num = Number(setInput);
                                    if (!Number.isFinite(num)) return;
                                    const next = TreeSet.from(treeSetValues);
                                    next.add(num);
                                    setTreeSetValues(next.toArray());
                                }}
                            >
                                add()
                            </button>
                            <label className="ml-2 inline-flex items-center gap-2 font-mono text-xs text-content-muted">
                                <span>probe: {setProbe}</span>
                                <input
                                    type="range"
                                    min={500}
                                    max={8000}
                                    step={100}
                                    value={setProbe}
                                    onChange={(e) =>
                                        setSetProbe(Number(e.target.value))
                                    }
                                    className="accent-primary"
                                />
                            </label>
                        </div>

                        <div className="rounded-lg border border-(--border) bg-surface-bar p-4">
                            <p className="font-mono text-[0.7rem] uppercase tracking-wider text-content-muted">
                                Sorted Unique Elements (floor({setProbe}) ={" "}
                                {setFloor ?? "—"}, ceil({setProbe}) ={" "}
                                {setCeil ?? "—"})
                            </p>
                            <div className="mt-3 flex flex-wrap gap-2">
                                {sortedSetItems.map((val) => (
                                    <button
                                        key={val}
                                        type="button"
                                        title="Click to delete from TreeSet"
                                        onClick={() => {
                                            const next =
                                                TreeSet.from(treeSetValues);
                                            next.delete(val);
                                            setTreeSetValues(next.toArray());
                                        }}
                                        className={`cursor-pointer rounded-md border px-3 py-1.5 font-mono text-xs transition-colors hover:border-danger/50 ${
                                            val === setFloor || val === setCeil
                                                ? "border-primary/50 bg-primary/14 font-bold text-primary"
                                                : "border-(--border) bg-surface text-heading"
                                        }`}
                                    >
                                        {val}
                                    </button>
                                ))}
                            </div>
                            <p className="mt-2 font-mono text-[0.7rem] text-content-muted">
                                Click any chip to remove it via delete() in
                                O(log n).
                            </p>
                        </div>
                    </div>
                ) : null}
            </WorkbenchFrame>
        </div>
    );
}
