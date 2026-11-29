import type { BlogTag } from "@/lib/schemas";

interface BlogTagPresentation {
    text: string;
    color: string;
    bgColor: string;
}

interface BlogTagColorDefinition {
    color: string;
}

const BLOG_TAG_BACKGROUND_ALPHA = "12";

const DEFAULT_TAG_COLOR: BlogTagColorDefinition = {
    color: "#3F3F46",
};

/**
 * Central tag color map for blog UI.
 * Exhaustively typed against `BLOG_TAGS` in `lib/schemas.ts`.
 * Every color is tuned for >= 4.5:1 WCAG AA contrast on light surfaces.
 */
export const BLOG_TAG_COLOR_MAP: Record<BlogTag, BlogTagColorDefinition> = {
    engineering: { color: "#854D0E" },
    nextjs: { color: "#1D4ED8" },
    markdown: { color: "#BE185D" },
    tooling: { color: "#A21CAF" },
    collaboration: { color: "#0F766E" },
    typescript: { color: "#0369A1" },
    backend: { color: "#047857" },
    async: { color: "#BE123C" },
    ai: { color: "#0E7490" },
    api: { color: "#166534" },
    bun: { color: "#C2410C" },
    cost: { color: "#713F12" },
    dependencies: { color: "#4338CA" },
    react: { color: "#0284C7" },
    security: { color: "#991B1B" },
    dsa: { color: "#2563EB" },
    methodology: { color: "#6D28D9" },
    fundamentals: { color: "#065F46" },
    solid: { color: "#92400E" },
    "system-design": { color: "#B91C1C" },
    career: { color: "#3F6212" },
    learning: { color: "#7E22CE" },
    leadership: { color: "#9A3412" },
};

export function assertUniqueBlogTagColors(
    tagColors: Record<string, BlogTagColorDefinition>
): void {
    const colorToTags = new Map<string, string[]>();

    for (const [tag, { color }] of Object.entries(tagColors)) {
        const existingTags = colorToTags.get(color) ?? [];
        existingTags.push(tag);
        colorToTags.set(color, existingTags);
    }

    const duplicateColorEntries = Array.from(colorToTags.entries()).filter(
        ([, tags]) => tags.length > 1
    );

    if (duplicateColorEntries.length > 0) {
        const duplicateColorSummary = duplicateColorEntries
            .map(([color, tags]) => `${color}: ${tags.join(", ")}`)
            .join("; ");

        throw new Error(
            `Blog tags must use unique colors. Duplicate assignments found for ${duplicateColorSummary}.`
        );
    }
}

export function getBlogTagPresentation(tag: string): BlogTagPresentation {
    const normalizedTag = tag.trim().toLowerCase();
    const { color } = Object.hasOwn(BLOG_TAG_COLOR_MAP, normalizedTag)
        ? BLOG_TAG_COLOR_MAP[normalizedTag as BlogTag]
        : DEFAULT_TAG_COLOR;

    return {
        text: normalizedTag.toUpperCase(),
        color,
        bgColor: `${color}${BLOG_TAG_BACKGROUND_ALPHA}`,
    };
}
