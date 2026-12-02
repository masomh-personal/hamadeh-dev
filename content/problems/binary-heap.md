---
title: "Binary Heap (Min / Max)"
slug: "binary-heap"
source: "dsa"
difficulty: "medium"
timeComplexity: "O(log n)"
spaceComplexity: "O(n)"
excerpt: "A generic, comparator-driven binary heap in TypeScript supporting Min and Max priority queues with O(log n) updates and O(n) Floyd heapify."
publishedAt: "2026-12-02"
tags: ["dsa", "heap", "trees"]
---

# Problem

Implement a generic `BinaryHeap<T>` class in TypeScript that supports both Min-Heap and Max-Heap priority queues through a comparator function.

The class should support:

- `BinaryHeap.min(initialItems?)` and `BinaryHeap.min(compare, initialItems?)` for smallest-first ordering
- `BinaryHeap.max(initialItems?)` and `BinaryHeap.max(compare, initialItems?)` for largest-first ordering
- `BinaryHeap.from(items, compare)` to build a heap in O(n) time from any iterable
- `peek(): T | undefined` to inspect the root in O(1)
- `push(value: T): this` to insert an item in O(log n) with method chaining
- `pop(): T | undefined` to remove and return the root in O(log n)
- `replace(value: T): T | undefined` to swap the root and insert a new value in one sift-down pass
- `size`, `isEmpty`, `clear()`, `toArray()`, `toSortedArray()`, and `drain()`

## Why Binary Heaps Matter

A sorted array gives you fast access to the smallest or largest item, but inserting a new element costs O(n) because you have to shift everything else over. An unsorted array gives you O(1) inserts, but finding the minimum costs O(n) every time.

A binary heap sits right in the sweet spot. It does not bother keeping the entire collection sorted. It only enforces one cheap rule: every parent has higher priority than its children. That single invariant is enough to guarantee the highest-priority item is always at index `0` in O(1), while inserts and removals stay at O(log n).

Even better, because a binary heap is a complete binary tree, it lives inside a flat array with zero pointer objects. That makes it compact in memory and friendly to CPU caches.

## Real-World Use Cases

- **Job and task schedulers**: Pick the next job with the highest priority or earliest deadline without re-sorting the whole queue on every enqueue.
- **Top-K queries and streaming leaderboards**: Keep a min-heap of size `k` while scanning millions of events. When a new score beats `peek()`, call `replace(score)` in O(log k) instead of sorting the entire stream.
- **Shortest-path and routing algorithms**: Dijkstra's algorithm and A* rely on a min-heap to expand the cheapest frontier node next.
- **Timers and retry queues**: Network clients and event loops store upcoming timeouts keyed by `runAt` timestamp so the next due timer is always at the root.

## Constraints

- Internal storage must be private so callers cannot break the heap invariant
- Comparator follows standard JavaScript convention: negative if `a` has higher priority than `b`, zero if equal, positive otherwise
- Empty heaps must return `undefined` from `peek()` and `pop()` instead of throwing
- Input iterables passed to constructors or factories must not be mutated
- `BinaryHeap.from()` must build the heap in O(n) using bottom-up heapify, not O(n log n) repeated pushes

## Examples

```typescript
// Numeric min-heap
const numbers = BinaryHeap.min([9, 2, 7, 1, 5]);
numbers.peek(); // 1
numbers.pop(); // 1
numbers.push(0).peek(); // 0

// Priority queue for objects (max-heap by urgency)
interface Job {
    id: string;
    urgency: number;
}

const jobs = BinaryHeap.max<Job>(
    (a, b) => a.urgency - b.urgency,
    [
        { id: "digest-email", urgency: 1 },
        { id: "payment-retry", urgency: 10 },
        { id: "webhook-sync", urgency: 5 },
    ]
);

jobs.pop(); // { id: "payment-retry", urgency: 10 }
```

## Approach

1. Store elements in a flat array (`#items`) using zero-based tree index math:
    - Parent of `i`: `(i - 1) >> 1`
    - Left child of `i`: `(i << 1) + 1`
    - Right child of `i`: `(i << 1) + 2`
