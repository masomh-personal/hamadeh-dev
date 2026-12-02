import type { ProblemTag } from "@/lib/schemas";

interface ProblemTagPresentation {
    text: string;
    color: string;
    bgColor: string;
}

interface ProblemTagDefinition {
    label: string;
    color: string;
}

const PROBLEM_TAG_BACKGROUND_ALPHA = "24";

const DEFAULT_TAG_DEFINITION: ProblemTagDefinition = {
    label: "",
    color: "#A6A8B3",
};

/**
 * Central topic tag map for Coding Practice UI.
 * Exhaustively typed against `PROBLEM_TAGS` in `lib/schemas.ts`.
 * Every color is unique and tuned for >= 4.5:1 WCAG AA contrast on Soft Graphite dark surfaces.
 */
export const PROBLEM_TAG_MAP: Record<ProblemTag, ProblemTagDefinition> = {
    dsa: { label: "DSA", color: "#8ECAE6" },
    "hash-map": { label: "Hash Map", color: "#F2C57C" },
    arrays: { label: "Arrays", color: "#95D5B2" },
    strings: { label: "Strings", color: "#E8B49A" },
    "two-pointers": { label: "Two Pointers", color: "#9CD3C8" },
    trees: { label: "Trees", color: "#A3D9A5" },
    heap: { label: "Heap", color: "#F0A890" },
    stack: { label: "Stack", color: "#C2D692" },
    "linked-list": { label: "Linked List", color: "#B8B5E8" },
    "binary-search": { label: "Binary Search", color: "#80D4E0" },
    sorting: { label: "Sorting", color: "#E6CF7E" },
    math: { label: "Math", color: "#F4BC86" },
    "bit-manipulation": { label: "Bit Manipulation", color: "#9AB8D9" },
    graphs: { label: "Graphs", color: "#88CEAA" },
    "dynamic-programming": { label: "Dynamic Programming", color: "#F29CA3" },
    "sliding-window": { label: "Sliding Window", color: "#A0C9E2" },
    "system-design": { label: "System Design", color: "#EE9D8B" },
};

export function assertUniqueProblemTagColors(
    tagMap: Record<string, ProblemTagDefinition>
): void {
    const colorToTags = new Map<string, string[]>();

    for (const [tag, { color }] of Object.entries(tagMap)) {
        const existingTags = colorToTags.get(color) ?? [];
        existingTags.push(tag);
        colorToTags.set(color, existingTags);
    }

    const duplicateColorEntries = Array.from(colorToTags.entries()).filter(
        ([, tags]) => tags.length > 1
    );

    if (duplicateColorEntries.length > 0) {
        const summary = duplicateColorEntries
            .map(([color, tags]) => `${color}: ${tags.join(", ")}`)
            .join("; ");

        throw new Error(
            `Problem tags must use unique colors. Duplicate assignments found for ${summary}.`
        );
    }
}

export function getProblemTagPresentation(tag: string): ProblemTagPresentation {
    const normalizedTag = tag.trim().toLowerCase();
    const definition = Object.hasOwn(PROBLEM_TAG_MAP, normalizedTag)
        ? PROBLEM_TAG_MAP[normalizedTag as ProblemTag]
        : DEFAULT_TAG_DEFINITION;

    const text = definition.label || normalizedTag.replaceAll("-", " ");

    return {
        text,
        color: definition.color,
        bgColor: `${definition.color}${PROBLEM_TAG_BACKGROUND_ALPHA}`,
    };
}
