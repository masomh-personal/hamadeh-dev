import { describe, expect, test } from "bun:test";
import {
    buildSuggestionTrie,
    getPrefixSuggestions,
    type SearchSuggestionOption,
} from "./search-suggestions";

describe("search-suggestions (TrieMap)", () => {
    describe("Basics", () => {
        test("returns tag and title prefix matches ranked with tags prioritized", () => {
            const trie = buildSuggestionTrie([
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
            const result = getPrefixSuggestions(trie, "typ");

            expect(result).toEqual(expected);
        });

        test("matches keywords inside titles via word-token indexing", () => {
            const trie = buildSuggestionTrie([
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

            const stellarResult = getPrefixSuggestions(trie, "stel");
            const cacheResult = getPrefixSuggestions(trie, "cac");

            expect(stellarResult).toEqual(expectedStellar);
            expect(cacheResult).toEqual(expectedCache);
        });

        test("respects the limit parameter and trims whitespace/case", () => {
            const trie = buildSuggestionTrie([
                { title: "SOLID SRP", tags: ["solid"] },
                { title: "SOLID OCP", tags: ["solid"] },
                { title: "SOLID LSP", tags: ["solid"] },
            ]);

            const expected: SearchSuggestionOption[] = [
                { label: "solid", kind: "tag" },
                { label: "SOLID LSP", kind: "title" },
            ];
            const result = getPrefixSuggestions(trie, "  SoL  ", 2);

            expect(result).toEqual(expected);
        });
    });

    describe("Edge Cases", () => {
        test("returns empty list for short, empty, or unmatched queries", () => {
            const trie = buildSuggestionTrie([
                { title: "LRU Cache", tags: ["dsa"] },
            ]);

            const expected: SearchSuggestionOption[] = [];
            const emptyResult = getPrefixSuggestions(trie, "");
            const singleCharResult = getPrefixSuggestions(trie, "l");
            const unmatchedResult = getPrefixSuggestions(trie, "zzz");
            const zeroLimitResult = getPrefixSuggestions(trie, "lr", 0);

            expect(emptyResult).toEqual(expected);
            expect(singleCharResult).toEqual(expected);
            expect(unmatchedResult).toEqual(expected);
            expect(zeroLimitResult).toEqual(expected);
        });

        test("omits an exact match identical to the current query", () => {
            const trie = buildSuggestionTrie([
                { title: "Binary Heap", tags: ["heap"] },
            ]);

            const expected: SearchSuggestionOption[] = [
                { label: "Binary Heap", kind: "title" },
            ];
            const result = getPrefixSuggestions(trie, "heap");

            expect(result).toEqual(expected);
        });
    });
});
