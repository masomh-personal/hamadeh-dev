import { describe, expect, test } from "bun:test";
import {
    getStructureById,
    STELLAR_STRUCTURES,
    STRUCTURE_CATEGORIES,
} from "./stellar-ds-catalog";
import {
    getTimeSubpathById,
    STELLAR_TIME_SUBPATHS,
    TIME_CATEGORIES,
} from "./stellar-time-catalog";

describe("stellar-ds catalog", () => {
    describe("Basics", () => {
        test("registers all 18 unique structures mapped to valid categories", () => {
            const categoryIds = new Set(STRUCTURE_CATEGORIES.map((c) => c.id));
            const uniqueIds = new Set(STELLAR_STRUCTURES.map((s) => s.id));

            const expectedCount = 18;
            const resultCount = STELLAR_STRUCTURES.length;

            expect(resultCount).toBe(expectedCount);
            expect(uniqueIds.size).toBe(expectedCount);

            for (const item of STELLAR_STRUCTURES) {
                expect(categoryIds.has(item.category)).toBe(true);
                expect(item.subpath.startsWith("stellar-ds/")).toBe(true);
                expect(item.snippet.trim().length).toBeGreaterThan(0);
            }
        });
    });

    describe("Edge Cases", () => {
        test("resolves known structure IDs cleanly", () => {
            const expected = "LRUCache";
            const result = getStructureById("lru-cache").name;

            expect(result).toBe(expected);
        });
    });
});

describe("stellar-time catalog", () => {
    describe("Basics", () => {
        test("registers all 12 unique subpath exports mapped to valid categories", () => {
            const categoryIds = new Set(TIME_CATEGORIES.map((c) => c.id));
            const uniqueIds = new Set(STELLAR_TIME_SUBPATHS.map((s) => s.id));

            const expectedCount = 12;
            const resultCount = STELLAR_TIME_SUBPATHS.length;

            expect(resultCount).toBe(expectedCount);
            expect(uniqueIds.size).toBe(expectedCount);

            for (const item of STELLAR_TIME_SUBPATHS) {
                expect(categoryIds.has(item.category)).toBe(true);
                expect(item.subpath.startsWith("stellar-time/")).toBe(true);
                expect(item.snippet.trim().length).toBeGreaterThan(0);
            }
        });
    });

    describe("Edge Cases", () => {
        test("resolves known subpath IDs cleanly", () => {
            const expected = "stellar-time/timezone";
            const result = getTimeSubpathById("timezone").subpath;

            expect(result).toBe(expected);
        });
    });
});
