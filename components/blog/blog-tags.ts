import type { BlogTag } from "@/lib/schemas";

export interface BlogTagPresentation {
    text: string;
}

/**
 * Exhaustive registry of blog tag labels typed against `BLOG_TAGS`.
 */
export const BLOG_TAG_LABELS: Record<BlogTag, string> = {
    engineering: "Engineering",
    nextjs: "Next.js",
    markdown: "Markdown",
    tooling: "Tooling",
    collaboration: "Collaboration",
    typescript: "TypeScript",
    backend: "Backend",
    async: "Async",
    ai: "AI",
    api: "API",
    bun: "Bun",
    cost: "Cost",
    dependencies: "Dependencies",
    react: "React",
    security: "Security",
    dsa: "DSA",
    methodology: "Methodology",
    fundamentals: "Fundamentals",
    solid: "SOLID",
    "system-design": "System Design",
    career: "Career",
    learning: "Learning",
    leadership: "Leadership",
};

export function getBlogTagPresentation(tag: string): BlogTagPresentation {
    const normalizedTag = tag.trim().toLowerCase();
    const text = Object.hasOwn(BLOG_TAG_LABELS, normalizedTag)
        ? BLOG_TAG_LABELS[normalizedTag as BlogTag]
        : normalizedTag.toUpperCase();

    return { text };
}
