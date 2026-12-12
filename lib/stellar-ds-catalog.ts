export type StructureCategoryId =
    | "linear"
    | "caches"
    | "ordered"
    | "associative"
    | "prefix-prob"
    | "graph-range";

export type StellarDsDemoId =
    | "caches"
    | "graph"
    | "prefix"
    | "interval"
    | "probabilistic";

export type StructureId =
    | "stack"
    | "queue"
    | "deque"
    | "linked-list"
    | "ring-buffer"
    | "lru-cache"
    | "lfu-cache"
    | "heap"
    | "indexed-heap"
    | "tree-map"
    | "tree-set"
    | "sorted-array"
    | "skip-list"
    | "bi-map"
    | "multi-map"
    | "multi-set"
    | "ordered-multi-map"
    | "trie"
    | "radix-tree"
    | "bit-set"
    | "bloom-filter"
    | "count-min-sketch"
    | "graph"
    | "disjoint-set"
    | "interval-tree"
    | "fenwick-tree"
    | "segment-tree";

export interface StructureCategory {
    id: StructureCategoryId;
    label: string;
    shortLabel: string;
}

export interface StructureMeta {
    id: StructureId;
    name: string;
    subpath: string;
    category: StructureCategoryId;
    backing: string;
    complexity: string;
    useCase: string;
    docsUrl: string;
    demoId?: StellarDsDemoId;
}

export interface StellarDsDemoMeta {
    id: StellarDsDemoId;
    tabLabel: string;
    title: string;
    subpath: string;
    summary: string;
    snippet: string;
}

const DOCS_BASE = "https://stellar-ds.hamadeh.dev/examples";

export const STRUCTURE_CATEGORIES: readonly StructureCategory[] = [
    { id: "linear", label: "Linear & Buffering", shortLabel: "Linear" },
    { id: "caches", label: "Bounded Caches", shortLabel: "Caches" },
    { id: "ordered", label: "Heaps & Ordered", shortLabel: "Ordered" },
    {
        id: "associative",
        label: "Multi & Bidirectional",
        shortLabel: "Multi & Bi",
    },
    {
        id: "prefix-prob",
        label: "Prefix, Bit & Probabilistic",
        shortLabel: "Prefix & Prob",
    },
    {
        id: "graph-range",
        label: "Graphs, Intervals & Ranges",
        shortLabel: "Graphs & Ranges",
    },
];

export const STELLAR_DS_DEMOS: readonly StellarDsDemoMeta[] = [
    {
        id: "caches",
        tabLabel: "Caches",
        title: "LRUCache vs LFUCache",
        subpath: "stellar-ds/lru-cache · stellar-ds/lfu-cache",
        summary:
            "Compare O(1) linked-list LRU eviction against O(1) frequency-bucket LFU under one-off scan traffic.",
        snippet: `import { LFUCache } from "stellar-ds/lfu-cache";
import { LRUCache } from "stellar-ds/lru-cache";

const lru = new LRUCache<string, string>(3);
const lfu = new LFUCache<string, string>(3);
lru.set("user:ada", "hot").get("user:ada");
lfu.set("user:ada", "hot").get("user:ada"); // freq = 2, protected from scans`,
    },
    {
        id: "graph",
        tabLabel: "Graph v2",
        title: "Graph Algorithms",
        subpath: "stellar-ds/graph",
        summary:
            "Adjacency-map graphs with BFS, Topological Sort, Dijkstra, and v2 A*, Kruskal MST, and cycle detection.",
        snippet: `import { aStar, Graph, hasCycle, minimumSpanningTree } from "stellar-ds/graph";

const net = Graph.undirected<string, number>()
    .addEdge("edge", "api", 12)
    .addEdge("api", "db", 8)
    .addEdge("edge", "db", 35);

aStar(net, "edge", "db", () => 0); // { distance: 20, path: ["edge", "api", "db"] }
minimumSpanningTree(net);          // Kruskal MST edges sorted by weight
hasCycle(net);                     // true`,
    },
    {
        id: "prefix",
        tabLabel: "Prefix Routing",
        title: "RadixTree",
        subpath: "stellar-ds/radix-tree",
        summary:
            "Path-compressed prefix index for HTTP route matching, command dispatch, and longest-prefix lookup.",
        snippet: `import { RadixTree } from "stellar-ds/radix-tree";

const routes = RadixTree.from([
    ["/", "home"],
    ["/api/v1/users", "users-v1"],
    ["/api/v2/users", "users-v2"],
]);

routes.longestPrefixOf("/api/v2/users/42"); // ["/api/v2/users", "users-v2"]
[...routes.prefixEntries("/api/")];`,
    },
    {
        id: "interval",
        tabLabel: "Interval Tree",
        title: "IntervalTree",
        subpath: "stellar-ds/interval-tree",
        summary:
            "AVL-backed interval index with subtree max-end pruning for stabbing and range overlap queries.",
        snippet: `import { IntervalTree } from "stellar-ds/interval-tree";

const windows = IntervalTree.from([
    [9, 11, "Deploy Window"],
    [10, 13, "On-Call Shift"],
    [14, 16, "Load Test"],
]);

[...windows.atPoint(10.5)];      // [[9, 11, "Deploy Window"], [10, 13, "On-Call Shift"]]
[...windows.overlaps(12, 15)];   // [[10, 13, "On-Call Shift"], [14, 16, "Load Test"]]`,
    },
    {
        id: "probabilistic",
        tabLabel: "Probabilistic",
        title: "CountMinSketch & BloomFilter",
        subpath: "stellar-ds/count-min-sketch · stellar-ds/bloom-filter",
        summary:
            "Fixed-memory streaming frequency estimation (v2 CountMinSketch) paired with zero-false-negative membership checks.",
        snippet: `import { BloomFilter } from "stellar-ds/bloom-filter";
import { CountMinSketch } from "stellar-ds/count-min-sketch";

const traffic = new CountMinSketch(256, 4);
traffic.add("/api/search").add("/api/search");
traffic.estimate("/api/search"); // >= 2 (fixed memory, never underestimates)

const seen = BloomFilter.optimal(1_000, 0.01);
seen.add("/api/search").has("/api/search"); // true`,
    },
];

