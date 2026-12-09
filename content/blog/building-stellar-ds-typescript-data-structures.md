---
title: "Building stellar-ds: Zero-Dependency Data Structures in Modern TypeScript"
slug: "building-stellar-ds-typescript-data-structures"
excerpt: "How I designed and shipped stellar-ds with 18 TypeScript data structures, 20 tree-shakeable ESM subpath exports, consistent contracts, and zero runtime dependencies."
tags: ["typescript", "dsa", "engineering"]
publishedAt: "2026-12-06"
---

JavaScript gives you `Array`, `Map`, and `Set`, and honestly, those three cover most of your day job.

I still stand by what I wrote in [Choosing Data Structures Without Overengineering](/blog/choosing-data-structures-with-yagni). You don't need a Red-Black tree to store five navigation items. Reaching for a clever structure when a plain array works is how codebases turn into museums.

Then you hit the day when an array _doesn't_ fit. You need a bounded `LRUCache` that won't leak memory, a `TrieMap` for instant prefix lookups, a `PriorityQueue` where jobs can change priority mid-flight, or a `Graph` that can run Dijkstra without pulling in a massive analytics suite. At that point, you either rewrite the same half-tested helper from scratch or install a package from 2016 with CommonJS wrappers and surprise transitive dependencies.

That's why I built [`stellar-ds`](/projects/stellar-ds).

## What I Wanted Out of the Package

Before writing a single class, I wrote down the constraints I didn't want to bend on:

- **Zero runtime dependencies.** `"dependencies": {}`. Nothing to audit downstream, nothing to break on a transitive patch release.
- **Pure ESM and genuinely tree-shakeable.** Every structure gets its own subpath export (`stellar-ds/lru-cache`, `stellar-ds/trie`, `stellar-ds/graph`, and 17 more) with `"sideEffects": false`. If your app only needs a `TrieMap`, your bundler shouldn't ship a `SegmentTree`.
- **Consistent contracts across all 18 structures.** Switching from a `Deque` to a `RingBuffer` or from a `BinaryHeap` to an `IndexedBinaryHeap` shouldn't feel like switching authors.
- **Fail-fast boundaries.** Invalid capacities throw `TypeError` or `RangeError` at construction, and mutating a collection while iterating over it throws instead of silently skipping elements.

That last point is easy to skip in side projects, and it's the exact thing that saves hours when a real app hits an edge case.

## Making 18 Structures Feel Like One Library

One of the best parts of building a full catalog (`Stack`, `Queue`, `Deque`, `DoublyLinkedList`, `RingBuffer`, `BinaryHeap`, `IndexedBinaryHeap`, `LRUCache`, `LFUCache`, `TreeMap`, `TreeSet`, `TrieMap`, `BitSet`, `BloomFilter`, `Graph`, `DisjointSet`, `FenwickTree`, and `SegmentTree`) is noticing how much cleaner the API gets when you force every structure through the same design lens.

Every collection shares the same baseline shape: `size`, `isEmpty`, `clear()`, `toArray()`, `[Symbol.iterator]()`, and static factories like `.from()`. Mutable state lives cleanly inside classes with private fields (a pattern I unpacked in [When a Class Is the Simplest Design for Stateful Code](/blog/when-a-class-is-the-simplest-design-for-stateful-code)).

Composition paid off too. `Queue` wraps `Deque` so I don't maintain two ring buffers. `TreeSet` wraps `TreeMap`. `BloomFilter` composes `BitSet`. `LFUCache` composes `DoublyLinkedList` for its O(1) frequency buckets, and `dijkstra` in `stellar-ds/graph` uses `IndexedBinaryHeap` under the hood. Small, well-tested primitives snapping together beats clever monoliths every time.

```typescript
import { Graph, dijkstra } from "stellar-ds/graph";
import { TrieMap } from "stellar-ds/trie";

const routes = TrieMap.from([
    ["/", "home"],
    ["/api/v1/users", "users-v1"],
]);
routes.longestPrefixOf("/api/v1/users/42"); // ["/api/v1/users", "users-v1"]

const network = Graph.directed<string, number>()
    .addEdge("edge", "api", 12)
    .addEdge("api", "db", 8)
    .addEdge("edge", "db", 35);
dijkstra(network, "edge").get("db")?.distance; // 20
```

## Real Usage Over Toy Demos

A library only starts feeling real when you actually use it in production code, not just unit tests.

So on this site, I put `stellar-ds` to work in two places right away:

1. **Prefix autocomplete on `/blog` and `/practice`.** Both search inputs build a `TrieMap` from titles and tags so prefix suggestions resolve in O(m + k) as you type.
2. **Bounded client caching.** The search index loader uses `LRUCache` instead of an unbounded `Map` so client memory stays capped by design.
3. **An interactive playground for all 18 structures.** Over on the [`stellar-ds` project showcase](/projects/stellar-ds), every structure runs live in the browser directly from its ESM subpath export. You can watch `LRUCache` and `LFUCache` react side-by-side to scan pollution, trace Dijkstra on a weighted service graph, tune a `BloomFilter`, or tweak a `SegmentTree` range query in real time.

Running the published `stellar-ds@1.0.1` package inside a real TanStack Start + Vite 8 + TypeScript 7 app immediately validated package exports, `.d.ts` resolution, and tree-shaking in a way unit tests alone never fully capture.

## Testing and Shipping the Package Like a Consumer

The 258 unit tests verify algorithmic invariants, boundary errors, and fail-fast iterators, while `publint` and a Node ESM smoke script verify that the package works cleanly outside Bun too. Releases publish through npm OIDC Trusted Publishing with SLSA v1 provenance attestations, so consumers can verify the exact commit and workflow that built each tarball. Full API guides and complexity notes live at [stellar-ds.hamadeh.dev](https://stellar-ds.hamadeh.dev).

I also made a deliberate effort to document when _not_ to use `stellar-ds`. If you need CommonJS support, HTTP TTL caching, or a massive graph analytics ecosystem, mature packages like `lru-cache`, `mnemonist`, or `graphology` are still great picks. Honest tradeoffs build more trust than claiming your package replaces everything.

## Wrap Up

Building `stellar-ds` sharpened how I think about API boundaries, package hygiene, and performance tradeoffs in modern TypeScript:

- Start with strict, consistent contracts (`size`, `isEmpty`, iterables, clear error types) before writing structure #2.
- Ship pure ESM with per-module subpath exports and `"sideEffects": false` so consumers only pay for what they import.
- Compose higher-level structures (`Queue`, `TreeSet`, `BloomFilter`, `LFUCache`, `dijkstra`) from smaller primitives instead of duplicating logic.
- Test your library inside a real app from the packed tarball before calling it ready.

If you want to poke at all 18 structures live in the browser, head over to the [interactive `stellar-ds` showcase](/projects/stellar-ds) or browse the [full documentation](https://stellar-ds.hamadeh.dev).
