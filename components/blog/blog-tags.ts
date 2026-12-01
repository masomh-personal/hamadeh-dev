import type { BlogTag } from "@/lib/schemas";

interface BlogTagPresentation {
    text: string;
    color: string;
    bgColor: string;
}

interface BlogTagColorDefinition {
    color: string;
}

const BLOG_TAG_BACKGROUND_ALPHA = "24";

const DEFAULT_TAG_COLOR: BlogTagColorDefinition = {
    color: "#A6A8B3",
};

/**
 * Central tag color map for blog UI.
 * Exhaustively typed against `BLOG_TAGS` in `lib/schemas.ts`.
 * Every color is tuned for >= 5.0:1 WCAG AA+ contrast on Soft Graphite dark surfaces.
 */
export const BLOG_TAG_COLOR_MAP: Record<BlogTag, BlogTagColorDefinition> = {
    engineering: { color: "#F2C57C" },
    nextjs: { color: "#8ECAE6" },
    markdown: { color: "#E8B49A" },
    tooling: { color: "#9CD3C8" },
    collaboration: { color: "#85CFC4" },
    typescript: { color: "#7FB8E6" },
    backend: { color: "#95D5B2" },
    async: { color: "#F0A890" },
    ai: { color: "#80D4E0" },
    api: { color: "#A3D9A5" },
    bun: { color: "#F4BC86" },
    cost: { color: "#E6CF7E" },
    dependencies: { color: "#9AB8D9" },
    react: { color: "#88D8E6" },
    security: { color: "#F29CA3" },
    dsa: { color: "#92C2EC" },
    methodology: { color: "#B6D29B" },
    fundamentals: { color: "#88CEAA" },
    solid: { color: "#EBB971" },
    "system-design": { color: "#EE9D8B" },
    career: { color: "#C2D692" },
    learning: { color: "#A0C9E2" },
    leadership: { color: "#F1B17E" },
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
