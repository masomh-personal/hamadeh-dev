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
    tldr: string;
    whenToUse: string;
    example: string;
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
            "Compare linked-list LRU eviction against frequency-bucket LFU when a burst of one-off keys hits a full cache.",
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
            "Run shortest-path, spanning-tree, dependency-order, and cycle checks on a weighted service graph.",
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
            "Match incoming request paths to the most specific registered route handler using a path-compressed prefix tree.",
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
            "Find every maintenance window active at a specific hour or overlapping a target time range.",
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
            "Estimate heavy-hitter route frequencies and test membership in fixed memory without storing every key.",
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
        tldr: "LIFO collection with fail-fast iteration and explicit stack semantics instead of raw array methods.",
        whenToUse:
            "Undo/redo history, expression parsers, and iterative depth-first traversals.",
        example: `import { Stack } from "stellar-ds/stack";
const s = Stack.from(["parse", "ast", "emit"]);
s.pop(); // "emit"`,
        docsUrl: `${DOCS_BASE}/stack/`,
    },
    {
        id: "queue",
        name: "Queue",
        subpath: "stellar-ds/queue",
        category: "linear",
        backing: "Composed over Deque",
        complexity: "O(1) amortized enqueue / dequeue",
        tldr: "FIFO queue backed by a circular ring buffer so dequeue is O(1) instead of Array.shift()'s O(n).",
        whenToUse:
            "Job queues, breadth-first search, and producer/consumer request pipelines.",
        example: `import { Queue } from "stellar-ds/queue";
const q = Queue.from(["job-1", "job-2"]);
q.enqueue("job-3").dequeue(); // "job-1"`,
        docsUrl: `${DOCS_BASE}/queue/`,
    },
    {
        id: "deque",
        name: "Deque",
        subpath: "stellar-ds/deque",
        category: "linear",
        backing: "Power-of-2 circular ring buffer",
        complexity: "O(1) amortized ends, O(1) at()",
        tldr: "Double-ended queue with bitwise wrap-around indexing, negative at() indexing, and hysteresis shrinking.",
        whenToUse:
            "Sliding-window min/max algorithms, work-stealing queues, and bounded history buffers.",
        example: `import { Deque } from "stellar-ds/deque";
const d = Deque.from(["b", "c"]);
d.pushFront("a").pushBack("d").at(-1); // "d"`,
        docsUrl: `${DOCS_BASE}/deque/`,
    },
    {
        id: "linked-list",
        name: "DoublyLinkedList",
        subpath: "stellar-ds/linked-list",
        category: "linear",
        backing: "Owner-tracked ListNode handles",
        complexity: "O(1) splice / remove / moveToFront",
        tldr: "Doubly-linked list that returns owner-checked node handles so you can unlink or reorder in O(1).",
        whenToUse:
            "Custom eviction policies, frequency buckets, and playlists or cursors with frequent mid-list edits.",
        example: `import { DoublyLinkedList } from "stellar-ds/linked-list";
const list = new DoublyLinkedList<string>();
const a = list.pushBack("alpha");
const b = list.pushBack("beta");
list.moveToFront(b); // ["beta", "alpha"]`,
        docsUrl: `${DOCS_BASE}/linked-list/`,
    },
    {
        id: "ring-buffer",
        name: "RingBuffer",
        subpath: "stellar-ds/ring-buffer",
        category: "linear",
        backing: "Fixed-capacity circular array",
        complexity: "O(1) overwriting push, zero resizing",
        tldr: "Fixed-size buffer that automatically overwrites the oldest entry on overflow with zero post-init allocations.",
        whenToUse:
            "Rolling metrics, live log tails, and fixed-window frame or audio telemetry.",
        example: `import { RingBuffer } from "stellar-ds/ring-buffer";
const rb = new RingBuffer<number>(3);
rb.push(10).push(20).push(30).push(40).toArray(); // [20, 30, 40]`,
        docsUrl: `${DOCS_BASE}/ring-buffer/`,
    },
    {
        id: "lru-cache",
        name: "LRUCache",
        subpath: "stellar-ds/lru-cache",
        category: "caches",
        backing: "Map + intrusive doubly-linked list",
        complexity: "O(1) get / set / peek / evict",
        tldr: "Bounded cache that evicts the least-recently-used key when full, using a linked list with one node per entry.",
        whenToUse:
            "API response memoization, parsed template caches, and recency-biased working sets.",
        example: `import { LRUCache } from "stellar-ds/lru-cache";
const cache = new LRUCache<string, string>(2);
cache.set("a", "1").set("b", "2").get("a");
cache.set("c", "3"); // evicts "b"`,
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
        tldr: "Bounded cache that evicts the least-frequently-used key (breaking ties by LRU) in worst-case O(1).",
        whenToUse:
            "Hot-key caches where occasional one-off scans should not flush heavily used items.",
        example: `import { LFUCache } from "stellar-ds/lfu-cache";
const cache = new LFUCache<string, string>(2);
cache.set("hot", "v1").get("hot"); // freq = 2
cache.set("cold", "v2").set("scan", "v3"); // evicts "cold"`,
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
        tldr: "Min or max priority queue with linear-time construction, replace(), and lazy drain() iteration.",
        whenToUse:
            "Top-K selection, k-way merge, and discrete-event schedulers.",
        example: `import { BinaryHeap } from "stellar-ds/heap";
const min = BinaryHeap.min([42, 12, 27, 8]);
min.peek(); // 8`,
        docsUrl: `${DOCS_BASE}/heap/`,
    },
    {
        id: "indexed-heap",
        name: "IndexedBinaryHeap",
        subpath: "stellar-ds/indexed-heap",
        category: "ordered",
        backing: "Heap array + Map index",
        complexity: "O(log n) set / delete / pop",
        tldr: "Keyed priority queue that lets you change an item's priority or delete it by key in O(log n).",
        whenToUse:
            "Dijkstra, A* search, and task schedulers where queued priorities change dynamically.",
        example: `import { IndexedBinaryHeap } from "stellar-ds/indexed-heap";
const pq = IndexedBinaryHeap.min<string, number>();
pq.set("render", 10).set("sync", 25).set("sync", 1);
pq.peek(); // ["sync", 1]`,
        docsUrl: `${DOCS_BASE}/indexed-heap/`,
    },
    {
        id: "tree-map",
        name: "TreeMap",
        subpath: "stellar-ds/tree-map",
        category: "ordered",
        backing: "Red-Black self-balancing BST",
        complexity: "O(log n) get / floor / ceil, O(log n + k) range",
        tldr: "Sorted key-value map with guaranteed O(log n) height, nearest-key lookups, and ordered range scans.",
        whenToUse:
            "Order books, time-series nearest-neighbor lookups, and sorted key ranges.",
        example: `import { TreeMap } from "stellar-ds/tree-map";
const book = TreeMap.from([[100, "a"], [105, "b"], [112, "c"]]);
book.floor(107); // [105, "b"]`,
        docsUrl: `${DOCS_BASE}/tree-map/`,
    },
    {
        id: "tree-set",
        name: "TreeSet",
        subpath: "stellar-ds/tree-set",
        category: "ordered",
        backing: "Composed over TreeMap",
        complexity: "O(log n) add / floor / ceil / min / max",
        tldr: "Sorted unique set supporting min, max, floor, ceil, and range queries.",
        whenToUse:
            "Scheduled timestamp queues, sorted leaderboards, and sweep-line active sets.",
        example: `import { TreeSet } from "stellar-ds/tree-set";
const ts = TreeSet.from([1000, 2500, 4000]);
ts.ceil(2000); // 2500`,
        docsUrl: `${DOCS_BASE}/tree-set/`,
    },
    {
        id: "sorted-array",
        name: "SortedArray",
        subpath: "stellar-ds/sorted-array",
        category: "ordered",
        backing: "Contiguous sorted array + binary search",
        complexity: "O(log n) search / rank, O(n) insert",
        tldr: "Cache-friendly sorted array with binary search, rank queries, and low memory overhead.",
        whenToUse:
            "Read-heavy sorted indices, percentile/rank lookups, and small-to-medium datasets.",
        example: `import { SortedArray } from "stellar-ds/sorted-array";
const arr = SortedArray.from([30, 10, 20]);
arr.indexOf(20); // 1`,
        docsUrl: `${DOCS_BASE}/sorted-array/`,
    },
    {
        id: "skip-list",
        name: "SkipList",
        subpath: "stellar-ds/skip-list",
        category: "ordered",
        backing: "Probabilistic multi-level linked list",
        complexity: "Expected O(log n) get / set / range",
        tldr: "Ordered key-value map using randomized express lanes instead of tree rotations.",
        whenToUse:
            "Ordered maps and sequential range scans where simple pointer-level traversal shines.",
        example: `import { SkipList } from "stellar-ds/skip-list";
const sl = SkipList.from([[10, "a"], [20, "b"], [30, "c"]]);
[...sl.range(10, 25)]; // [[10, "a"], [20, "b"]]`,
        docsUrl: `${DOCS_BASE}/skip-list/`,
    },
    {
        id: "bi-map",
        name: "BiMap",
        subpath: "stellar-ds/bi-map",
        category: "associative",
        backing: "Paired forward & reverse Maps",
        complexity: "O(1) key <-> value bidirectional lookup",
        tldr: "Strict 1:1 map that keeps keys and values unique so you can look up in either direction in O(1).",
        whenToUse:
            "ID-to-slug registries, protocol enum codecs, and alias tables.",
        example: `import { BiMap } from "stellar-ds/bi-map";
const codes = BiMap.from([[200, "OK"], [404, "Not Found"]]);
codes.getKey("OK"); // 200`,
        docsUrl: `${DOCS_BASE}/bi-map/`,
    },
    {
        id: "multi-map",
        name: "MultiMap",
        subpath: "stellar-ds/multi-map",
        category: "associative",
        backing: "Map of per-key value collections",
        complexity: "O(1) amortized add / get / delete",
        tldr: "Associates each key with multiple values while cleaning up empty buckets automatically.",
        whenToUse:
            "Inverted indices, HTTP multi-value headers, and tag-to-items groupings.",
        example: `import { MultiMap } from "stellar-ds/multi-map";
const tags = new MultiMap<string, string>();
tags.add("ts", "stellar-ds").add("ts", "stellar-time");`,
        docsUrl: `${DOCS_BASE}/multi-map/`,
    },
    {
        id: "multi-set",
        name: "MultiSet",
        subpath: "stellar-ds/multi-set",
        category: "associative",
        backing: "Map of item multiplicities",
        complexity: "O(1) add / remove / count",
        tldr: "Bag collection that tracks exact occurrence counts per distinct item.",
        whenToUse:
            "Frequency counting, inventory quantities, and anagram or token-bag comparisons.",
        example: `import { MultiSet } from "stellar-ds/multi-set";
const bag = MultiSet.from(["a", "b", "a"]);
bag.count("a"); // 2`,
        docsUrl: `${DOCS_BASE}/multi-set/`,
    },
    {
        id: "ordered-multi-map",
        name: "OrderedMultiMap",
        subpath: "stellar-ds/ordered-multi-map",
        category: "associative",
        backing: "TreeMap of per-key value collections",
        complexity: "O(log n) insert / lookup, O(log n + k) range",
        tldr: "Sorted multi-map combining ordered key range scans with multiple values per key.",
        whenToUse:
            "Price-level order queues and timestamped event buckets where collisions happen.",
        example: `import { OrderedMultiMap } from "stellar-ds/ordered-multi-map";
const events = new OrderedMultiMap<number, string>();
events.add(100, "start").add(100, "log");`,
        docsUrl: `${DOCS_BASE}/ordered-multi-map/`,
    },
    {
        id: "trie",
        name: "TrieMap",
        subpath: "stellar-ds/trie",
        category: "prefix-prob",
        backing: "Prefix tree with branch pruning",
        complexity: "O(m) get / set / longestPrefixOf",
        tldr: "Character-level prefix tree with automatic branch pruning and prefix iteration.",
        whenToUse:
            "Autocomplete inputs, command palettes, and dictionary prefix lookups.",
        example: `import { TrieMap } from "stellar-ds/trie";
const dict = TrieMap.from([["cat", 1], ["car", 2]]);
[...dict.prefixKeys("ca")]; // ["cat", "car"]`,
        docsUrl: `${DOCS_BASE}/trie/`,
    },
    {
        id: "radix-tree",
        name: "RadixTree",
        subpath: "stellar-ds/radix-tree",
        category: "prefix-prob",
        backing: "Path-compressed UTF-16 prefix tree",
        complexity: "O(m) lookup / longestPrefixOf, O(m + k) prefix",
        tldr: "Compressed trie that collapses single-child chains into whole substring edges for smaller memory.",
        whenToUse:
            "HTTP route matching, URL dispatch tables, and compact string prefix indices.",
        example: `import { RadixTree } from "stellar-ds/radix-tree";
const routes = RadixTree.from([["/api/v2", "v2"]]);
routes.longestPrefixOf("/api/v2/users"); // ["/api/v2", "v2"]`,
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
        tldr: "Dense integer bit vector with 32-bit word-level union, intersection, and difference.",
        whenToUse:
            "Feature-flag masks, compact integer sets, and fast set intersections.",
        example: `import { BitSet } from "stellar-ds/bit-set";
const a = BitSet.from([1, 3, 5]);
const b = BitSet.from([3, 4, 5]);
a.intersection(b).toArray(); // [3, 5]`,
        docsUrl: `${DOCS_BASE}/bit-set/`,
    },
    {
        id: "bloom-filter",
        name: "BloomFilter",
        subpath: "stellar-ds/bloom-filter",
        category: "prefix-prob",
        backing: "BitSet + coprime double hashing",
        complexity: "O(k) add / has, zero false negatives",
        tldr: "Space-efficient membership filter that never produces false negatives (may have tunable false positives).",
        whenToUse:
            "Cache-penetration guards before hitting a database, and crawler URL deduplication.",
        example: `import { BloomFilter } from "stellar-ds/bloom-filter";
const seen = BloomFilter.optimal(10_000, 0.01);
seen.add("order:42").has("order:42"); // true`,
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
        tldr: "Fixed-memory streaming frequency estimator that never underestimates true counts.",
        whenToUse:
            "Heavy-hitter detection, rate-limit approximations, and high-cardinality telemetry.",
        example: `import { CountMinSketch } from "stellar-ds/count-min-sketch";
const cms = new CountMinSketch(256, 4);
cms.add("/search").add("/search").estimate("/search"); // >= 2`,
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
        tldr: "Directed or undirected weighted graph paired with tree-shakeable traversal and pathfinding functions.",
        whenToUse:
            "Build/dependency DAGs, service latency routing, and network spanning trees.",
        example: `import { dijkstra, Graph } from "stellar-ds/graph";
const g = Graph.directed<string, number>().addEdge("api", "db", 8);
dijkstra(g, "api").get("db")?.distance; // 8`,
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
        tldr: "Tracks connected components and merges sets in near-constant amortized time.",
        whenToUse:
            "Network connectivity checks, clustering, and Kruskal's MST.",
        example: `import { DisjointSet } from "stellar-ds/disjoint-set";
const ds = DisjointSet.from(["us", "eu", "ap"]);
ds.union("us", "eu").connected("us", "eu"); // true`,
        docsUrl: `${DOCS_BASE}/disjoint-set/`,
    },
    {
        id: "interval-tree",
        name: "IntervalTree",
        subpath: "stellar-ds/interval-tree",
        category: "graph-range",
        backing: "AVL tree augmented with subtree max end",
        complexity: "O(log n) insert / delete, pruned overlap queries",
        tldr: "Balanced interval index that skips non-overlapping subtrees during point and range queries.",
        whenToUse:
            "Calendar conflict detection, maintenance-window stabbing, and range indexing.",
        example: `import { IntervalTree } from "stellar-ds/interval-tree";
const t = IntervalTree.from([[9, 11, "Deploy"], [10, 13, "On-Call"]]);
[...t.atPoint(10.5)].length; // 2`,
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
        tldr: "Compact prefix-sum tree with compensated floating-point sums and overflow rejection.",
        whenToUse:
            "Live cumulative rollups, dynamic frequency tables, and order-book volume totals.",
        example: `import { FenwickTree } from "stellar-ds/fenwick-tree";
const ft = FenwickTree.from([120, 95, 210, 180]);
ft.add(2, 40).rangeSum(1, 3); // 525`,
        docsUrl: `${DOCS_BASE}/fenwick-tree/`,
    },
    {
        id: "segment-tree",
        name: "SegmentTree",
        subpath: "stellar-ds/segment-tree",
        category: "graph-range",
        backing: "Iterative bottom-up segment tree",
        complexity: "O(log n) set / query over any monoid",
        tldr: "Generic range-query tree with built-in sum, min, and max factories over any associative monoid.",
        whenToUse:
            "Sliding latency peaks (P99 max), financial range min/max, and custom range aggregates.",
        example: `import { SegmentTree } from "stellar-ds/segment-tree";
const peaks = SegmentTree.max([12, 45, 19, 88, 31]);
peaks.query(0, 3); // 88`,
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