2. On `push(value)`, append to the end of `#items` and sift up until the parent has higher or equal priority.
3. On `pop()`, save index `0`, move the last element into index `0`, and sift down by swapping with the highest-priority child until the heap property holds again.
4. On `replace(value)`, overwrite index `0` directly and run a single `#siftDown(0)` instead of paying for a separate `pop()` and `push()`.
5. When building from an existing iterable, copy items into `#items` and run Floyd's bottom-up heapify starting from the last non-leaf node `((n >> 1) - 1)` down to `0`.

## Design Notes

**One generic class instead of separate `MinHeap` and `MaxHeap` classes**

Duplicating sift-up and sift-down across two classes creates two places for subtle index bugs to hide. Parameterizing a single `BinaryHeap<T>` with a `Comparator<T>` keeps the core logic in one place, and `BinaryHeap.max(compare)` simply flips the comparator arguments `(a, b) => compare(b, a)`.

**True ES private fields (`#items`, `#compare`)**

TypeScript's `private` keyword disappears at runtime. Using `#items` and `#compare` enforces encapsulation at both compile time and runtime so external code cannot mutate the backing array and break heap order.

**Why Floyd's bottom-up heapify is O(n)**

Pushing `n` elements one by one takes O(n log n) because most elements land at the bottom and can travel all the way up. Bottom-up heapify works in the opposite direction: half of the nodes are leaves (0 work), a quarter move at most 1 level, an eighth move at most 2 levels, and that geometric series converges to O(n).

## Implementation

```typescript
export type Comparator<T> = (a: T, b: T) => number;

const ascendingNumbers: Comparator<number> = (a, b) => a - b;
const descendingNumbers: Comparator<number> = (a, b) => b - a;

export class BinaryHeap<T> {
    readonly #items: T[] = [];
    readonly #compare: Comparator<T>;

    constructor(compare: Comparator<T>, initialItems?: Iterable<T>) {
        this.#compare = compare;

        if (initialItems !== undefined) {
            for (const item of initialItems) {
                this.#items.push(item);
            }
            this.#heapify();
        }
    }

    /**
     * Creates a min-heap where the smallest element sits at the root.
     * Defaults to numeric ascending order when no comparator is provided.
     */
    static min(initialItems?: Iterable<number>): BinaryHeap<number>;
    static min<T>(
        compare: Comparator<T>,
        initialItems?: Iterable<T>
    ): BinaryHeap<T>;
    static min<T>(
        compareOrItems?: Comparator<T> | Iterable<number>,
        initialItems?: Iterable<T>
    ): BinaryHeap<T> | BinaryHeap<number> {
        if (typeof compareOrItems === "function") {
            return new BinaryHeap<T>(compareOrItems, initialItems);
        }
        return new BinaryHeap<number>(ascendingNumbers, compareOrItems);
    }

    /**
     * Creates a max-heap where the largest element sits at the root.
     * Defaults to numeric descending order when no comparator is provided.
     */
    static max(initialItems?: Iterable<number>): BinaryHeap<number>;
    static max<T>(
        compare: Comparator<T>,
        initialItems?: Iterable<T>
    ): BinaryHeap<T>;
    static max<T>(
        compareOrItems?: Comparator<T> | Iterable<number>,
        initialItems?: Iterable<T>
    ): BinaryHeap<T> | BinaryHeap<number> {
        if (typeof compareOrItems === "function") {
            return new BinaryHeap<T>(
                (a, b) => compareOrItems(b, a),
                initialItems
            );
        }
        return new BinaryHeap<number>(descendingNumbers, compareOrItems);
    }

    /**
     * Builds a heap from an iterable in O(n) time using Floyd's bottom-up heapify.
     */
    static from<T>(items: Iterable<T>, compare: Comparator<T>): BinaryHeap<T> {
        return new BinaryHeap<T>(compare, items);
    }

    get size(): number {
        return this.#items.length;
    }

    get isEmpty(): boolean {
        return this.#items.length === 0;
    }

    /**
     * Returns the root element without removing it. O(1).
     */
    peek(): T | undefined {
        return this.#items[0];
    }

    /**
     * Inserts a value and restores the heap invariant. O(log n).
     */
    push(value: T): this {
        this.#items.push(value);
        this.#siftUp(this.#items.length - 1);
        return this;
    }

    /**
     * Removes and returns the root element. O(log n).
     */
    pop(): T | undefined {
        const count = this.#items.length;
        if (count === 0) {
            return undefined;
        }

        const top = this.#items[0];
        const last = this.#items.pop();

        if (count > 1 && last !== undefined) {
            this.#items[0] = last;
            this.#siftDown(0);
        }

        return top;
    }

    /**
     * Atomically removes the root and inserts a new value in a single sift-down.
     * Returns undefined if the heap was empty (the value is still inserted). O(log n).
     */
    replace(value: T): T | undefined {
        if (this.#items.length === 0) {
            this.#items.push(value);
            return undefined;
        }

        const top = this.#items[0];
        this.#items[0] = value;
        this.#siftDown(0);
        return top;
    }

    /**
     * Removes all elements from the heap. O(1).
     */
    clear(): this {
        this.#items.length = 0;
        return this;
    }

    /**
     * Returns a shallow copy of the backing array in heap order. O(n).
     */
    toArray(): T[] {
        return [...this.#items];
    }

    /**
     * Returns all elements sorted by heap priority without mutating the heap. O(n log n).
     */
    toSortedArray(): T[] {
        const clone = new BinaryHeap<T>(this.#compare, this.#items);
        const sorted: T[] = [];

        while (!clone.isEmpty) {
            const next = clone.pop();
            if (next !== undefined) {
                sorted.push(next);
            }
        }

        return sorted;
    }

    /**
     * Yields elements in priority order, consuming the heap as it goes.
     */
    *drain(): Generator<T, void, undefined> {
        while (this.#items.length > 0) {
            const next = this.pop();
            if (next !== undefined) {
                yield next;
            }
        }
    }

    #heapify(): void {
        // Leaves (indices >= floor(n / 2)) are already valid 1-node heaps.
        const lastParent = (this.#items.length >> 1) - 1;
        for (let i = lastParent; i >= 0; i--) {
            this.#siftDown(i);
        }
    }

    #siftUp(startIndex: number): void {
        let index = startIndex;
        while (index > 0) {
            const parentIndex = (index - 1) >> 1;
            const current = this.#items[index] as T;
            const parent = this.#items[parentIndex] as T;

            if (this.#compare(current, parent) >= 0) {
                break;
            }

            this.#items[index] = parent;
            this.#items[parentIndex] = current;
            index = parentIndex;
        }
    }

    #siftDown(startIndex: number): void {
        let index = startIndex;
        const length = this.#items.length;

        while (true) {
            const left = (index << 1) + 1;
            const right = left + 1;
            let best = index;

            if (
                left < length &&
                this.#compare(this.#items[left] as T, this.#items[best] as T) <
                    0
            ) {
                best = left;
            }

            if (
                right < length &&
                this.#compare(this.#items[right] as T, this.#items[best] as T) <
                    0
            ) {
                best = right;
            }

            if (best === index) {
                break;
            }

            const temp = this.#items[index] as T;
            this.#items[index] = this.#items[best] as T;
            this.#items[best] = temp;
            index = best;
        }
    }
}
```

