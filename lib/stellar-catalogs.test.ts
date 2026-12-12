import { describe, expect, test } from "bun:test";
import {
    getStellarDsDemoById,
    getStructureById,
    STELLAR_DS_DEMOS,
    STELLAR_STRUCTURES,
    STRUCTURE_CATEGORIES,
} from "./stellar-ds-catalog";
import {
    getStellarTimeDemoById,
    getTimeSubpathById,
    STELLAR_TIME_DEMOS,
    STELLAR_TIME_SUBPATHS,
    TIME_CATEGORIES,
} from "./stellar-time-catalog";

describe("stellar-ds catalog", () => {
    describe("Basics", () => {
        test("registers all 27 unique v2 structures mapped to valid categories and docs URLs", () => {
            const categoryIds = new Set(STRUCTURE_CATEGORIES.map((c) => c.id));
            const uniqueIds = new Set(STELLAR_STRUCTURES.map((s) => s.id));
            const demoIds = new Set(STELLAR_DS_DEMOS.map((d) => d.id));

            const expectedCount = 27;
            const resultCount = STELLAR_STRUCTURES.length;

            expect(resultCount).toBe(expectedCount);
            expect(uniqueIds.size).toBe(expectedCount);

            for (const item of STELLAR_STRUCTURES) {
                expect(categoryIds.has(item.category)).toBe(true);
                expect(item.subpath.startsWith("stellar-ds/")).toBe(true);
                expect(
                    item.docsUrl.startsWith(
                        "https://stellar-ds.hamadeh.dev/examples/"
                    )
                ).toBe(true);
                if (item.demoId) {
                    expect(demoIds.has(item.demoId)).toBe(true);
                }
            }

            for (const demo of STELLAR_DS_DEMOS) {
                expect(demo.snippet.trim().length).toBeGreaterThan(0);
            }
        });
    });

    describe("Edge Cases", () => {
        test("resolves known v2 structure and demo IDs cleanly", () => {
            const expectedStructure = "IntervalTree";
            const resultStructure = getStructureById("interval-tree").name;

            const expectedDemo = "RadixTree";
            const resultDemo = getStellarDsDemoById("prefix").title;

            expect(resultStructure).toBe(expectedStructure);
            expect(resultDemo).toBe(expectedDemo);
        });
    });
});

describe("stellar-time catalog", () => {
    describe("Basics", () => {
        test("registers all 12 unique subpath exports mapped to valid categories and docs URLs", () => {
            const categoryIds = new Set(TIME_CATEGORIES.map((c) => c.id));
            const uniqueIds = new Set(STELLAR_TIME_SUBPATHS.map((s) => s.id));
            const demoIds = new Set(STELLAR_TIME_DEMOS.map((d) => d.id));

            const expectedCount = 12;
            const resultCount = STELLAR_TIME_SUBPATHS.length;

            expect(resultCount).toBe(expectedCount);
            expect(uniqueIds.size).toBe(expectedCount);

            for (const item of STELLAR_TIME_SUBPATHS) {
                expect(categoryIds.has(item.category)).toBe(true);
                expect(item.subpath.startsWith("stellar-time/")).toBe(true);
                expect(
                    item.docsUrl.startsWith(
                        "https://stellar-time.hamadeh.dev/examples/"
                    )
                ).toBe(true);
                if (item.demoId) {
                    expect(demoIds.has(item.demoId)).toBe(true);
                }
            }

            for (const demo of STELLAR_TIME_DEMOS) {
                expect(demo.snippet.trim().length).toBeGreaterThan(0);
            }
        });
    });

    describe("Edge Cases", () => {
        test("resolves known subpath and demo IDs cleanly", () => {
            const expectedSubpath = "stellar-time/timezone";
            const resultSubpath = getTimeSubpathById("timezone").subpath;

            const expectedDemo = "Intervals & Non-Drifting Splits";
            const resultDemo = getStellarTimeDemoById("intervals").title;

            expect(resultSubpath).toBe(expectedSubpath);
            expect(resultDemo).toBe(expectedDemo);
        });
    });
});
