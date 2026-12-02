/**
 * Binary Heap (Min / Max)
 * Difficulty: Medium
 * Topics: Heap, Priority Queue, Data Structures
 */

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
