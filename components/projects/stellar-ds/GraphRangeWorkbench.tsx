import { useMemo, useState } from "react";
import { DisjointSet } from "stellar-ds/disjoint-set";
import { FenwickTree } from "stellar-ds/fenwick-tree";
import { bfs, dfs, dijkstra, Graph, topologicalSort } from "stellar-ds/graph";
import { SegmentTree } from "stellar-ds/segment-tree";
import { getStructureById, type StructureId } from "@/lib/stellar-ds-catalog";
import {
    controlButtonClasses,
    pillSelectorClasses,
    primaryControlButtonClasses,
    WorkbenchFrame,
} from "./WorkbenchFrame";

type GraphRangeId = "graph" | "disjoint-set" | "fenwick-tree" | "segment-tree";

const GRAPH_RANGE_IDS: readonly GraphRangeId[] = [
    "graph",
    "disjoint-set",
    "fenwick-tree",
    "segment-tree",
];

function isGraphRangeId(id: StructureId): id is GraphRangeId {
    return (GRAPH_RANGE_IDS as readonly string[]).includes(id);
}

interface GraphRangeWorkbenchProps {
    selectedId: StructureId;
    onSelectStructure: (id: StructureId) => void;
}

const GRAPH_NODES: Record<string, { x: number; y: number }> = {
    edge: { x: 60, y: 110 },
    auth: { x: 185, y: 45 },
    cache: { x: 185, y: 175 },
    api: { x: 325, y: 110 },
    db: { x: 460, y: 110 },
};

const GRAPH_EDGES: readonly [string, string, number][] = [
    ["edge", "auth", 8],
    ["edge", "cache", 4],
    ["auth", "api", 6],
    ["cache", "api", 15],
    ["cache", "db", 28],
    ["api", "db", 7],
    ["edge", "db", 34],
];

const REGIONS = [
    "us-east",
    "us-west",
    "eu-west",
    "eu-cent",
    "ap-ne",
    "sa-east",
] as const;

const INITIAL_FENWICK = [120, 95, 210, 180, 150, 240] as const;

function createSeededDisjointSet(): DisjointSet<string> {
    const ds = DisjointSet.from(REGIONS);
    ds.union("us-east", "us-west");
    ds.union("eu-west", "eu-cent");
    return ds;
}