## Complexity

- **Time**: `O(log n)` for `push`, `pop`, and `replace`; `O(1)` for `peek`, `size`, `isEmpty`, and `clear`; `O(n)` for `BinaryHeap.from` bottom-up heapify; `O(n log n)` for `toSortedArray`.
- **Space**: `O(n)` to hold `n` elements in the backing array, with `O(1)` auxiliary space during `push`, `pop`, and `replace`.

## Edge Cases Checklist

- `peek()` and `pop()` on an empty heap return `undefined` without throwing
- Single-element heap pops cleanly back to an empty state
- `replace()` on an empty heap inserts the element and returns `undefined`
- Duplicate and negative values preserve exact priority ordering
- `clear()` resets size and allows immediate reuse
- Passing an array into `BinaryHeap.min(arr)` or calling `toArray()` never mutates the caller's array

## Test Coverage

The test suite in `solutions/binary-heap/solution.test.ts` covers:

- Min-heap ascending drain and max-heap descending drain
- `peek()` non-destructive reads
- Custom object comparators for both min and max priority queues
- `BinaryHeap.from()` bottom-up heapify correctness
- `replace()` on populated and empty heaps
- `toSortedArray()` non-mutation guarantee
- Empty, single-element, duplicate, negative, and `clear()` edge cases
- Caller array non-mutation contract
- Deterministic 10,000-element stress test verifying exact priority order against `Array.prototype.sort`
