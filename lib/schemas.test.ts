import { describe, expect, test } from "bun:test";
import { validateBlogFrontmatter, validateProblemFrontmatter } from "./schemas";

const BASE_BLOG_FRONTMATTER = {
    title: "Strict ISO Dates",
    slug: "strict-iso-dates",
    excerpt: "Validating calendar dates at the frontmatter boundary.",
};

const BASE_PROBLEM_FRONTMATTER = {
    title: "Two Sum",
    slug: "two-sum",
    source: "leetcode" as const,
    difficulty: "easy" as const,
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    excerpt: "Find two numbers that sum to a target.",
};

describe("frontmatter publishedAt validation", () => {
    describe("Basics", () => {
        test("accepts valid ISO calendar dates including leap days", () => {
            const leapDate = "2024-02-29";
            const regularDate = "2026-12-09";

            const blogResult = validateBlogFrontmatter({
                ...BASE_BLOG_FRONTMATTER,
                publishedAt: leapDate,
            });
            const problemResult = validateProblemFrontmatter({
                ...BASE_PROBLEM_FRONTMATTER,
                publishedAt: regularDate,
            });

            expect(blogResult.publishedAt).toBe(leapDate);
            expect(problemResult.publishedAt).toBe(regularDate);
        });

        test("allows publishedAt to be omitted", () => {
            const expected = undefined;
            const result = validateBlogFrontmatter(BASE_BLOG_FRONTMATTER);

            expect(result.publishedAt).toBe(expected);
        });
    });

    describe("Edge Cases", () => {
        test("rejects impossible calendar dates such as non-leap Feb 29 and Feb 30", () => {
            const expectedMessage = "publishedAt must be a valid calendar date";
            const impossibleDates = ["2026-02-29", "2026-02-30", "2026-13-01"];

            for (const publishedAt of impossibleDates) {
                expect(() =>
                    validateBlogFrontmatter({
                        ...BASE_BLOG_FRONTMATTER,
                        publishedAt,
                    })
                ).toThrow(expectedMessage);
                expect(() =>
                    validateProblemFrontmatter({
                        ...BASE_PROBLEM_FRONTMATTER,
                        publishedAt,
                    })
                ).toThrow(expectedMessage);
            }
        });

        test("rejects malformed date strings", () => {
            const expectedMessage = "publishedAt must use YYYY-MM-DD format";
            const malformedDates = [
                "2026-2-5",
                "12/09/2026",
                "2026-06-15T00:00Z",
            ];

            for (const publishedAt of malformedDates) {
                expect(() =>
                    validateBlogFrontmatter({
                        ...BASE_BLOG_FRONTMATTER,
                        publishedAt,
                    })
                ).toThrow(expectedMessage);
            }
        });
    });
});
