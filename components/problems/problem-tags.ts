import type { ProblemTag } from "@/lib/schemas";

interface ProblemTagPresentation {
    text: string;
    color: string;
    bgColor: string;
    lightColor: string;
    lightBgColor: string;
}

interface ProblemTagDefinition {
    label: string;
    color: string;
    lightColor: string;
}

const PROBLEM_TAG_BACKGROUND_ALPHA = "24";
const PROBLEM_TAG_LIGHT_BACKGROUND_ALPHA = "18";

const DEFAULT_TAG_DEFINITION: ProblemTagDefinition = {
    label: "",
    color: "#A6A8B3",
    lightColor: "#4B5262",
};

/**
 * Central topic tag map for Coding Practice UI.
 * Exhaustively typed against `PROBLEM_TAGS` in `lib/schemas.ts`.
 * Every color is unique and tuned for >= 4.5:1 WCAG AA contrast on both
 * Soft Graphite dark surfaces and light surfaces.
 */
export const PROBLEM_TAG_MAP: Record<ProblemTag, ProblemTagDefinition> = {
    dsa: { label: "DSA", color: "#8ECAE6", lightColor: "#1E5C7E" },
    "hash-map": { label: "Hash Map", color: "#ECC98E", lightColor: "#7A4B0E" },
    arrays: { label: "Arrays", color: "#95D5B2", lightColor: "#1E6644" },
    strings: { label: "Strings", color: "#E8B49A", lightColor: "#8A3F24" },
    "two-pointers": {
        label: "Two Pointers",
        color: "#9CD3C8",
        lightColor: "#1D6358",
    },
    trees: { label: "Trees", color: "#A3D9A5", lightColor: "#29692F" },
    heap: { label: "Heap", color: "#F0A890", lightColor: "#933A22" },
    stack: { label: "Stack", color: "#C2D692", lightColor: "#48611B" },
    "linked-list": {
        label: "Linked List",
        color: "#C4B5FD",
        lightColor: "#5E3DA6",
    },
    "binary-search": {
        label: "Binary Search",
        color: "#80D4E0",
        lightColor: "#166270",
    },
    sorting: { label: "Sorting", color: "#E6CF7E", lightColor: "#6B560B" },
    math: { label: "Math", color: "#F4BC86", lightColor: "#854814" },
    "bit-manipulation": {
        label: "Bit Manipulation",
        color: "#9AB8D9",
        lightColor: "#2C527C",
    },
    graphs: { label: "Graphs", color: "#88CEAA", lightColor: "#1B6648" },
    "dynamic-programming": {
        label: "Dynamic Programming",
        color: "#F29CA3",
        lightColor: "#962B38",
    },
    "sliding-window": {
        label: "Sliding Window",
        color: "#A0C9E2",
        lightColor: "#255B7A",
    },
    "system-design": {
        label: "System Design",
        color: "#EE9D8B",
        lightColor: "#943528",
    },
};

export function assertUniqueProblemTagColors(
    tagMap: Record<string, ProblemTagDefinition>
): void {
    const darkMap = new Map<string, string[]>();
    const lightMap = new Map<string, string[]>();

    for (const [tag, { color, lightColor }] of Object.entries(tagMap)) {
        const darkTags = darkMap.get(color) ?? [];
        darkTags.push(tag);
        darkMap.set(color, darkTags);

        const lightTags = lightMap.get(lightColor) ?? [];
        lightTags.push(tag);
        lightMap.set(lightColor, lightTags);
    }

    const duplicateDark = Array.from(darkMap.entries()).filter(
        ([, tags]) => tags.length > 1
    );
    const duplicateLight = Array.from(lightMap.entries()).filter(
        ([, tags]) => tags.length > 1
    );

    if (duplicateDark.length > 0 || duplicateLight.length > 0) {
        const summary = [...duplicateDark, ...duplicateLight]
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
        lightColor: definition.lightColor,
        lightBgColor: `${definition.lightColor}${PROBLEM_TAG_LIGHT_BACKGROUND_ALPHA}`,
    };
}
