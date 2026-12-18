import type { ProblemTag } from "@/lib/schemas";

export interface ProblemTagPresentation {
    text: string;
}

/**
 * Exhaustive topic tag label map for Coding Practice UI.
 * Typed against `PROBLEM_TAGS` in `lib/schemas.ts`.
 * All problem topic tags render with the unified neutral pill presentation.
 */
export const PROBLEM_TAG_LABELS: Record<ProblemTag, string> = {
    dsa: "DSA",
    "hash-map": "Hash Map",
    arrays: "Arrays",
    strings: "Strings",
    "two-pointers": "Two Pointers",
    trees: "Trees",
    heap: "Heap",
    stack: "Stack",
    "linked-list": "Linked List",
    "binary-search": "Binary Search",
    sorting: "Sorting",
    math: "Math",
    "bit-manipulation": "Bit Manipulation",
    graphs: "Graphs",
    "dynamic-programming": "Dynamic Programming",
    "sliding-window": "Sliding Window",
    "system-design": "System Design",
};

export function getProblemTagPresentation(tag: string): ProblemTagPresentation {
    const normalizedTag = tag.trim().toLowerCase();
    const text = Object.hasOwn(PROBLEM_TAG_LABELS, normalizedTag)
        ? PROBLEM_TAG_LABELS[normalizedTag as ProblemTag]
        : normalizedTag.replaceAll("-", " ");

    return { text };
}
