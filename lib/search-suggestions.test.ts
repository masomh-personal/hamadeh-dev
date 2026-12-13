import { describe, expect, test } from "bun:test";
import {
    buildSuggestionIndex,
    getPrefixSuggestions,
    type SearchSuggestionOption,
} from "./search-suggestions";

describe("search-suggestions (RadixTree)", () => {
    describe("Basics", () => {
        test("returns tag and title prefix matches ranked with tags prioritized", () => {
            const index = buildSuggestionIndex([
                {
                    title: "TypeScript 7 Native Compiler",
                    tags: ["typescript", "tooling"],
                },
                {
                    title: "Caching Strategies with LRU",
                    tags: ["system-design", "dsa"],
                },
            ]);

            const expected: SearchSuggestionOption[] = [
                { label: "typescript", kind: "tag" },
                { label: "TypeScript 7 Native Compiler", kind: "title" },
            ];
            const result = getPrefixSuggestions(index, "typ");

            expect(result).toEqual(expected);
        });

        test("matches keywords inside titles via word-token indexing", () => {
            const index = buildSuggestionIndex([
                {
                    title: "Building stellar-ds: Zero-Dependency Data Structures",
                    tags: ["typescript", "dsa"],
                },
                {
                    title: "Memory Layout and Cache Locality",
                    tags: ["fundamentals"],
                },
            ]);

            const expectedStellar: SearchSuggestionOption[] = [
                {
                    label: "Building stellar-ds: Zero-Dependency Data Structures",
                    kind: "title",
                },
            ];
            const expectedCache: SearchSuggestionOption[] = [
                { label: "Memory Layout and Cache Locality", kind: "title" },
            ];

            const stellarResult = getPrefixSuggestions(index, "stel");
            const cacheResult = getPrefixSuggestions(index, "cac");

            expect(stellarResult).toEqual(expectedStellar);
            expect(cacheResult).toEqual(expectedCache);
        });

        test("respects the limit parameter and trims whitespace/case", () => {
            const index = buildSuggestionIndex([
                { title: "SOLID SRP", tags: ["solid"] },
                { title: "SOLID OCP", tags: ["solid"] },
                { title: "SOLID LSP", tags: ["solid"] },
            ]);

            const expected: SearchSuggestionOption[] = [
                { label: "solid", kind: "tag" },
                { label: "SOLID LSP", kind: "title" },
            ];
            const result = getPrefixSuggestions(index, "  SoL  ", 2);

            expect(result).toEqual(expected);
        });
    });

    describe("Edge Cases", () => {
        test("returns empty list for short, empty, or unmatched queries", () => {
            const index = buildSuggestionIndex([
                { title: "LRU Cache", tags: ["dsa"] },
            ]);

            const expected: SearchSuggestionOption[] = [];
            const emptyResult = getPrefixSuggestions(index, "");
            const singleCharResult = getPrefixSuggestions(index, "l");
            const unmatchedResult = getPrefixSuggestions(index, "zzz");
            const zeroLimitResult = getPrefixSuggestions(index, "lr", 0);

            expect(emptyResult).toEqual(expected);
            expect(singleCharResult).toEqual(expected);
            expect(unmatchedResult).toEqual(expected);
            expect(zeroLimitResult).toEqual(expected);
        });

        test("omits an exact match identical to the current query", () => {
            const index = buildSuggestionIndex([
                { title: "Binary Heap", tags: ["heap"] },
            ]);

            const expected: SearchSuggestionOption[] = [
                { label: "Binary Heap", kind: "title" },
            ];
            const result = getPrefixSuggestions(index, "heap");

            expect(result).toEqual(expected);
        });

        test("matches mid-edge prefixes on long path-compressed titles", () => {
            const longTitle =
                "Building stellar-time: Date, Time, and Scheduling on TC39 Temporal";
            const index = buildSuggestionIndex([
                { title: longTitle, tags: ["typescript", "api"] },
            ]);

            const expected: SearchSuggestionOption[] = [
                { label: longTitle, kind: "title" },
            ];
            const result = getPrefixSuggestions(
                index,
                "building stellar-time: date, t"
            );

            expect(result).toEqual(expected);
        });
    });
});
