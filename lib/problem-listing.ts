/**
 * Pure filtering, searching, and pagination for the Coding Practice list.
 * The URL is the source of truth, so query values are treated as untrusted and
 * fall back to the unfiltered first page instead of throwing.
 */

import {
    type BlogBodyIndex,
    normalizeSearchQuery,
    searchBlogPosts,
} from "./blog-search";
import { buildListingPath, paginate } from "./pagination";

export const PROBLEM_PAGE_SIZE = 12;

/** Display order for difficulty badges, easiest first. */
export const DIFFICULTIES = ["easy", "medium", "hard"] as const;

export type Difficulty = (typeof DIFFICULTIES)[number];

interface HasProblemMetadata {
    difficulty: Difficulty;
    tags?: readonly string[];
    slug?: string;
    title?: string;
    excerpt?: string;
    source?: string;
    timeComplexity?: string;
    spaceComplexity?: string;
}

export interface ProblemTagCount {
    tag: string;
    count: number;
}

export interface ProblemListingQuery {
    tag?: string | null;
    q?: string | null;
    page?: string | null;
}

export interface ProblemListing<T> {
    activeTag: string | null;
    searchQuery: string;
    page: number;
    totalPages: number;
    total: number;
    items: T[];
}

function normalizeTag(tag: string | null | undefined): string | null {
    if (!tag) {
        return null;
    }
    const normalized = tag.trim().toLowerCase();
    return normalized.length > 0 ? normalized : null;
}

/**
 * Counts problems per tag, sorted by frequency descending then alphabetically.
 * Matches the blog sidebar ordering in `lib/blog-listing.ts`.
 */
export function getProblemTagCounts(
    problems: readonly HasProblemMetadata[]
): ProblemTagCount[] {
    const counts = new Map<string, number>();

    for (const problem of problems) {
        const seenForProblem = new Set<string>();
        for (const rawTag of problem.tags ?? []) {
            const tag = normalizeTag(rawTag);
            if (!tag || seenForProblem.has(tag)) {
                continue;
            }
            seenForProblem.add(tag);
            counts.set(tag, (counts.get(tag) ?? 0) + 1);
        }
    }

    return Array.from(counts.entries())
        .map(([tag, count]) => ({ tag, count }))
        .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function getProblemListing<T extends HasProblemMetadata>(
    problems: readonly T[],
    query: ProblemListingQuery,
    pageSize: number = PROBLEM_PAGE_SIZE,
    bodyIndex?: BlogBodyIndex
): ProblemListing<T> {
    const searchQuery = normalizeSearchQuery(query.q);

    if (searchQuery) {
        const searchable = problems.map((problem) => ({
            problem,
            slug: problem.slug ?? "",
            title: problem.title ?? "",
            excerpt: problem.excerpt,
            tags: [
                ...(problem.tags ?? []),
                ...(problem.tags ?? []).map((tag) => tag.replaceAll("-", " ")),
                problem.difficulty,
                problem.source,
                problem.timeComplexity,
                problem.spaceComplexity,
            ].filter((value): value is string => Boolean(value)),
        }));
        const matching = searchBlogPosts(
            searchable,
            searchQuery,
            bodyIndex
        ).map((entry) => entry.problem);
        const { page, totalPages, items } = paginate(
            matching,
            query.page,
            pageSize
        );

        return {
            activeTag: null,
            searchQuery,
            page,
            totalPages,
            total: matching.length,
            items,
        };
    }

    const requested = normalizeTag(query.tag);
    // An unknown or empty tag would render an empty list, so fall back to all.
    const activeTag =
        requested &&
        problems.some((problem) =>
            (problem.tags ?? []).some((tag) => normalizeTag(tag) === requested)
        )
            ? requested
            : null;

    const matching = activeTag
        ? problems.filter((problem) =>
              (problem.tags ?? []).some(
                  (tag) => normalizeTag(tag) === activeTag
              )
          )
        : [...problems];

    const { page, totalPages, items } = paginate(
        matching,
        query.page,
        pageSize
    );

    return {
        activeTag,
        searchQuery: "",
        page,
        totalPages,
        total: matching.length,
        items,
    };
}

/** Builds the canonical Coding Practice URL; page 1 and no filters collapse to `/practice`. */
export function getProblemListingPath({
    tag,
    q,
    page,
}: {
    tag?: string | null;
    q?: string | null;
    page?: number;
}): string {
    const normalizedQuery = normalizeSearchQuery(q);
    if (normalizedQuery) {
        return buildListingPath("/practice", { q: normalizedQuery }, page);
    }

    return buildListingPath("/practice", { tag: normalizeTag(tag) }, page);
}
