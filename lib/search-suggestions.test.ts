import { describe, expect, test } from "bun:test";
import {
    buildSuggestionIndex,
    getPrefixSuggestions,
    type SearchSuggestionOption,
    type SuggestionResolvers,
} from "./search-suggestions";

const resolvers: SuggestionResolvers = {
    itemHref: (slug) => `/blog/${slug}`,
    tagHref: (tag) => `/blog?tag=${tag}`,
    tagLabel: (tag) => tag.toUpperCase(),
};

function buildIndex(
    items: readonly { title: string; tags?: readonly string[] }[]
): ReturnType<typeof buildSuggestionIndex> {
    return buildSuggestionIndex(
        items.map((item, index) => ({
            ...item,
            slug: `post-${index}`,
            readingTimeMinutes: 4,
        })),
        resolvers
    );
}

function labels(options: readonly SearchSuggestionOption[]): string[] {
    return options.map(({ label }) => label);
}

describe("search-suggestions (RadixTree)", () => {
    describe("Basics", () => {
        test("links tags to their listing and titles to their page, tags first", () => {
            const index = buildIndex([
                {
                    title: "TypeScript 7 Native Compiler",
                    tags: ["typescript"],
                },
            ]);

            const expected: SearchSuggestionOption[] = [
                {
                    label: "TYPESCRIPT",
                    kind: "tag",
                    href: "/blog?tag=typescript",
                    meta: "Topic",
                },
                {
                    label: "TypeScript 7 Native Compiler",
                    kind: "title",
                    href: "/blog/post-0",
                    meta: "4 min read",
                },
            ];
            const result = getPrefixSuggestions(index, "typ");

            expect(result).toEqual(expected);
        });

        test("matches keywords inside titles via word-token indexing", () => {
            const index = buildIndex([
                { title: "Building stellar-ds: Data Structures" },
                { title: "Memory Layout and Cache Locality" },
            ]);

            const expected = ["Memory Layout and Cache Locality"];
            const result = labels(getPrefixSuggestions(index, "cac"));

            expect(result).toEqual(expected);
        });

        test("finds hyphenated tags typed with spaces", () => {
            const index = buildIndex([
                { title: "Queues", tags: ["system-design"] },
            ]);

            const expected = ["SYSTEM-DESIGN"];
            const result = labels(getPrefixSuggestions(index, "system design"));

            expect(result).toEqual(expected);
        });

        test("respects the limit parameter and trims whitespace/case", () => {
            const index = buildIndex([
                { title: "SOLID SRP", tags: ["solid"] },
                { title: "SOLID OCP", tags: ["solid"] },
                { title: "SOLID LSP", tags: ["solid"] },
            ]);

            const expected = ["SOLID", "SOLID LSP"];
            const result = labels(getPrefixSuggestions(index, "  SoL  ", 2));

            expect(result).toEqual(expected);
        });
    });

    describe("Edge Cases", () => {
        test("returns empty list for short, empty, or unmatched queries", () => {
            const index = buildIndex([{ title: "LRU Cache", tags: ["dsa"] }]);

            const expected: SearchSuggestionOption[][] = [[], [], [], []];
            const result = [
                getPrefixSuggestions(index, ""),
                getPrefixSuggestions(index, "l"),
                getPrefixSuggestions(index, "zzz"),
                getPrefixSuggestions(index, "lr", 0),
            ];

            expect(result).toEqual(expected);
        });

        test("still offers an item typed in full", () => {
            const index = buildIndex([{ title: "LRU Cache" }]);

            const expected = ["LRU Cache"];
            const result = labels(getPrefixSuggestions(index, "lru cache"));

            expect(result).toEqual(expected);
        });

        test("matches mid-edge prefixes on long path-compressed titles", () => {
            const longTitle =
                "Building stellar-time: Date, Time, and Scheduling on TC39 Temporal";
            const index = buildIndex([{ title: longTitle }]);

            const expected = [longTitle];
            const result = labels(
                getPrefixSuggestions(index, "building stellar-time: date, t")
            );

            expect(result).toEqual(expected);
        });
    });
});
