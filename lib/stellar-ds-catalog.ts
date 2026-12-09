export type StructureCategoryId =
    | "linear"
    | "caches"
    | "ordered"
    | "prefix-bit"
    | "graph-range";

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
    | "trie"
    | "bit-set"
    | "bloom-filter"
    | "graph"
    | "disjoint-set"
    | "fenwick-tree"
    | "segment-tree";

export interface StructureCategory {
    id: StructureCategoryId;
    label: string;
    shortLabel: string;
    subtitle: string;
}

export interface StructureMeta {
    id: StructureId;
    name: string;
    subpath: string;
    category: StructureCategoryId;
    backing: string;
    complexity: string;
    useCase: string;
    snippet: string;
}

export const STRUCTURE_CATEGORIES: readonly StructureCategory[] = [
    {
        id: "linear",
        label: "Linear & Buffering",
        shortLabel: "Linear (5)",
        subtitle: "Stack, Queue, Deque, DoublyLinkedList, RingBuffer",
    },
    {
        id: "caches",
        label: "Bounded Caches",
        shortLabel: "Caches (2)",
        subtitle: "LRUCache vs LFUCache live eviction lab",
    },
    {
        id: "ordered",
        label: "Heaps & Balanced Trees",
        shortLabel: "Ordered (4)",
        subtitle: "BinaryHeap, IndexedBinaryHeap, TreeMap, TreeSet",
    },
    {
        id: "prefix-bit",
        label: "Prefix, Bit & Probabilistic",
        shortLabel: "Prefix & Bits (3)",
        subtitle: "TrieMap, BitSet, BloomFilter",
    },
    {
        id: "graph-range",
        label: "Graphs, Union-Find & Ranges",
        shortLabel: "Graphs & Ranges (4)",
        subtitle: "Graph, DisjointSet, FenwickTree, SegmentTree",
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
        snippet: `import { Stack } from "stellar-ds/stack";\n\nconst stack = Stack.from(["parse", "ast", "emit"]);\nstack.pop(); // "emit"\nstack.peek(); // "ast"`,
    },
    {
        id: "queue",
        name: "Queue",
        subpath: "stellar-ds/queue",
        category: "linear",
        backing: "Composed over Deque",
        complexity: "O(1) amortized enqueue / dequeue",
        useCase: "Task queues, BFS traversal, request pipelines",
        snippet: `import { Queue } from "stellar-ds/queue";\n\nconst q = Queue.from(["job-1", "job-2"]);\nq.enqueue("job-3").dequeue(); // "job-1"`,
    },
    {
        id: "deque",
        name: "Deque",
        subpath: "stellar-ds/deque",
        category: "linear",
        backing: "Power-of-2 circular ring buffer",
        complexity: "O(1) amortized ends, O(1) at()",
        useCase: "Sliding window min/max, work-stealing queues",
        snippet: `import { Deque } from "stellar-ds/deque";\n\nconst d = Deque.from(["b", "c"]);\nd.pushFront("a").pushBack("d");\nd.at(-1); // "d"`,
    },
    {
        id: "linked-list",
        name: "DoublyLinkedList",
        subpath: "stellar-ds/linked-list",
        category: "linear",
        backing: "Owner-tracked ListNode handles",
        complexity: "O(1) splice / remove / moveToFront",
        useCase: "O(1) reordering, frequency buckets, playlist cursors",
        snippet: `import { DoublyLinkedList } from "stellar-ds/linked-list";\n\nconst list = new DoublyLinkedList<string>();\nconst a = list.pushBack("alpha");\nconst b = list.pushBack("beta");\nlist.moveToFront(b); // ["beta", "alpha"]`,
    },
    {
        id: "ring-buffer",
        name: "RingBuffer",
        subpath: "stellar-ds/ring-buffer",
        category: "linear",
        backing: "Fixed-capacity circular array",
        complexity: "O(1) overwriting push, zero resizing",
        useCase: "Rolling telemetry, log tails, bounded frame history",
        snippet: `import { RingBuffer } from "stellar-ds/ring-buffer";\n\nconst rb = new RingBuffer<number>(3);\nrb.push(10).push(20).push(30).push(40);\nrb.toArray(); // [20, 30, 40]`,
    },
    {
        id: "lru-cache",
        name: "LRUCache",
        subpath: "stellar-ds/lru-cache",
        category: "caches",
        backing: "Single native Map (zero node allocations)",
        complexity: "O(1) get / set / peek / evict",
        useCase: "Bounded API response caches, memoization",
        snippet: `import { LRUCache } from "stellar-ds/lru-cache";\n\nconst cache = new LRUCache<string, string>(3);\ncache.set("user:1", "Ada").set("user:2", "Linus");\ncache.get("user:1"); // promotes "user:1" to MRU`,
    },
    {
        id: "lfu-cache",
        name: "LFUCache",
        subpath: "stellar-ds/lfu-cache",
        category: "caches",
        backing: "DoublyLinkedList of frequency buckets",
        complexity: "O(1) worst-case get / set / evict",
        useCase: "Hot-key tiers resistant to one-off scan pollution",
        snippet: `import { LFUCache } from "stellar-ds/lfu-cache";\n\nconst cache = new LFUCache<string, string>(3);\ncache.set("hot", "v1").get("hot"); // freq = 2\ncache.frequency("hot"); // 2`,
    },
    {
        id: "heap",
        name: "BinaryHeap",
        subpath: "stellar-ds/heap",
        category: "ordered",
        backing: "Binary heap array + Floyd O(n) heapify",
        complexity: "O(log n) push / pop / replace",
        useCase: "Top-K queries, event simulation, priority queues",
        snippet: `import { BinaryHeap } from "stellar-ds/heap";\n\nconst heap = BinaryHeap.min([42, 12, 27, 8]);\nheap.peek(); // 8\n[...heap.drain()]; // [8, 12, 27, 42]`,
    },
    {
        id: "indexed-heap",
        name: "IndexedBinaryHeap",
        subpath: "stellar-ds/indexed-heap",
        category: "ordered",
        backing: "Heap array + Map index",
        complexity: "O(log n) set (reprioritize) / delete / pop",
        useCase: "Dijkstra, A* search, dynamic job schedulers",
        snippet: `import { IndexedBinaryHeap } from "stellar-ds/indexed-heap";\n\nconst pq = IndexedBinaryHeap.min<string, number>();\npq.set("render", 10).set("sync", 25);\npq.set("sync", 1); // reprioritize in O(log n)`,
    },
    {
        id: "tree-map",
        name: "TreeMap",
        subpath: "stellar-ds/tree-map",
        category: "ordered",
        backing: "Red-Black self-balancing BST",
        complexity: "O(log n) get / floor / ceil, O(log n + k) range",
        useCase: "Order books, time-series lookups, sorted intervals",
        snippet: `import { TreeMap } from "stellar-ds/tree-map";\n\nconst book = TreeMap.from([[100, "bid-a"], [105, "bid-b"], [112, "bid-c"]]);\nbook.floor(107); // [105, "bid-b"]\n[...book.range(100, 108)];`,
    },
    {
        id: "tree-set",
        name: "TreeSet",
        subpath: "stellar-ds/tree-set",
        category: "ordered",
        backing: "Composed over TreeMap",
        complexity: "O(log n) add / floor / ceil / min / max",
        useCase: "Scheduled timestamps, sorted unique leaderboards",
        snippet: `import { TreeSet } from "stellar-ds/tree-set";\n\nconst times = TreeSet.from([1000, 2500, 4000, 7500]);\ntimes.ceil(2000); // 2500\n[...times.range(1500, 5000)]; // [2500, 4000]`,
    },
    {
        id: "trie",
        name: "TrieMap",
        subpath: "stellar-ds/trie",
        category: "prefix-bit",
        backing: "Prefix tree with branch pruning",
        complexity: "O(m) get / set / longestPrefixOf",
        useCase: "Autocomplete, command palettes, HTTP route matching",
        snippet: `import { TrieMap } from "stellar-ds/trie";\n\nconst routes = TrieMap.from([["/", "home"], ["/api/v1/users", "users"]]);\nroutes.longestPrefixOf("/api/v1/users/42");`,
    },
    {
        id: "bit-set",
        name: "BitSet",
        subpath: "stellar-ds/bit-set",
        category: "prefix-bit",
        backing: "Dynamically growing Uint32Array",
        complexity: "O(1) has / set / toggle, word-level set ops",
        useCase: "Feature flags, compact integer sets, sieve masks",
        snippet: `import { BitSet } from "stellar-ds/bit-set";\n\nconst a = BitSet.from([1, 3, 5]);\nconst b = BitSet.from([3, 4, 5]);\na.intersection(b).toArray(); // [3, 5]`,
    },
    {
        id: "bloom-filter",
        name: "BloomFilter",
        subpath: "stellar-ds/bloom-filter",
        category: "prefix-bit",
        backing: "Composed over BitSet + double hashing",
        complexity: "O(k) add / has, zero false negatives",
        useCase: "Cache-penetration guards, crawler URL dedup",
        snippet: `import { BloomFilter } from "stellar-ds/bloom-filter";\n\nconst seen = BloomFilter.optimal(10_000, 0.01);\nseen.add("order:98765");\nseen.has("order:98765"); // true`,
    },
    {
        id: "graph",
        name: "Graph",
        subpath: "stellar-ds/graph",
        category: "graph-range",
        backing: "Adjacency maps + standalone algorithms",
        complexity: "O(V + E) BFS/DFS/Topo, O((V+E) log V) Dijkstra",
        useCase: "Build DAGs, service latency routing, dependency graphs",
        snippet: `import { Graph, dijkstra } from "stellar-ds/graph";\n\nconst net = Graph.directed<string, number>()\n  .addEdge("edge", "api", 12)\n  .addEdge("api", "db", 8);\ndijkstra(net, "edge").get("db")?.distance; // 20`,
    },
    {
        id: "disjoint-set",
        name: "DisjointSet",
        subpath: "stellar-ds/disjoint-set",
        category: "graph-range",
        backing: "Union-Find with path compression + size union",
        complexity: "O(α(n)) union / find / connected",
        useCase: "Network connectivity, Kruskal MST, cluster grouping",
        snippet: `import { DisjointSet } from "stellar-ds/disjoint-set";\n\nconst ds = DisjointSet.from(["us", "eu", "ap", "sa"]);\nds.union("us", "eu");\nds.connected("us", "eu"); // true`,
    },
    {
        id: "fenwick-tree",
        name: "FenwickTree",
        subpath: "stellar-ds/fenwick-tree",
        category: "graph-range",
        backing: "Float64Array Binary Indexed Tree",
        complexity: "O(log n) add / set / prefixSum / rangeSum",
        useCase: "Live hourly rollups, cumulative order-book volume",
        snippet: `import { FenwickTree } from "stellar-ds/fenwick-tree";\n\nconst reqs = FenwickTree.from([120, 95, 210, 180]);\nreqs.add(2, 40);\nreqs.rangeSum(1, 3); // 525`,
    },
    {
        id: "segment-tree",
        name: "SegmentTree",
        subpath: "stellar-ds/segment-tree",
        category: "graph-range",
        backing: "Iterative bottom-up segment tree",
        complexity: "O(log n) set / query over any monoid",
        useCase: "P99 latency peaks, financial range min/max/sum",
        snippet: `import { SegmentTree } from "stellar-ds/segment-tree";\n\nconst p99 = SegmentTree.max([12, 45, 19, 88, 31]);\np99.query(0, 3); // 88\np99.set(3, 20).query(0, 3); // 45`,
    },
];

export function getStructureById(id: StructureId): StructureMeta {
    const match = STELLAR_STRUCTURES.find((item) => item.id === id);
    if (!match) {
        throw new Error(`Unknown stellar-ds structure: ${id}`);
    }
    return match;
}

export function getStructuresByCategory(
    category: StructureCategoryId
): StructureMeta[] {
    return STELLAR_STRUCTURES.filter((item) => item.category === category);
}
