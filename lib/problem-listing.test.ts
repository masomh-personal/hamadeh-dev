import { describe, expect, test } from "bun:test";
import {
    type Difficulty,
    getProblemListing,
    getProblemListingPath,
    getProblemTagCounts,
    type ProblemTagCount,
} from "./problem-listing";

interface TestProblem {
    slug: string;
    difficulty: Difficulty;
    tags?: string[];
}

function makeProblems(
    count: number,
    tags: string[],
    prefix: string
): TestProblem[] {
    return Array.from({ length: count }, (_, i) => ({
        slug: `${prefix}-${i + 1}`,
        difficulty: "medium",
        tags,
    }));
}

describe("getProblemTagCounts", () => {
    test("counts tags across problems ordered by frequency descending then alphabetically", () => {
        const problems: TestProblem[] = [
            { slug: "a", difficulty: "easy", tags: ["arrays", "hash-map"] },
            { slug: "b", difficulty: "medium", tags: ["dsa", "hash-map"] },
            { slug: "c", difficulty: "medium", tags: ["dsa", "trees"] },
            { slug: "d", difficulty: "hard", tags: ["dsa"] },
        ];

        const expected: ProblemTagCount[] = [
            { tag: "dsa", count: 3 },
            { tag: "hash-map", count: 2 },
            { tag: "arrays", count: 1 },
            { tag: "trees", count: 1 },
        ];
        const result = getProblemTagCounts(problems);

        expect(result).toEqual(expected);
    });

    test("deduplicates repeated tags on the same problem and ignores empty tags", () => {
        const problems: TestProblem[] = [
            { slug: "a", difficulty: "easy", tags: ["Hash-Map", "hash-map"] },
            { slug: "b", difficulty: "easy" },
        ];

        const expected: ProblemTagCount[] = [{ tag: "hash-map", count: 1 }];
        const result = getProblemTagCounts(problems);

        expect(result).toEqual(expected);
    });
});

describe("getProblemListing", () => {
    const problems = [
        ...makeProblems(14, ["hash-map", "arrays"], "hash"),
        ...makeProblems(5, ["dsa", "trees"], "tree"),
        ...makeProblems(2, ["system-design"], "arch"),
    ];

    test("returns the first page of everything by default", () => {
        const result = getProblemListing(problems, {}, 12);

        expect(result.activeTag).toBeNull();
        expect(result.total).toBe(21);
        expect(result.totalPages).toBe(2);
        expect(result.items).toHaveLength(12);
    });

    test("filters by tag and paginates the matches", () => {
        const result = getProblemListing(
            problems,
            { tag: "hash-map", page: "2" },
            12
        );

        expect(result.activeTag).toBe("hash-map");
        expect(result.total).toBe(14);
        expect(result.page).toBe(2);
        expect(result.items).toHaveLength(2);
    });

    test("ignores an unknown tag instead of showing an empty list", () => {
        const result = getProblemListing(problems, { tag: "nope" }, 12);

        expect(result.activeTag).toBeNull();
        expect(result.total).toBe(21);
    });

    test("clamps an out-of-range page to the last page", () => {
        const result = getProblemListing(problems, { page: "99" }, 12);

        expect(result.page).toBe(2);
    });

    test("searches across all entries by title, tags, metadata, and body copy and clears active tag", () => {
        const searchableProblems = [
            {
                slug: "lru-cache",
                title: "LRU Cache",
                difficulty: "medium" as Difficulty,
                tags: ["dsa", "hash-map", "linked-list"],
                timeComplexity: "O(1)",
            },
            {
                slug: "two-sum",
                title: "Two Sum",
                difficulty: "easy" as Difficulty,
                tags: ["arrays", "hash-map"],
                timeComplexity: "O(n)",
            },
        ];
        const bodyIndex = {
            "lru-cache":
                "Combine a doubly linked list with a hash map for eviction.",
            "two-sum": "Store complements in a map during a single pass.",
        };
        const expectedSlugs = ["lru-cache"];
        const result = getProblemListing(
            searchableProblems,
            { tag: "arrays", q: "doubly linked" },
            12,
            bodyIndex
        );

        expect(result.activeTag).toBeNull();
        expect(result.searchQuery).toBe("doubly linked");
        expect(result.items.map((problem) => problem.slug)).toEqual(
            expectedSlugs
        );
    });
});

describe("getProblemListingPath", () => {
    test("collapses the default view to /practice", () => {
        const expected = "/practice";
        const result = getProblemListingPath({ tag: null, page: 1 });

        expect(result).toBe(expected);
    });

    test("includes only the parts that differ from the default", () => {
        expect(getProblemListingPath({ tag: "hash-map" })).toBe(
            "/practice?tag=hash-map"
        );
        expect(getProblemListingPath({ page: 2 })).toBe("/practice?page=2");
        expect(getProblemListingPath({ tag: "dsa", page: 2 })).toBe(
            "/practice?tag=dsa&page=2"
        );
    });

    test("encodes search queries and omits tag when searching", () => {
        const expected = "/practice?q=binary+tree&page=2";
        const result = getProblemListingPath({
            tag: "dsa",
            q: "  binary   tree ",
            page: 2,
        });

        expect(result).toBe(expected);
    });
});
