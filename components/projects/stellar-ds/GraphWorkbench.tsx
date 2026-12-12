import { useMemo, useState } from "react";
import {
    aStar,
    bfs,
    dijkstra,
    Graph,
    hasCycle,
    minimumSpanningTree,
    topologicalSort,
} from "stellar-ds/graph";
import { getStellarDsDemoById } from "@/lib/stellar-ds-catalog";
import {
    controlButtonClasses,
    primaryControlButtonClasses,
    WorkbenchFrame,
} from "./WorkbenchFrame";

type GraphAlgo = "astar" | "dijkstra" | "mst" | "topo" | "bfs";

const EDGES: readonly [string, string, number][] = [
    ["edge", "api", 12],
    ["edge", "auth", 7],
    ["auth", "api", 4],
    ["api", "cache", 3],
    ["api", "db", 18],
    ["cache", "db", 5],
];

const COORDS: Record<string, { x: number; y: number }> = {
    edge: { x: 0, y: 1 },
    auth: { x: 1, y: 0 },
    api: { x: 2, y: 1 },
    cache: { x: 3, y: 0 },
    db: { x: 4, y: 1 },
};

function buildDirectedGraph(withCycle: boolean): Graph<string, number> {
    const g = Graph.directed<string, number>();
    for (const [u, v, w] of EDGES) {
        g.addEdge(u, v, w);
    }
    if (withCycle) {
        g.addEdge("db", "auth", 9);
    }
    return g;
}

function buildUndirectedGraph(): Graph<string, number> {
    const g = Graph.undirected<string, number>();
    for (const [u, v, w] of EDGES) {
        g.addEdge(u, v, w);
    }
    return g;
}

const ALGO_OPTIONS: readonly { id: GraphAlgo; label: string }[] = [
    { id: "astar", label: "A* (v2)" },
    { id: "mst", label: "Kruskal MST (v2)" },
    { id: "dijkstra", label: "Dijkstra" },
    { id: "topo", label: "Topological Sort" },
    { id: "bfs", label: "BFS" },
];

export function GraphWorkbench(): React.ReactElement {
    const [algo, setAlgo] = useState<GraphAlgo>("astar");
    const [injectCycle, setInjectCycle] = useState(false);

    const meta = getStellarDsDemoById("graph");

    const result = useMemo(() => {
        const directed = buildDirectedGraph(injectCycle);
        const undirected = buildUndirectedGraph();
        const cyclic = hasCycle(directed);

        if (algo === "astar") {
            const path = aStar(directed, "edge", "db", (u, goal) => {
                const a = COORDS[u];
                const b = COORDS[goal];
                if (!a || !b) {
                    return 0;
                }
                return Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
            });
            return {
                cyclic,
                headline: path
                    ? `aStar(graph, "edge", "db", h): ${path.path.join(" -> ")} (${path.distance}ms)`
                    : "No path found",
                rows: EDGES.map(([u, v, w]) => ({
                    label: `${u} -> ${v}`,
                    value: `${w}ms`,
                    highlighted: Boolean(
                        path &&
                        path.path.some(
                            (node, i) => node === u && path.path[i + 1] === v
                        )
                    ),
                })),
            };
        }

        if (algo === "mst") {
            const mstEdges = minimumSpanningTree(undirected) ?? [];
            const totalWeight = mstEdges.reduce((sum, e) => sum + e.weight, 0);
            const selected = new Set(
                mstEdges.map((e) => `${e.from}:${e.to}:${e.weight}`)
            );
            return {
                cyclic,
                headline: `minimumSpanningTree(undirected): ${mstEdges.length} edges, total weight ${totalWeight}ms`,
                rows: EDGES.map(([u, v, w]) => ({
                    label: `${u} <-> ${v}`,
                    value: `${w}ms`,
                    highlighted:
                        selected.has(`${u}:${v}:${w}`) ||
                        selected.has(`${v}:${u}:${w}`),
                })),
            };
        }

        if (algo === "dijkstra") {
            const distances = dijkstra(directed, "edge");
            return {
                cyclic,
                headline: `dijkstra(graph, "edge"): shortest latency to every service`,
                rows: [...distances.entries()].map(([vertex, entry]) => ({
                    label: vertex,
                    value: `${entry.distance}ms${entry.previous ? ` via ${entry.previous}` : " (source)"}`,
                    highlighted: vertex === "db",
                })),
            };
        }

        if (algo === "topo") {
            const order = topologicalSort(directed);
            return {
                cyclic,
                headline: order
                    ? `topologicalSort(graph): ${order.join(" -> ")}`
                    : "topologicalSort(graph): undefined (cycle detected via hasCycle === true)",
                rows: (order ?? ["edge", "auth", "api", "cache", "db"]).map(
                    (v, i) => ({
                        label: order ? `Step ${i + 1}` : v,
                        value: order ? v : "blocked by cycle",
                        highlighted: Boolean(order),
                    })
                ),
            };
        }

        const visited = [...bfs(directed, "edge")];
        return {
            cyclic,
            headline: `bfs(graph, "edge"): ${visited.join(" -> ")}`,
            rows: visited.map((v, i) => ({
                label: `Hop #${i + 1}`,
                value: v,
                highlighted: i === 0 || i === visited.length - 1,
            })),
        };
    }, [algo, injectCycle]);

    return (
        <WorkbenchFrame
            meta={meta}
            metrics={[
                { label: "Vertices", value: 5 },
                { label: "Edges", value: injectCycle ? 7 : 6 },
                { label: "hasCycle", value: result.cyclic ? "true" : "false" },
            ]}
        >
            <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                    {ALGO_OPTIONS.map((option) => (
                        <button
                            key={option.id}
                            type="button"
                            onClick={() => setAlgo(option.id)}
                            className={
                                algo === option.id
                                    ? primaryControlButtonClasses
                                    : controlButtonClasses
                            }
                        >
                            {option.label}
                        </button>
                    ))}
                    <button
                        type="button"
                        onClick={() => setInjectCycle((prev) => !prev)}
                        className={controlButtonClasses}
                    >
                        {injectCycle
                            ? "Remove Cycle (db -> auth)"
                            : "Inject Cycle (db -> auth)"}
                    </button>
                </div>

                <div className="rounded-lg border border-(--border) bg-surface-bar p-4">
                    <p className="font-mono text-xs font-semibold text-primary">
                        {result.headline}
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {result.rows.map((row) => (
                            <div
                                key={`${row.label}-${row.value}`}
                                className={`flex items-center justify-between rounded-md border px-3 py-2 font-mono text-xs ${
                                    row.highlighted
                                        ? "border-primary/45 bg-primary/10 text-heading"
                                        : "border-(--border) bg-surface text-content-muted"
                                }`}
                            >
                                <span>{row.label}</span>
                                <span className="font-semibold">
                                    {row.value}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </WorkbenchFrame>
    );
}