export function GraphRangeWorkbench({
    selectedId,
    onSelectStructure,
}: GraphRangeWorkbenchProps): React.ReactElement {
    const activeId: GraphRangeId = isGraphRangeId(selectedId)
        ? selectedId
        : "graph";

    // Graph state
    const [graphAlgo, setGraphAlgo] = useState<
        "dijkstra" | "bfs" | "dfs" | "topo"
    >("dijkstra");
    const [targetNode, setTargetNode] = useState<string>("db");

    const networkGraph = useMemo(() => {
        const g = Graph.directed<string, number>();
        for (const [u, v, w] of GRAPH_EDGES) {
            g.addEdge(u, v, w);
        }
        return g;
    }, []);

    const dijkstraResult = useMemo(() => {
        const paths = dijkstra(networkGraph, "edge");
        const entry = paths.get(targetNode);
        const pathNodes: string[] = [];
        const pathEdges = new Set<string>();
        let cur: string | undefined = targetNode;
        while (cur !== undefined && paths.has(cur)) {
            pathNodes.unshift(cur);
            const prev: string | undefined = paths.get(cur)?.previous;
            if (prev !== undefined) {
                pathEdges.add(`${prev}->${cur}`);
            }
            cur = prev;
        }
        return {
            distance: entry?.distance,
            pathNodes,
            pathEdges,
        };
    }, [networkGraph, targetNode]);

    const bfsOrder = useMemo(
        () => [...bfs(networkGraph, "edge")],
        [networkGraph]
    );
    const dfsOrder = useMemo(
        () => [...dfs(networkGraph, "edge")],
        [networkGraph]
    );
    const topoOrder = useMemo(
        () => topologicalSort(networkGraph) ?? [],
        [networkGraph]
    );

    // DisjointSet state
    const [ds, setDs] = useState<DisjointSet<string>>(() =>
        createSeededDisjointSet()
    );
    const [dsComponents, setDsComponents] = useState<string[][]>(() =>
        createSeededDisjointSet().components()
    );
    const [selectedRegionA, setSelectedRegionA] = useState<string>("us-east");
    const [selectedRegionB, setSelectedRegionB] = useState<string>("eu-west");
    const [dsLog, setDsLog] = useState(
        "6 regions grouped into disjoint clusters via union-by-size + path compression"
    );

    // FenwickTree state
    const [fenwickValues, setFenwickValues] = useState<number[]>(() => [
        ...INITIAL_FENWICK,
    ]);
    const [fenwickRange, setFenwickRange] = useState<[number, number]>([1, 4]);
    const fenwickTree = useMemo(
        () => FenwickTree.from(fenwickValues),
        [fenwickValues]
    );

    // SegmentTree state
    const [segMode, setSegMode] = useState<"max" | "min" | "sum">("max");
    const [segValues, setSegValues] = useState<number[]>([
        18, 45, 22, 88, 31, 64,
    ]);
    const [segRange, setSegRange] = useState<[number, number]>([1, 4]);

    const segTree = useMemo(() => {
        if (segMode === "min") return SegmentTree.min(segValues);
        if (segMode === "sum") return SegmentTree.sum(segValues);
        return SegmentTree.max(segValues);
    }, [segMode, segValues]);

    const segAnswer = segTree.query(segRange[0], segRange[1]);

    const meta = getStructureById(activeId);

    const metrics =
        activeId === "graph"
            ? [
                  {
                      label: "V / E",
                      value: `${networkGraph.size} / ${networkGraph.edgeCount}`,
                  },
                  {
                      label: `dist(edge->${targetNode})`,
                      value:
                          dijkstraResult.distance !== undefined
                              ? `${dijkstraResult.distance}ms`
                              : "—",
                  },
              ]
            : activeId === "disjoint-set"
              ? [
                    { label: "elements", value: REGIONS.length },
                    { label: "components", value: dsComponents.length },
                ]
              : activeId === "fenwick-tree"
                ? [
                      {
                          label: `rangeSum(${fenwickRange[0]},${fenwickRange[1]})`,
                          value: fenwickTree.rangeSum(
                              fenwickRange[0],
                              fenwickRange[1]
                          ),
                      },
                      {
                          label: `prefixSum(${fenwickRange[1]})`,
                          value: fenwickTree.prefixSum(fenwickRange[1]),
                      },
                  ]
                : [
                      { label: "monoid", value: segMode.toUpperCase() },
                      {
                          label: `query(${segRange[0]},${segRange[1]})`,
                          value: segAnswer,
                      },
                  ];

    const COMPONENT_COLORS = [
        "border-primary/50 bg-primary/14 text-primary",
        "border-secondary/50 bg-secondary/14 text-secondary",
        "border-violet/50 bg-violet/14 text-violet",
        "border-tertiary/50 bg-tertiary/14 text-tertiary",
    ] as const;

    return (
        <div className="space-y-5">
            <fieldset className="flex flex-wrap gap-2">
                <legend className="sr-only">
                    Select graph or range structure
                </legend>
                {GRAPH_RANGE_IDS.map((id) => {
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
                {activeId === "graph" ? (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2">
                            {(
                                [
                                    ["dijkstra", "Dijkstra Shortest Path"],
                                    ["bfs", "BFS Levels"],
                                    ["dfs", "Iterative DFS"],
                                    ["topo", "Topological Sort"],
                                ] as const
                            ).map(([id, label]) => (
                                <button
                                    key={id}
                                    type="button"
                                    onClick={() => setGraphAlgo(id)}
                                    className={pillSelectorClasses(
                                        graphAlgo === id
                                    )}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>

                        {graphAlgo === "dijkstra" ? (
                            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-content-muted">
                                <span>Target node:</span>
                                {["auth", "cache", "api", "db"].map((node) => (
                                    <button
                                        key={node}
                                        type="button"
                                        onClick={() => setTargetNode(node)}
                                        className={pillSelectorClasses(
                                            targetNode === node
                                        )}
                                    >
                                        {node}
                                    </button>
                                ))}
                            </div>
                        ) : null}

                        <div className="overflow-x-auto rounded-lg border border-(--border) bg-surface-bar p-4">
                            <svg
                                viewBox="0 0 520 220"
                                className="mx-auto h-52 w-full max-w-xl"
                            >
                                <title>
                                    Directed weighted service latency graph
                                </title>
                                {GRAPH_EDGES.map(([u, v, w]) => {
                                    const from = GRAPH_NODES[u];
                                    const to = GRAPH_NODES[v];
                                    if (!from || !to) return null;
                                    const active =
                                        graphAlgo === "dijkstra" &&
                                        dijkstraResult.pathEdges.has(
                                            `${u}->${v}`
                                        );
                                    const midX = (from.x + to.x) / 2;
                                    const midY = (from.y + to.y) / 2 - 6;
                                    return (
                                        <g key={`${u}-${v}`}>
                                            <line
                                                x1={from.x}
                                                y1={from.y}
                                                x2={to.x}
                                                y2={to.y}
                                                stroke={
                                                    active
                                                        ? "var(--color-primary)"
                                                        : "var(--border-strong)"
                                                }
                                                strokeWidth={active ? 3 : 1.5}
                                            />
                                            <text
                                                x={midX}
                                                y={midY}
                                                textAnchor="middle"
                                                className="fill-current font-mono text-[11px] text-content-muted"
                                            >
                                                {w}ms
                                            </text>
                                        </g>
                                    );
                                })}

                                {Object.entries(GRAPH_NODES).map(
                                    ([name, pos]) => {
                                        const onPath =
                                            graphAlgo === "dijkstra" &&
                                            dijkstraResult.pathNodes.includes(
                                                name
                                            );
                                        return (
                                            <g key={name}>
                                                <circle
                                                    cx={pos.x}
                                                    cy={pos.y}
                                                    r={24}
                                                    fill="var(--surface)"
                                                    stroke={
                                                        onPath
                                                            ? "var(--color-primary)"
                                                            : "var(--border-strong)"
                                                    }
                                                    strokeWidth={
                                                        onPath ? 2.5 : 1.5
                                                    }
                                                />
                                                <text
                                                    x={pos.x}
                                                    y={pos.y + 4}
                                                    textAnchor="middle"
                                                    className="fill-current font-mono text-xs font-bold text-heading"
                                                >
                                                    {name}
                                                </text>
                                            </g>
                                        );
                                    }
                                )}
                            </svg>

                            <p className="mt-2 text-center font-mono text-xs text-heading">
                                {graphAlgo === "dijkstra"
                                    ? `Shortest path: ${dijkstraResult.pathNodes.join(" -> ")} (${dijkstraResult.distance}ms)`
                                    : graphAlgo === "bfs"
                                      ? `bfs(graph, "edge"): ${bfsOrder.join(" -> ")}`
                                      : graphAlgo === "dfs"
                                        ? `dfs(graph, "edge"): ${dfsOrder.join(" -> ")}`
                                        : `topologicalSort(graph): ${topoOrder.join(" -> ")}`}
                            </p>
                        </div>
                    </div>
                ) : null}

                {activeId === "disjoint-set" ? (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2">
                            <label className="sr-only" htmlFor="ds-region-a">
                                Region A
                            </label>
                            <select
                                id="ds-region-a"
                                value={selectedRegionA}
                                onChange={(e) =>
                                    setSelectedRegionA(e.target.value)
                                }
                                className="rounded-md border border-(--border) bg-surface-bar px-2.5 py-1.5 font-mono text-xs text-heading"
                            >
                                {REGIONS.map((r) => (
                                    <option key={r} value={r}>
                                        {r}
                                    </option>
                                ))}
                            </select>
                            <label className="sr-only" htmlFor="ds-region-b">
                                Region B
                            </label>
                            <select
                                id="ds-region-b"
                                value={selectedRegionB}
                                onChange={(e) =>
                                    setSelectedRegionB(e.target.value)
                                }
                                className="rounded-md border border-(--border) bg-surface-bar px-2.5 py-1.5 font-mono text-xs text-heading"
                            >
                                {REGIONS.map((r) => (
                                    <option key={r} value={r}>
                                        {r}
                                    </option>
                                ))}
                            </select>
                            <button
                                type="button"
                                className={primaryControlButtonClasses}
                                onClick={() => {
                                    const merged = ds.union(
                                        selectedRegionA,
                                        selectedRegionB
                                    );
                                    setDsComponents(ds.components());
                                    setDsLog(
                                        merged
                                            ? `union("${selectedRegionA}", "${selectedRegionB}") merged two clusters -> ${ds.componentCount} components`
                                            : `"${selectedRegionA}" and "${selectedRegionB}" are already connected`
                                    );
                                }}
                            >
                                union(a, b)
                            </button>
                            <button
                                type="button"
                                className={controlButtonClasses}
                                onClick={() => {
                                    const ok = ds.connected(
                                        selectedRegionA,
                                        selectedRegionB
                                    );
                                    setDsLog(
                                        `connected("${selectedRegionA}", "${selectedRegionB}") => ${ok}`
                                    );
                                }}
                            >
                                connected(a, b)
                            </button>
                            <button
                                type="button"
                                className={controlButtonClasses}
                                onClick={() => {
                                    const fresh = createSeededDisjointSet();
                                    setDs(fresh);
                                    setDsComponents(fresh.components());
                                    setDsLog("Reset disjoint region clusters");
                                }}
                            >
                                Reset
                            </button>
                        </div>

                        <div className="rounded-lg border border-(--border) bg-surface-bar p-4">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                {dsComponents.map((members, idx) => (
                                    <div
                                        key={members.join(",")}
                                        className={`rounded-md border p-3 font-mono text-xs ${
                                            COMPONENT_COLORS[
                                                idx % COMPONENT_COLORS.length
                                            ]
                                        }`}
                                    >
                                        <div className="text-[0.65rem] uppercase tracking-wider opacity-85">
                                            Cluster #{idx + 1} (size{" "}
                                            {members.length})
                                        </div>
                                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                                            {members.map((m) => (
                                                <span
                                                    key={m}
                                                    className="rounded bg-surface px-2 py-0.5 text-heading"
                                                >
                                                    {m}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <p className="mt-3 font-mono text-xs text-content-muted">
                                {dsLog}
                            </p>
                        </div>
                    </div>
                ) : null}

                {activeId === "fenwick-tree" ? (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-content-muted">
                            <label className="inline-flex items-center gap-2">
                                <span>left: {fenwickRange[0]}</span>
                                <input
                                    type="range"
                                    min={0}
                                    max={fenwickValues.length - 1}
                                    value={fenwickRange[0]}
                                    onChange={(e) => {
                                        const left = Number(e.target.value);
                                        setFenwickRange([
                                            left,
                                            Math.max(left, fenwickRange[1]),
                                        ]);
                                    }}
                                    className="accent-primary"
                                />
                            </label>
                            <label className="inline-flex items-center gap-2">
                                <span>right: {fenwickRange[1]}</span>
                                <input
                                    type="range"
                                    min={0}
                                    max={fenwickValues.length - 1}
                                    value={fenwickRange[1]}
                                    onChange={(e) => {
                                        const right = Number(e.target.value);
                                        setFenwickRange([
                                            Math.min(fenwickRange[0], right),
                                            right,
                                        ]);
                                    }}
                                    className="accent-primary"
                                />
                            </label>
                            <button
                                type="button"
                                className={controlButtonClasses}
                                onClick={() =>
                                    setFenwickValues([...INITIAL_FENWICK])
                                }
                            >
                                Reset
                            </button>
                        </div>

                        <div className="rounded-lg border border-(--border) bg-surface-bar p-4">
                            <p className="font-mono text-[0.7rem] uppercase tracking-wider text-content-muted">
                                Click any bucket to add(+25) in O(log n) —
                                highlighted range [{fenwickRange[0]}..
                                {fenwickRange[1]}]
                            </p>
                            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-6">
                                {fenwickValues.map((val, idx) => {
                                    const inRange =
                                        idx >= fenwickRange[0] &&
                                        idx <= fenwickRange[1];
                                    return (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => {
                                                const next =
                                                    FenwickTree.from(
                                                        fenwickValues
                                                    );
                                                next.add(idx, 25);
                                                setFenwickValues(
                                                    next.toArray()
                                                );
                                            }}
                                            className={`cursor-pointer rounded-md border p-2.5 text-center font-mono text-xs transition-colors ${
                                                inRange
                                                    ? "border-primary/55 bg-primary/14 font-bold text-primary"
                                                    : "border-(--border) bg-surface text-heading hover:border-primary/40"
                                            }`}
                                        >
                                            <div className="text-[0.65rem] text-content-muted">
                                                hr {idx}
                                            </div>
                                            <div className="mt-0.5 text-sm">
                                                {val}
                                            </div>
                                            <div className="mt-1 text-[0.62rem] opacity-80">
                                                +25
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                ) : null}

                {activeId === "segment-tree" ? (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2">
                            {(["max", "min", "sum"] as const).map((mode) => (
                                <button
                                    key={mode}
                                    type="button"
                                    onClick={() => setSegMode(mode)}
                                    className={pillSelectorClasses(
                                        segMode === mode
                                    )}
                                >
                                    SegmentTree.{mode}()
                                </button>
                            ))}
                            <button
                                type="button"
                                className={controlButtonClasses}
                                onClick={() =>
                                    setSegValues([18, 45, 22, 88, 31, 64])
                                }
                            >
                                Reset
                            </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-content-muted">
                            <label className="inline-flex items-center gap-2">
                                <span>left: {segRange[0]}</span>
                                <input
                                    type="range"
                                    min={0}
                                    max={segValues.length - 1}
                                    value={segRange[0]}
                                    onChange={(e) => {
                                        const left = Number(e.target.value);
                                        setSegRange([
                                            left,
                                            Math.max(left, segRange[1]),
                                        ]);
                                    }}
                                    className="accent-secondary"
                                />
                            </label>
                            <label className="inline-flex items-center gap-2">
                                <span>right: {segRange[1]}</span>
                                <input
                                    type="range"
                                    min={0}
                                    max={segValues.length - 1}
                                    value={segRange[1]}
                                    onChange={(e) => {
                                        const right = Number(e.target.value);
                                        setSegRange([
                                            Math.min(segRange[0], right),
                                            right,
                                        ]);
                                    }}
                                    className="accent-secondary"
                                />
                            </label>
                        </div>

                        <div className="rounded-lg border border-(--border) bg-surface-bar p-4">
                            <p className="font-mono text-[0.7rem] uppercase tracking-wider text-content-muted">
                                Click any leaf to bump (+10) in O(log n) —
                                query({segRange[0]}, {segRange[1]}) ={" "}
                                <strong className="text-secondary">
                                    {segAnswer}
                                </strong>
                            </p>
                            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-6">
                                {segValues.map((val, idx) => {
                                    const inRange =
                                        idx >= segRange[0] &&
                                        idx <= segRange[1];
                                    return (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => {
                                                setSegValues((prev) =>
                                                    prev.map((item, i) =>
                                                        i === idx
                                                            ? item + 10
                                                            : item
                                                    )
                                                );
                                            }}
                                            className={`cursor-pointer rounded-md border p-2.5 text-center font-mono text-xs transition-colors ${
                                                inRange
                                                    ? "border-secondary/55 bg-secondary/14 font-bold text-secondary"
                                                    : "border-(--border) bg-surface text-heading hover:border-secondary/40"
                                            }`}
                                        >
                                            <div className="text-[0.65rem] text-content-muted">
                                                [{idx}]
                                            </div>
                                            <div className="mt-0.5 text-sm">
                                                {val}ms
                                            </div>
                                            <div className="mt-1 text-[0.62rem] opacity-80">
                                                +10
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                ) : null}
            </WorkbenchFrame>
        </div>
    );
}
