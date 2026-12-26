import { describe, expect, test } from "bun:test";
import {
    buildCommandIndex,
    buildCommandItems,
    type CommandCategory,
    type CommandIndexPayload,
    groupCommandItems,
    searchCommands,
} from "./command-palette";

const SAMPLE_PAYLOAD: CommandIndexPayload = {
    pages: [
        {
            href: "/projects",
            title: "Projects",
            subtitle: "Shipped open-source TypeScript libraries",
            keywords: ["projects", "open-source"],
        },
        {
            href: "/about",
            title: "About",
            subtitle: "Career history and contact details",
            keywords: ["about", "career", "contact"],
        },
    ],
    projects: [
        {
            slug: "stellar-ds",
            title: "stellar-ds",
            subtitle: "Zero-dependency TypeScript data structures",
            href: "/projects/stellar-ds",
            keywords: ["stellar-ds", "radix-tree", "lru", "data-structures"],
        },
        {
            slug: "stellar-time",
            title: "stellar-time",
            subtitle: "TC39 Temporal date, time, and scheduling",
            href: "/projects/stellar-time",
            keywords: ["stellar-time", "temporal", "cron", "rrule"],
        },
    ],
    posts: [
        {
            slug: "timeouts-and-circuit-breakers",
            title: "Timeouts, Rate Limits, and Circuit Breakers",
            excerpt: "Defensive resilience patterns for distributed systems.",
            tags: ["system-design", "backend", "async"],
        },
        {
            slug: "solid-srp",
            title: "Single Responsibility in the AI Era",
            excerpt: "Keeping modules cohesive and testable.",
            tags: ["solid", "engineering"],
        },
    ],
    problems: [
        {
            slug: "lru-cache",
            title: "LRU Cache",
            excerpt: "Design an O(1) Least Recently Used cache.",
            tags: ["hash-map", "linked-list", "system-design"],
            difficulty: "medium",
        },
        {
            slug: "two-sum",
            title: "Two Sum",
            excerpt: "Find two indices that add up to a target value.",
            tags: ["arrays", "hash-map"],
            difficulty: "easy",
        },
    ],
};

describe("Command Palette Engine", () => {
    describe("Basics", () => {
        test("returns curated default items when query is empty", () => {
            const items = buildCommandItems(SAMPLE_PAYLOAD);
            const index = buildCommandIndex(items);

            const result = searchCommands(index, "");

            expect(result.length).toBeGreaterThan(0);
            expect(
                result.some((item) => item.id === "project:stellar-ds")
            ).toBe(true);
            expect(
                result.some((item) => item.id === "action:toggle-theme")
            ).toBe(true);
        });

        test("matches prefix queries via RadixTree across projects, writing, practice, and actions", () => {
            const items = buildCommandItems(SAMPLE_PAYLOAD);
            const index = buildCommandIndex(items);

            const temporalResult = searchCommands(index, "temporal");
            const cacheResult = searchCommands(index, "cache");
            const darkResult = searchCommands(index, "dark");
            const lruResult = searchCommands(index, "lru");

            expect(temporalResult[0]?.id).toBe("project:stellar-time");
            expect(cacheResult[0]?.id).toBe("practice:lru-cache");
            expect(darkResult[0]?.id).toBe("action:toggle-theme");
            expect(lruResult[0]?.id).toBe("practice:lru-cache");
        });

        test("groups items in canonical section order", () => {
            const items = buildCommandItems(SAMPLE_PAYLOAD);
            const expectedOrder: CommandCategory[] = [
                "projects",
                "pages",
                "writing",
                "practice",
                "actions",
            ];

            const result = groupCommandItems(items).map(
                (group) => group.category
            );

            expect(result).toEqual(expectedOrder);
        });
    });

    describe("Edge Cases", () => {
        test("handles null payload gracefully with fallback items", () => {
            const items = buildCommandItems(null);
            const index = buildCommandIndex(items);

            const result = searchCommands(index, "stellar");

            expect(result.length).toBeGreaterThanOrEqual(2);
            expect(
                result.some((item) => item.id === "project:stellar-ds")
            ).toBe(true);
        });

        test("finds stellar-time by 'temporal' from the built-in projects", () => {
            const index = buildCommandIndex(buildCommandItems(null));

            const expected = "project:stellar-time";
            const result = searchCommands(index, "temporal")[0]?.id;

            expect(result).toBe(expected);
        });

        test("finds stellar-time by the search-only 'wrapper' keyword", () => {
            const index = buildCommandIndex(buildCommandItems(null));

            const expected = "project:stellar-time";
            const result = searchCommands(index, "zero wrapper classes")[0]?.id;

            expect(result).toBe(expected);
        });

        test("returns empty array for non-matching query or non-positive limit", () => {
            const items = buildCommandItems(SAMPLE_PAYLOAD);
            const index = buildCommandIndex(items);

            const noMatch = searchCommands(index, "zzzz-nonexistent-query");
            const zeroLimit = searchCommands(index, "stellar", 0);

            expect(noMatch).toEqual([]);
            expect(zeroLimit).toEqual([]);
        });

        test("supports multi-word queries and substring fallback", () => {
            const items = buildCommandItems(SAMPLE_PAYLOAD);
            const index = buildCommandIndex(items);

            const multiWord = searchCommands(index, "circuit breaker");
            const substring = searchCommands(index, "resilience");

            expect(multiWord[0]?.id).toBe(
                "writing:timeouts-and-circuit-breakers"
            );
            expect(substring[0]?.id).toBe(
                "writing:timeouts-and-circuit-breakers"
            );
        });
    });

    describe("Stress Tests", () => {
        test("indexes and searches 500 command entries quickly", () => {
            const manyPosts = Array.from({ length: 500 }, (_, i) => ({
                slug: `engineering-note-${i}`,
                title: `Distributed Systems Pattern ${i}`,
                excerpt: `Notes on throughput, latency, and caching strategy ${i}.`,
                tags: ["system-design", "engineering"],
            }));
            const items = buildCommandItems({
                ...SAMPLE_PAYLOAD,
                posts: manyPosts,
            });
            const index = buildCommandIndex(items);

            const start = performance.now();
            const result = searchCommands(index, "distributed 499", 10);
            const elapsedMs = performance.now() - start;

            expect(result[0]?.id).toBe("writing:engineering-note-499");
            expect(result.length).toBeLessThanOrEqual(10);
            expect(elapsedMs).toBeLessThan(100);
        });
    });
});
