import { useMemo, useState } from "react";
import { BitSet } from "stellar-ds/bit-set";
import { BloomFilter } from "stellar-ds/bloom-filter";
import { TrieMap } from "stellar-ds/trie";
import { getStructureById, type StructureId } from "@/lib/stellar-ds-catalog";
import {
    controlButtonClasses,
    pillSelectorClasses,
    primaryControlButtonClasses,
    WorkbenchFrame,
} from "./WorkbenchFrame";

type PrefixBitId = "trie" | "bit-set" | "bloom-filter";

const PREFIX_BIT_IDS: readonly PrefixBitId[] = [
    "trie",
    "bit-set",
    "bloom-filter",
];

function isPrefixBitId(id: StructureId): id is PrefixBitId {
    return (PREFIX_BIT_IDS as readonly string[]).includes(id);
}

interface PrefixBitWorkbenchProps {
    selectedId: StructureId;
    onSelectStructure: (id: StructureId) => void;
}

const INITIAL_ROUTES: readonly [string, string][] = [
    ["/", "home-handler"],
    ["/api/v1/users", "users-v1"],
    ["/api/v1/users/profile", "profile-v1"],
    ["/api/v2/orders", "orders-v2"],
    ["/blog", "blog-index"],
    ["/projects/stellar-ds", "stellar-showcase"],
];

const BIT_COUNT = 12;

