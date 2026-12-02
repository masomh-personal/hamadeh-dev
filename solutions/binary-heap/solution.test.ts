/**
 * Tests for BinaryHeap (Min / Max)
 */

import { describe, expect, test } from "bun:test";
import { BinaryHeap } from "./solution";

interface ScheduledJob {
    id: string;
    priority: number;
}

describe("BinaryHeap", () => {
    describe("Basics", () => {
        test("min-heap pops numbers in ascending order", () => {
            const heap = BinaryHeap.min();
            heap.push(5).push(1).push(4).push(2).push(3);

            const expected = [1, 2, 3, 4, 5];
            const result = [...heap.drain()];
            expect(result).toEqual(expected);
        });

        test("max-heap pops numbers in descending order", () => {
            const heap = BinaryHeap.max();
            heap.push(5).push(1).push(4).push(2).push(3);

            const expected = [5, 4, 3, 2, 1];
            const result = [...heap.drain()];
            expect(result).toEqual(expected);
        });

        test("peek returns root without removing it", () => {
            const heap = BinaryHeap.min([10, 3, 7]);

            const expected = 3;
            const result = heap.peek();
            expect(result).toBe(expected);
            expect(heap.size).toBe(3);
        });

        test("supports custom object comparators for priority queues", () => {
            const byPriority = (a: ScheduledJob, b: ScheduledJob): number =>
                a.priority - b.priority;
            const jobs: ScheduledJob[] = [
                { id: "email", priority: 3 },
                { id: "billing", priority: 1 },
                { id: "analytics", priority: 2 },
            ];

            const minQueue = BinaryHeap.min(byPriority, jobs);
            const expectedMin = ["billing", "analytics", "email"];
            const resultMin = [...minQueue.drain()].map((job) => job.id);
            expect(resultMin).toEqual(expectedMin);

            const maxQueue = BinaryHeap.max(byPriority, jobs);
            const expectedMax = ["email", "analytics", "billing"];
            const resultMax = [...maxQueue.drain()].map((job) => job.id);
            expect(resultMax).toEqual(expectedMax);
        });

        test("from builds a valid heap via bottom-up heapify", () => {
            const heap = BinaryHeap.from([9, 2, 7, 1, 5, 3], (a, b) => a - b);

            const expected = [1, 2, 3, 5, 7, 9];
            const result = heap.toSortedArray();
            expect(result).toEqual(expected);
            expect(heap.size).toBe(6);
        });

        test("replace swaps the root and restores heap order in one pass", () => {
            const heap = BinaryHeap.min([2, 5, 8]);

            const expectedRemoved = 2;
            const resultRemoved = heap.replace(6);
            expect(resultRemoved).toBe(expectedRemoved);

            const expectedOrder = [5, 6, 8];
            const resultOrder = heap.toSortedArray();
            expect(resultOrder).toEqual(expectedOrder);
        });

        test("toSortedArray does not mutate the heap", () => {
            const heap = BinaryHeap.max([4, 1, 9, 2]);

            const expected = [9, 4, 2, 1];
            const result = heap.toSortedArray();
            expect(result).toEqual(expected);
            expect(heap.size).toBe(4);
            expect(heap.peek()).toBe(9);
        });
    });

    describe("Edge Cases", () => {
        test("empty heap reports size 0, isEmpty true, and undefined for peek/pop", () => {
            const heap = BinaryHeap.min();

            expect(heap.size).toBe(0);
            expect(heap.isEmpty).toBe(true);

            const expected = undefined;
            const peekResult = heap.peek();
            const popResult = heap.pop();
            expect(peekResult).toBe(expected);
            expect(popResult).toBe(expected);
        });

        test("single element push and pop leaves heap empty", () => {
            const heap = BinaryHeap.min([42]);

            const expected = 42;
            const result = heap.pop();
            expect(result).toBe(expected);
            expect(heap.isEmpty).toBe(true);
            expect(heap.peek()).toBeUndefined();
        });

        test("replace on an empty heap inserts the value and returns undefined", () => {
            const heap = BinaryHeap.min();

            const expected = undefined;
            const result = heap.replace(99);
            expect(result).toBe(expected);
            expect(heap.size).toBe(1);
            expect(heap.peek()).toBe(99);
        });

        test("handles duplicate and negative values cleanly", () => {
            const heap = BinaryHeap.min([0, -5, 3, -5, 0, 3, -10]);

            const expected = [-10, -5, -5, 0, 0, 3, 3];
            const result = [...heap.drain()];
            expect(result).toEqual(expected);
        });

        test("clear resets size and allows reuse", () => {
            const heap = BinaryHeap.max([1, 2, 3]);
            heap.clear().push(10).push(20);

            const expected = [20, 10];
            const result = [...heap.drain()];
            expect(result).toEqual(expected);
        });

        test("constructor and toArray do not mutate caller arrays", () => {
            const source = [5, 1, 4, 2];
            const sourceSnapshot = [...source];
            const heap = BinaryHeap.min(source);

            heap.pop();
            const copy = heap.toArray();
            copy.push(999);

            const expectedSource = sourceSnapshot;
            const resultSource = source;
            expect(resultSource).toEqual(expectedSource);
            expect(heap.size).toBe(3);
        });
    });

    describe("Stress Tests", () => {
        test("maintains exact priority order across 10,000 deterministic values", () => {
            const count = 10_000;
            const values: number[] = [];

            // Deterministic LCG sequence so tests never flake.
            let seed = 123456789;
            for (let i = 0; i < count; i++) {
                seed = (1664525 * seed + 1013904223) >>> 0;
                values.push((seed % 20_000) - 10_000);
            }

            const minHeap = BinaryHeap.min(values);
            const expectedMin = [...values].sort((a, b) => a - b);
            const resultMin = [...minHeap.drain()];
            expect(resultMin).toEqual(expectedMin);

            const maxHeap = BinaryHeap.max(values);
            const expectedMax = [...values].sort((a, b) => b - a);
            const resultMax = [...maxHeap.drain()];
            expect(resultMax).toEqual(expectedMax);
        });
    });
});
