/**
 * Tests for BinarySearchTree
 */

import { describe, expect, test } from "bun:test";
import { BinarySearchTree } from "./solution";

interface UserRecord {
    id: number;
    name: string;
}

describe("BinarySearchTree", () => {
    describe("Basics", () => {
        test("inserts values and iterates in sorted in-order sequence", () => {
            const bst = BinarySearchTree.numbers([
                8, 3, 10, 1, 6, 14, 4, 7, 13,
            ]);

            const expected = [1, 3, 4, 6, 7, 8, 10, 13, 14];
            const result = [...bst];
            expect(result).toEqual(expected);
            expect(bst.size).toBe(9);
        });

        test("supports pre-order, post-order, and level-order traversals", () => {
            const bst = BinarySearchTree.numbers([8, 3, 10, 1, 6, 14]);

            const expectedPre = [8, 3, 1, 6, 10, 14];
            const resultPre = [...bst.preOrder()];
            expect(resultPre).toEqual(expectedPre);

            const expectedPost = [1, 6, 3, 14, 10, 8];
            const resultPost = [...bst.postOrder()];
            expect(resultPost).toEqual(expectedPost);

            const expectedLevel = [8, 3, 10, 1, 6, 14];
            const resultLevel = [...bst.levelOrder()];
            expect(resultLevel).toEqual(expectedLevel);
        });

        test("has, find, min, max, and height return accurate results", () => {
            const bst = BinarySearchTree.numbers([8, 3, 10, 1, 6, 14]);

            expect(bst.has(6)).toBe(true);
            expect(bst.has(99)).toBe(false);

            const expectedMin = 1;
            const resultMin = bst.min();
            expect(resultMin).toBe(expectedMin);

            const expectedMax = 14;
            const resultMax = bst.max();
            expect(resultMax).toBe(expectedMax);

            const expectedHeight = 3;
            const resultHeight = bst.height();
            expect(resultHeight).toBe(expectedHeight);
        });

        test("supports custom object comparators and key lookup via find", () => {
            const byId = (a: UserRecord, b: UserRecord): number => a.id - b.id;
            const bst = BinarySearchTree.from<UserRecord>(
                [
                    { id: 20, name: "Mina" },
                    { id: 10, name: "Tariq" },
                    { id: 30, name: "Lina" },
                ],
                byId
            );

            const expected: UserRecord = { id: 10, name: "Tariq" };
            const result = bst.find({ id: 10, name: "" });
            expect(result).toEqual(expected);
        });

        test("deletes leaf, single-child, and two-child nodes while preserving BST order", () => {
            const bst = BinarySearchTree.numbers([
                8, 3, 10, 1, 6, 14, 4, 7, 13,
            ]);

            // Leaf node
            expect(bst.delete(1)).toBe(true);
            // Single-child node (10 has only right child 14)
            expect(bst.delete(10)).toBe(true);
            // Two-child node (root 8 has both subtrees)
            expect(bst.delete(8)).toBe(true);

            const expected = [3, 4, 6, 7, 13, 14];
            const result = [...bst];
            expect(result).toEqual(expected);
            expect(bst.size).toBe(6);
        });
    });

    describe("Edge Cases", () => {
        test("empty tree handles queries, traversals, and delete safely", () => {
            const bst = BinarySearchTree.numbers();

            expect(bst.isEmpty).toBe(true);
            expect(bst.size).toBe(0);
            expect(bst.height()).toBe(0);
            expect(bst.min()).toBeUndefined();
            expect(bst.max()).toBeUndefined();
            expect(bst.has(5)).toBe(false);
            expect(bst.delete(5)).toBe(false);

            const expected: number[] = [];
            const result = [...bst];
            expect(result).toEqual(expected);
        });

        test("ignores duplicate insertions without incrementing size", () => {
            const bst = BinarySearchTree.numbers([5, 3, 5, 7, 3, 5]);

            const expected = [3, 5, 7];
            const result = [...bst];
            expect(result).toEqual(expected);
            expect(bst.size).toBe(3);
        });

        test("deleting the only node leaves an empty tree", () => {
            const bst = BinarySearchTree.numbers([42]);

            const expectedDeleted = true;
            const resultDeleted = bst.delete(42);
            expect(resultDeleted).toBe(expectedDeleted);
            expect(bst.isEmpty).toBe(true);
            expect(bst.size).toBe(0);
            expect(bst.min()).toBeUndefined();
        });

        test("deleting a missing value returns false and keeps size intact", () => {
            const bst = BinarySearchTree.numbers([5, 2, 8]);

            const expected = false;
            const result = bst.delete(99);
            expect(result).toBe(expected);
            expect(bst.size).toBe(3);
        });

        test("clear resets the tree and allows reuse", () => {
            const bst = BinarySearchTree.numbers([5, 2, 8]);
            bst.clear().insert(20).insert(10);

            const expected = [10, 20];
            const result = [...bst];
            expect(result).toEqual(expected);
            expect(bst.size).toBe(2);
        });

        test("handles deeply skewed insertion without call-stack overflow", () => {
            // 15,000 sorted inserts create a degenerate chain of height 15,000.
            // Recursive implementations would blow the JS call stack here.
            const count = 15_000;
            const bst = BinarySearchTree.numbers();
            for (let i = 0; i < count; i++) {
                bst.insert(i);
            }

            expect(bst.size).toBe(count);
            expect(bst.height()).toBe(count);
            expect(bst.min()).toBe(0);
            expect(bst.max()).toBe(count - 1);

            const expectedLast = count - 1;
            const resultLast = [...bst][count - 1];
            expect(resultLast).toBe(expectedLast);
        });
    });

    describe("Stress Tests", () => {
        test("matches a reference Set across deterministic inserts and deletes", () => {
            const bst = BinarySearchTree.numbers();
            const reference = new Set<number>();

            let seed = 987654321;
            for (let i = 0; i < 4_000; i++) {
                seed = (1664525 * seed + 1013904223) >>> 0;
                const value = seed % 1_000;

                if (i % 3 === 0 && reference.size > 0) {
                    const removedFromRef = reference.delete(value);
                    const removedFromBst = bst.delete(value);
                    expect(removedFromBst).toBe(removedFromRef);
                } else {
                    reference.add(value);
                    bst.insert(value);
                }
            }

            const expected = [...reference].sort((a, b) => a - b);
            const result = [...bst];
            expect(result).toEqual(expected);
            expect(bst.size).toBe(reference.size);
        });
    });
});