export function PrefixBitWorkbench({
    selectedId,
    onSelectStructure,
}: PrefixBitWorkbenchProps): React.ReactElement {
    const activeId: PrefixBitId = isPrefixBitId(selectedId)
        ? selectedId
        : "trie";

    // TrieMap state
    const [routes, setRoutes] = useState<[string, string][]>(() => [
        ...INITIAL_ROUTES,
    ]);
    const [prefixQuery, setPrefixQuery] = useState("/api/v1");
    const [routePath, setRoutePath] = useState("/api/v1/users/42/settings");
    const [newRoute, setNewRoute] = useState("/api/v2/payments");

    const trie = useMemo(() => TrieMap.from(routes), [routes]);
    const prefixMatches = useMemo(
        () => [...trie.prefixEntries(prefixQuery)],
        [trie, prefixQuery]
    );
    const longestMatch = useMemo(
        () => trie.longestPrefixOf(routePath),
        [trie, routePath]
    );

    // BitSet state
    const [setABits, setSetABits] = useState<number[]>([1, 2, 5, 7, 10]);
    const [setBBits, setSetBBits] = useState<number[]>([2, 4, 5, 8, 10]);

    const bitOps = useMemo(() => {
        const a = BitSet.from(setABits);
        const b = BitSet.from(setBBits);
        return {
            union: a.union(b).toArray(),
            intersection: a.intersection(b).toArray(),
            difference: a.difference(b).toArray(),
            symDiff: a.symmetricDifference(b).toArray(),
        };
    }, [setABits, setBBits]);

    // BloomFilter state
    const [targetItems, setTargetItems] = useState(50);
    const [targetFpr, setTargetFpr] = useState(0.05);
    const [insertedKeys, setInsertedKeys] = useState<string[]>([
        "order:1001",
        "order:1002",
        "order:1003",
        "user:ada",
    ]);
    const [bloomInput, setBloomInput] = useState("order:9999");

    const bloom = useMemo(() => {
        const filter = BloomFilter.optimal(targetItems, targetFpr);
        for (const item of insertedKeys) {
            filter.add(item);
        }
        return filter;
    }, [targetItems, targetFpr, insertedKeys]);

    const bloomTestResult = bloomInput.trim()
        ? bloom.has(bloomInput.trim())
        : false;
    const isActuallyPresent = insertedKeys.includes(bloomInput.trim());

    const meta = getStructureById(activeId);

    const metrics =
        activeId === "trie"
            ? [
                  { label: "stored routes", value: trie.size },
                  { label: "prefix matches", value: prefixMatches.length },
              ]
            : activeId === "bit-set"
              ? [
                    { label: "|A ∪ B|", value: bitOps.union.length },
                    { label: "|A ∩ B|", value: bitOps.intersection.length },
                ]
              : [
                    { label: "bits (m)", value: bloom.bitCount },
                    { label: "hashes (k)", value: bloom.hashCount },
                    {
                        label: "est. FPR",
                        value: `${(bloom.estimatedFalsePositiveRate() * 100).toFixed(2)}%`,
                    },
                ];

    function toggleBit(
        list: number[],
        setter: (next: number[]) => void,
        bit: number
    ): void {
        const bs = BitSet.from(list);
        bs.toggle(bit);
        setter(bs.toArray());
    }

    return (
        <div className="space-y-5">
            <fieldset className="flex flex-wrap gap-2">
                <legend className="sr-only">
                    Select prefix, bit, or probabilistic structure
                </legend>
                {PREFIX_BIT_IDS.map((id) => {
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
                {activeId === "trie" ? (
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="rounded-lg border border-(--border) bg-surface-bar p-4">
                                <label
                                    htmlFor="trie-prefix-input"
                                    className="block font-mono text-[0.7rem] font-semibold uppercase tracking-wider text-primary"
                                >
                                    1. Prefix Autocomplete (prefixEntries)
                                </label>
                                <input
                                    id="trie-prefix-input"
                                    type="text"
                                    value={prefixQuery}
                                    onChange={(e) =>
                                        setPrefixQuery(e.target.value)
                                    }
                                    className="mt-2 w-full rounded-md border border-(--border) bg-surface px-3 py-1.5 font-mono text-xs text-heading"
                                />
                                <ul className="mt-3 space-y-1.5 font-mono text-xs">
                                    {prefixMatches.length === 0 ? (
                                        <li className="text-content-muted">
                                            No routes match &quot;{prefixQuery}
                                            &quot;
                                        </li>
                                    ) : (
                                        prefixMatches.map(([k, v]) => (
                                            <li
                                                key={k}
                                                className="flex items-center justify-between rounded border border-(--border) bg-surface px-2.5 py-1.5"
                                            >
                                                <span className="text-heading">
                                                    {k}
                                                </span>
                                                <span className="text-secondary">
                                                    {v}
                                                </span>
                                            </li>
                                        ))
                                    )}
                                </ul>
                            </div>

                            <div className="rounded-lg border border-(--border) bg-surface-bar p-4">
                                <label
                                    htmlFor="trie-longest-input"
                                    className="block font-mono text-[0.7rem] font-semibold uppercase tracking-wider text-secondary"
                                >
                                    2. HTTP Route Matcher (longestPrefixOf)
                                </label>
                                <input
                                    id="trie-longest-input"
                                    type="text"
                                    value={routePath}
                                    onChange={(e) =>
                                        setRoutePath(e.target.value)
                                    }
                                    className="mt-2 w-full rounded-md border border-(--border) bg-surface px-3 py-1.5 font-mono text-xs text-heading"
                                />
                                <div className="mt-3 rounded-md border border-secondary/40 bg-secondary/10 p-3 font-mono text-xs">
                                    {longestMatch ? (
                                        <>
                                            <div className="text-content-muted">
                                                Matched prefix:
                                            </div>
                                            <div className="mt-1 font-bold text-secondary">
                                                {longestMatch[0]} -&gt;{" "}
                                                {longestMatch[1]}
                                            </div>
                                        </>
                                    ) : (
                                        <span className="text-content-muted">
                                            No matching route prefix
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <label
                                className="sr-only"
                                htmlFor="trie-add-route-input"
                            >
                                Add route to TrieMap
                            </label>
                            <input
                                id="trie-add-route-input"
                                type="text"
                                value={newRoute}
                                onChange={(e) => setNewRoute(e.target.value)}
                                className="min-w-44 flex-1 rounded-md border border-(--border) bg-surface-bar px-3 py-1.5 font-mono text-xs text-heading"
                            />
                            <button
                                type="button"
                                className={primaryControlButtonClasses}
                                onClick={() => {
                                    const trimmed = newRoute.trim();
                                    if (!trimmed) return;
                                    setRoutes((prev) => [
                                        ...prev.filter(([k]) => k !== trimmed),
                                        [trimmed, `custom-${prev.length + 1}`],
                                    ]);
                                }}
                            >
                                set() route
                            </button>
                        </div>
                    </div>
                ) : null}

                {activeId === "bit-set" ? (
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {(
                                [
                                    {
                                        label: "BitSet A (click bits to toggle)",
                                        bits: setABits,
                                        setter: setSetABits,
                                        activeClass:
                                            "border-primary/60 bg-primary/18 text-primary font-bold",
                                    },
                                    {
                                        label: "BitSet B (click bits to toggle)",
                                        bits: setBBits,
                                        setter: setSetBBits,
                                        activeClass:
                                            "border-secondary/60 bg-secondary/18 text-secondary font-bold",
                                    },
                                ] as const
                            ).map((group) => (
                                <div
                                    key={group.label}
                                    className="rounded-lg border border-(--border) bg-surface-bar p-4"
                                >
                                    <p className="font-mono text-xs font-semibold text-heading">
                                        {group.label}
                                    </p>
                                    <div className="mt-3 grid grid-cols-6 gap-1.5">
                                        {Array.from(
                                            { length: BIT_COUNT },
                                            (_, bit) => {
                                                const on =
                                                    group.bits.includes(bit);
                                                return (
                                                    <button
                                                        key={bit}
                                                        type="button"
                                                        aria-pressed={on}
                                                        onClick={() =>
                                                            toggleBit(
                                                                group.bits,
                                                                group.setter,
                                                                bit
                                                            )
                                                        }
                                                        className={`cursor-pointer rounded border py-1.5 font-mono text-xs transition-colors ${
                                                            on
                                                                ? group.activeClass
                                                                : "border-(--border) bg-surface text-content-muted hover:text-heading"
                                                        }`}
                                                    >
                                                        {bit}
                                                    </button>
                                                );
                                            }
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                            {(
                                [
                                    ["A.union(B)", bitOps.union],
                                    ["A.intersection(B)", bitOps.intersection],
                                    ["A.difference(B)", bitOps.difference],
                                    [
                                        "A.symmetricDifference(B)",
                                        bitOps.symDiff,
                                    ],
                                ] as const
                            ).map(([opName, arr]) => (
                                <div
                                    key={opName}
                                    className="rounded-lg border border-(--border) bg-surface-bar p-3 font-mono text-xs"
                                >
                                    <div className="text-[0.68rem] text-content-muted">
                                        {opName}
                                    </div>
                                    <div className="mt-1 font-semibold text-heading">
                                        [{arr.join(", ")}]
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : null}

                {activeId === "bloom-filter" ? (
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <label className="block rounded-lg border border-(--border) bg-surface-bar p-3 font-mono text-xs">
                                <span className="text-content-muted">
                                    Expected items (n):{" "}
                                    <strong>{targetItems}</strong>
                                </span>
                                <input
                                    type="range"
                                    min={10}
                                    max={200}
                                    step={10}
                                    value={targetItems}
                                    onChange={(e) =>
                                        setTargetItems(Number(e.target.value))
                                    }
                                    className="mt-2 w-full accent-primary"
                                />
                            </label>
                            <label className="block rounded-lg border border-(--border) bg-surface-bar p-3 font-mono text-xs">
                                <span className="text-content-muted">
                                    Target FPR (p):{" "}
                                    <strong>
                                        {(targetFpr * 100).toFixed(1)}%
                                    </strong>
                                </span>
                                <input
                                    type="range"
                                    min={0.01}
                                    max={0.25}
                                    step={0.01}
                                    value={targetFpr}
                                    onChange={(e) =>
                                        setTargetFpr(Number(e.target.value))
                                    }
                                    className="mt-2 w-full accent-violet"
                                />
                            </label>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <label
                                className="sr-only"
                                htmlFor="bloom-key-input"
                            >
                                Key to test or insert
                            </label>
                            <input
                                id="bloom-key-input"
                                type="text"
                                value={bloomInput}
                                onChange={(e) => setBloomInput(e.target.value)}
                                className="min-w-44 flex-1 rounded-md border border-(--border) bg-surface-bar px-3 py-1.5 font-mono text-xs text-heading"
                            />
                            <button
                                type="button"
                                className={primaryControlButtonClasses}
                                onClick={() => {
                                    const trimmed = bloomInput.trim();
                                    if (
                                        !trimmed ||
                                        insertedKeys.includes(trimmed)
                                    ) {
                                        return;
                                    }
                                    setInsertedKeys((prev) => [
                                        ...prev,
                                        trimmed,
                                    ]);
                                }}
                            >
                                add() key
                            </button>
                            <button
                                type="button"
                                className={controlButtonClasses}
                                onClick={() =>
                                    setInsertedKeys([
                                        "order:1001",
                                        "order:1002",
                                        "order:1003",
                                        "user:ada",
                                    ])
                                }
                            >
                                Reset
                            </button>
                        </div>

                        <div className="space-y-3 rounded-lg border border-(--border) bg-surface-bar p-4 font-mono text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span>
                                    has(&quot;{bloomInput.trim()}&quot;) =&gt;{" "}
                                    <strong
                                        className={
                                            bloomTestResult
                                                ? isActuallyPresent
                                                    ? "text-secondary"
                                                    : "text-tertiary"
                                                : "text-primary"
                                        }
                                    >
                                        {bloomTestResult
                                            ? isActuallyPresent
                                                ? "true (present)"
                                                : "true (FALSE POSITIVE!)"
                                            : "false (definitely absent)"}
                                    </strong>
                                </span>
                                <span className="text-content-muted">
                                    set bits: {bloom.setBitCount} /{" "}
                                    {bloom.bitCount}
                                </span>
                            </div>
                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface">
                                <div
                                    className="h-full rounded-full bg-primary transition-all duration-200"
                                    style={{
                                        width: `${Math.min(100, Math.round((bloom.setBitCount / bloom.bitCount) * 100))}%`,
                                    }}
                                />
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {insertedKeys.map((k) => (
                                    <span
                                        key={k}
                                        className="rounded border border-(--border) bg-surface px-2 py-0.5 text-[0.7rem] text-content-muted"
                                    >
                                        {k}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : null}
            </WorkbenchFrame>
        </div>
    );
}