export const STELLAR_STRUCTURES: readonly StructureMeta[] = [
    {
        id: "stack",
        name: "Stack",
        subpath: "stellar-ds/stack",
        category: "linear",
        backing: "Native array",
        complexity: "O(1) push / pop / peek",
        useCase: "Undo history, expression parsing, iterative DFS",
        docsUrl: `${DOCS_BASE}/stack/`,
    },
    {
        id: "queue",
        name: "Queue",
        subpath: "stellar-ds/queue",
        category: "linear",
        backing: "Composed over Deque",
        complexity: "O(1) amortized enqueue / dequeue",
        useCase: "Task queues, BFS traversal, request pipelines",
        docsUrl: `${DOCS_BASE}/queue/`,
    },
    {
        id: "deque",
        name: "Deque",
        subpath: "stellar-ds/deque",
        category: "linear",
        backing: "Power-of-2 circular ring buffer",
        complexity: "O(1) amortized ends, O(1) at()",
        useCase: "Sliding window min/max, work-stealing queues",
        docsUrl: `${DOCS_BASE}/deque/`,
    },
    {
        id: "linked-list",
        name: "DoublyLinkedList",
        subpath: "stellar-ds/linked-list",
        category: "linear",
        backing: "Owner-tracked ListNode handles",
        complexity: "O(1) splice / remove / moveToFront",
        useCase: "O(1) reordering, frequency buckets, playlist cursors",
        docsUrl: `${DOCS_BASE}/linked-list/`,
    },
    {
        id: "ring-buffer",
        name: "RingBuffer",
        subpath: "stellar-ds/ring-buffer",
        category: "linear",
        backing: "Fixed-capacity circular array",
        complexity: "O(1) overwriting push, zero resizing",
        useCase: "Rolling telemetry, log tails, bounded frame history",
        docsUrl: `${DOCS_BASE}/ring-buffer/`,
    },
    {
        id: "lru-cache",
        name: "LRUCache",
        subpath: "stellar-ds/lru-cache",
        category: "caches",
        backing: "Map + intrusive doubly-linked list",
        complexity: "O(1) get / set / peek / evict",
        useCase: "Bounded API response caches, memoization",
        docsUrl: `${DOCS_BASE}/lru-cache/`,
        demoId: "caches",
    },
    {
        id: "lfu-cache",
        name: "LFUCache",
        subpath: "stellar-ds/lfu-cache",
        category: "caches",
        backing: "DoublyLinkedList of frequency buckets",
        complexity: "O(1) worst-case get / set / evict",
        useCase: "Hot-key tiers resistant to one-off scan pollution",
        docsUrl: `${DOCS_BASE}/lfu-cache/`,
        demoId: "caches",
    },
    {
        id: "heap",
        name: "BinaryHeap",
        subpath: "stellar-ds/heap",
        category: "ordered",
        backing: "Binary heap array + Floyd O(n) heapify",
        complexity: "O(log n) push / pop / replace",
        useCase: "Top-K queries, event simulation, priority queues",
        docsUrl: `${DOCS_BASE}/heap/`,
    },
    {
        id: "indexed-heap",
        name: "IndexedBinaryHeap",
        subpath: "stellar-ds/indexed-heap",
        category: "ordered",
        backing: "Heap array + Map index",
        complexity: "O(log n) set (reprioritize) / delete / pop",
        useCase: "Dijkstra, A* search, dynamic job schedulers",
        docsUrl: `${DOCS_BASE}/indexed-heap/`,
    },
    {
        id: "tree-map",
        name: "TreeMap",
        subpath: "stellar-ds/tree-map",
        category: "ordered",
        backing: "Red-Black self-balancing BST",
        complexity: "O(log n) get / floor / ceil, O(log n + k) range",
        useCase: "Order books, time-series lookups, sorted key ranges",
        docsUrl: `${DOCS_BASE}/tree-map/`,
    },
    {
        id: "tree-set",
        name: "TreeSet",
        subpath: "stellar-ds/tree-set",
        category: "ordered",
        backing: "Composed over TreeMap",
        complexity: "O(log n) add / floor / ceil / min / max",
        useCase: "Scheduled timestamps, sorted unique leaderboards",
        docsUrl: `${DOCS_BASE}/tree-set/`,
    },
    {
        id: "sorted-array",
        name: "SortedArray",
        subpath: "stellar-ds/sorted-array",
        category: "ordered",
        backing: "Contiguous sorted array + binary search",
        complexity: "O(log n) search / rank, O(n) insert",
        useCase: "Read-heavy sorted indices, compact rank queries",
        docsUrl: `${DOCS_BASE}/sorted-array/`,
    },
    {
        id: "skip-list",
        name: "SkipList",
        subpath: "stellar-ds/skip-list",
        category: "ordered",
        backing: "Probabilistic multi-level linked list",
        complexity: "Expected O(log n) get / set / range",
        useCase: "Ordered maps with simple range scans and cursors",
        docsUrl: `${DOCS_BASE}/skip-list/`,
    },
    {
        id: "bi-map",
        name: "BiMap",
        subpath: "stellar-ds/bi-map",
        category: "associative",
        backing: "Paired forward & reverse Maps",
        complexity: "O(1) key <-> value bidirectional lookup",
        useCase: "1:1 ID-to-slug tables, codec tables, alias registries",
        docsUrl: `${DOCS_BASE}/bi-map/`,
    },
    {
        id: "multi-map",
        name: "MultiMap",
        subpath: "stellar-ds/multi-map",
        category: "associative",
        backing: "Map of per-key value collections",
        complexity: "O(1) amortized add / get / delete",
        useCase: "Inverted indices, HTTP headers, tag-to-items maps",
        docsUrl: `${DOCS_BASE}/multi-map/`,
    },
    {
        id: "multi-set",
        name: "MultiSet",
        subpath: "stellar-ds/multi-set",
        category: "associative",
        backing: "Map of item multiplicities",
        complexity: "O(1) add / remove / count",
        useCase: "Frequency bags, inventory counts, multisets",
        docsUrl: `${DOCS_BASE}/multi-set/`,
    },
    {
        id: "ordered-multi-map",
        name: "OrderedMultiMap",
        subpath: "stellar-ds/ordered-multi-map",
        category: "associative",
        backing: "TreeMap of per-key value collections",
        complexity: "O(log n) insert / lookup, O(log n + k) range",
        useCase: "Ordered event buckets, price-level queues",
        docsUrl: `${DOCS_BASE}/ordered-multi-map/`,
    },
    {
        id: "trie",
        name: "TrieMap",
        subpath: "stellar-ds/trie",
        category: "prefix-prob",
        backing: "Prefix tree with branch pruning",
        complexity: "O(m) get / set / longestPrefixOf",
        useCase: "Autocomplete, command palettes, dictionary lookups",
        docsUrl: `${DOCS_BASE}/trie/`,
    },
    {
        id: "radix-tree",
        name: "RadixTree",
        subpath: "stellar-ds/radix-tree",
        category: "prefix-prob",
        backing: "Path-compressed UTF-16 prefix tree",
        complexity: "O(m) lookup / longestPrefixOf, O(m + k) prefix",
        useCase: "HTTP route matching, compact URL/path indices",
        docsUrl: `${DOCS_BASE}/radix-tree/`,
        demoId: "prefix",
    },
    {
        id: "bit-set",
        name: "BitSet",
        subpath: "stellar-ds/bit-set",
        category: "prefix-prob",
        backing: "Dynamically growing Uint32Array",
        complexity: "O(1) has / set / toggle, word-level set ops",
        useCase: "Feature flags, compact integer sets, sieve masks",
        docsUrl: `${DOCS_BASE}/bit-set/`,
    },
    {
        id: "bloom-filter",
        name: "BloomFilter",
        subpath: "stellar-ds/bloom-filter",
        category: "prefix-prob",
        backing: "BitSet + coprime double hashing",
        complexity: "O(k) add / has, zero false negatives",
        useCase: "Cache-penetration guards, crawler URL dedup",
        docsUrl: `${DOCS_BASE}/bloom-filter/`,
        demoId: "probabilistic",
    },
    {
        id: "count-min-sketch",
        name: "CountMinSketch",
        subpath: "stellar-ds/count-min-sketch",
        category: "prefix-prob",
        backing: "Fixed width x depth counter matrix",
        complexity: "O(d) add / estimate, O(w * d) space",
        useCase: "Streaming heavy hitters, rate-limit approximations",
        docsUrl: `${DOCS_BASE}/count-min-sketch/`,
        demoId: "probabilistic",
    },
    {
        id: "graph",
        name: "Graph",
        subpath: "stellar-ds/graph",
        category: "graph-range",
        backing: "Adjacency maps + standalone algorithms",
        complexity: "BFS/DFS/Topo/SCC/Cycle, Dijkstra, A*, Kruskal MST",
        useCase: "Build DAGs, latency routing, network spanning trees",
        docsUrl: `${DOCS_BASE}/graph/`,
        demoId: "graph",
    },
    {
        id: "disjoint-set",
        name: "DisjointSet",
        subpath: "stellar-ds/disjoint-set",
        category: "graph-range",
        backing: "Union-Find with path compression + size union",
        complexity: "O(α(n)) union / find / connected",
        useCase: "Network connectivity, Kruskal MST, cluster grouping",
        docsUrl: `${DOCS_BASE}/disjoint-set/`,
    },
    {
        id: "interval-tree",
        name: "IntervalTree",
        subpath: "stellar-ds/interval-tree",
        category: "graph-range",
        backing: "AVL tree augmented with subtree max end",
        complexity: "O(log n) insert / delete, pruned overlap queries",
        useCase: "Schedule conflicts, time-window stabbing, genomic ranges",
        docsUrl: `${DOCS_BASE}/interval-tree/`,
        demoId: "interval",
    },
    {
        id: "fenwick-tree",
        name: "FenwickTree",
        subpath: "stellar-ds/fenwick-tree",
        category: "graph-range",
        backing: "Compensated-sum Binary Indexed Tree",
        complexity: "O(log n) add / set / prefixSum / rangeSum",
        useCase: "Live hourly rollups, cumulative order-book volume",
        docsUrl: `${DOCS_BASE}/fenwick-tree/`,
    },
    {
        id: "segment-tree",
        name: "SegmentTree",
        subpath: "stellar-ds/segment-tree",
        category: "graph-range",
        backing: "Iterative bottom-up segment tree",
        complexity: "O(log n) set / query over any monoid",
        useCase: "P99 latency peaks, financial range min/max/sum",
        docsUrl: `${DOCS_BASE}/segment-tree/`,
    },
];

export function getStructureById(id: StructureId): StructureMeta {
    const match = STELLAR_STRUCTURES.find((item) => item.id === id);
    if (!match) {
        throw new Error(`Unknown stellar-ds structure: ${id}`);
    }
    return match;
}

export function getStellarDsDemoById(id: StellarDsDemoId): StellarDsDemoMeta {
    const match = STELLAR_DS_DEMOS.find((item) => item.id === id);
    if (!match) {
        throw new Error(`Unknown stellar-ds demo: ${id}`);
    }
    return match;
}
