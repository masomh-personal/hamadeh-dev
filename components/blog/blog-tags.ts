import type { BlogTag } from "@/lib/schemas";

interface BlogTagPresentation {
    text: string;
    color: string;
    bgColor: string;
    lightColor: string;
    lightBgColor: string;
}

interface BlogTagColorDefinition {
    color: string;
    lightColor: string;
}

const BLOG_TAG_BACKGROUND_ALPHA = "24";
const BLOG_TAG_LIGHT_BACKGROUND_ALPHA = "18";

const DEFAULT_TAG_COLOR: BlogTagColorDefinition = {
    color: "#A6A8B3",
    lightColor: "#4B5262",
};

/**
 * Central tag color map for blog UI.
 * Exhaustively typed against `BLOG_TAGS` in `lib/schemas.ts`.
 * Every color is unique and tuned for >= 4.5:1 WCAG AA contrast on both
 * Soft Graphite dark surfaces and light surfaces.
 */
export const BLOG_TAG_COLOR_MAP: Record<BlogTag, BlogTagColorDefinition> = {
    engineering: { color: "#ECC98E", lightColor: "#7A4B0E" },
    nextjs: { color: "#8ECAE6", lightColor: "#1E5C7E" },
    markdown: { color: "#E8B49A", lightColor: "#8A3F24" },
    tooling: { color: "#9CD3C8", lightColor: "#1D6358" },
    collaboration: { color: "#85CFC4", lightColor: "#17635B" },
    typescript: { color: "#7FB8E6", lightColor: "#1D5587" },
    backend: { color: "#95D5B2", lightColor: "#1E6644" },
    async: { color: "#F0A890", lightColor: "#933A22" },
    ai: { color: "#80D4E0", lightColor: "#166270" },
    api: { color: "#A3D9A5", lightColor: "#29692F" },
    bun: { color: "#F4BC86", lightColor: "#854814" },
    cost: { color: "#E6CF7E", lightColor: "#6B560B" },
    dependencies: { color: "#9AB8D9", lightColor: "#2C527C" },
    react: { color: "#88D8E6", lightColor: "#176075" },
    security: { color: "#F29CA3", lightColor: "#962B38" },
    dsa: { color: "#92C2EC", lightColor: "#235484" },
    methodology: { color: "#B6D29B", lightColor: "#3D6224" },
    fundamentals: { color: "#88CEAA", lightColor: "#1B6648" },
    solid: { color: "#EBB971", lightColor: "#7E4C0C" },
    "system-design": { color: "#EE9D8B", lightColor: "#943528" },
    career: { color: "#C2D692", lightColor: "#48611B" },
    learning: { color: "#A0C9E2", lightColor: "#255B7A" },
    leadership: { color: "#C4B5FD", lightColor: "#5E3DA6" },
};

export function assertUniqueBlogTagColors(
    tagColors: Record<string, BlogTagColorDefinition>
): void {
    const darkMap = new Map<string, string[]>();
    const lightMap = new Map<string, string[]>();

    for (const [tag, { color, lightColor }] of Object.entries(tagColors)) {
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
            `Blog tags must use unique colors. Duplicate assignments found for ${summary}.`
        );
    }
}

export function getBlogTagPresentation(tag: string): BlogTagPresentation {
    const normalizedTag = tag.trim().toLowerCase();
    const { color, lightColor } = Object.hasOwn(
        BLOG_TAG_COLOR_MAP,
        normalizedTag
    )
        ? BLOG_TAG_COLOR_MAP[normalizedTag as BlogTag]
        : DEFAULT_TAG_COLOR;

    return {
        text: normalizedTag.toUpperCase(),
        color,
        bgColor: `${color}${BLOG_TAG_BACKGROUND_ALPHA}`,
        lightColor,
        lightBgColor: `${lightColor}${BLOG_TAG_LIGHT_BACKGROUND_ALPHA}`,
    };
}
