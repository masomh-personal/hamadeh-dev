/**
 * Valibot schemas for Markdown frontmatter validation
 * Lightweight (~1KB vs Zod's ~14KB) with excellent TypeScript inference
 */

import { parseIsoDate } from "stellar-time/parse";
import * as v from "valibot";

/**
 * Single source of truth for registered blog tags.
 * UI tag colors in `components/blog/blog-tags.ts` must cover every entry here.
 */
export const BLOG_TAGS = [
    "engineering",
    "nextjs",
    "markdown",
    "tooling",
    "collaboration",
    "typescript",
    "backend",
    "async",
    "ai",
    "api",
    "bun",
    "cost",
    "dependencies",
    "react",
    "security",
    "dsa",
    "methodology",
    "fundamentals",
    "solid",
    "system-design",
    "career",
    "learning",
    "leadership",
] as const;

export type BlogTag = (typeof BLOG_TAGS)[number];

/**
 * Single source of truth for registered Coding Practice topic tags.
 * UI tag colors and labels in `components/problems/problem-tags.ts` must cover every entry here.
 */
export const PROBLEM_TAGS = [
    "dsa",
    "hash-map",
    "arrays",
    "strings",
    "two-pointers",
    "trees",
    "heap",
    "stack",
    "linked-list",
    "binary-search",
    "sorting",
    "math",
    "bit-manipulation",
    "graphs",
    "dynamic-programming",
    "sliding-window",
    "system-design",
] as const;

export type ProblemTag = (typeof PROBLEM_TAGS)[number];

export const SLUG_REGEX = /^[a-z0-9-]+$/;
export const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDate(value: string): boolean {
    try {
        parseIsoDate(value);
        return true;
    } catch {
        return false;
    }
}

const PublishedAtSchema = v.optional(
    v.pipe(
        v.string(),
        v.regex(ISO_DATE_REGEX, "publishedAt must use YYYY-MM-DD format"),
        v.check(isValidIsoDate, "publishedAt must be a valid calendar date")
    )
);

/**
 * Problem Frontmatter Schema
 * Validates required fields for code problem markdown files
 */
export const ProblemFrontmatterSchema = v.object({
    title: v.pipe(v.string(), v.minLength(1, "Title is required")),
    slug: v.pipe(
        v.string(),
        v.minLength(1, "Slug is required"),
        v.regex(SLUG_REGEX, "Slug must be lowercase alphanumeric with hyphens")
    ),
    source: v.picklist(
        ["leetcode", "dsa", "custom"],
        "Source must be leetcode, dsa, or custom"
    ),
    difficulty: v.picklist(
        ["easy", "medium", "hard"],
        "Difficulty must be easy, medium, or hard"
    ),
    timeComplexity: v.pipe(
        v.string(),
        v.regex(
            /^O\(.+\)$/,
            "Time complexity must be in Big O notation (e.g., O(n))"
        )
    ),
    spaceComplexity: v.pipe(
        v.string(),
        v.regex(
            /^O\(.+\)$/,
            "Space complexity must be in Big O notation (e.g., O(n))"
        )
    ),
    excerpt: v.pipe(
        v.string(),
        v.minLength(1, "Excerpt is required"),
        v.maxLength(200, "Excerpt must be 200 characters or less")
    ),
    tags: v.optional(
        v.pipe(
            v.array(
                v.picklist(
                    PROBLEM_TAGS,
                    "Tag must be registered in PROBLEM_TAGS (lib/schemas.ts)"
                )
            ),
            v.maxLength(3, "At most 3 tags are allowed")
        )
    ),
    publishedAt: PublishedAtSchema,
    featured: v.optional(v.boolean()),
});

/**
 * Blog Post Frontmatter Schema
 * Validates all required and optional fields for blog post Markdown files
 */
export const BlogFrontmatterSchema = v.object({
    title: v.pipe(v.string(), v.minLength(1, "Title is required")),
    slug: v.pipe(
        v.string(),
        v.minLength(1, "Slug is required"),
        v.regex(SLUG_REGEX, "Slug must be lowercase alphanumeric with hyphens")
    ),
    excerpt: v.pipe(
        v.string(),
        v.minLength(1, "Excerpt is required"),
        v.maxLength(200, "Excerpt must be 200 characters or less")
    ),
    tags: v.optional(
        v.pipe(
            v.array(
                v.picklist(
                    BLOG_TAGS,
                    "Tag must be registered in BLOG_TAGS (lib/schemas.ts)"
                )
            ),
            v.maxLength(3, "At most 3 tags are allowed")
        )
    ),
    publishedAt: PublishedAtSchema,
    featured: v.optional(v.boolean()),
    series: v.optional(v.pipe(v.string(), v.minLength(1))),
    seriesOrder: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1))),
});

/**
 * TypeScript types inferred from schemas
 * These provide full type safety when working with frontmatter
 */
export type ProblemFrontmatter = v.InferOutput<typeof ProblemFrontmatterSchema>;
export type BlogFrontmatter = v.InferOutput<typeof BlogFrontmatterSchema>;

/**
 * Validate problem frontmatter with helpful error messages
 * @param data - Unknown data to validate
 * @returns Validated frontmatter or throws descriptive error
 */
export function validateProblemFrontmatter(data: unknown): ProblemFrontmatter {
    return v.parse(ProblemFrontmatterSchema, data);
}

/**
 * Validate blog post frontmatter with helpful error messages
 * @param data - Unknown data to validate
 * @returns Validated frontmatter or throws descriptive error
 */
export function validateBlogFrontmatter(data: unknown): BlogFrontmatter {
    return v.parse(BlogFrontmatterSchema, data);
}
