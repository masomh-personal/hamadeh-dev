import type { BlogTag } from "@/lib/schemas";

export interface BlogTagPresentation {
    text: string;
}

/**
 * Exhaustive registry of blog tag labels typed against `BLOG_TAGS`.
 * All blog tags render with the unified neutral pill presentation.
 */
export const BLOG_TAG_LABELS: Record<BlogTag, string> = {
    engineering: "ENGINEERING",
    nextjs: "NEXTJS",
    markdown: "MARKDOWN",
    tooling: "TOOLING",
    collaboration: "COLLABORATION",
    typescript: "TYPESCRIPT",
    backend: "BACKEND",
    async: "ASYNC",
    ai: "AI",
    api: "API",
    bun: "BUN",
    cost: "COST",
    dependencies: "DEPENDENCIES",
    react: "REACT",
    security: "SECURITY",
    dsa: "DSA",
    methodology: "METHODOLOGY",
    fundamentals: "FUNDAMENTALS",
    solid: "SOLID",
    "system-design": "SYSTEM-DESIGN",
    career: "CAREER",
    learning: "LEARNING",
    leadership: "LEADERSHIP",
};

export function getBlogTagPresentation(tag: string): BlogTagPresentation {
    const normalizedTag = tag.trim().toLowerCase();
    const text = Object.hasOwn(BLOG_TAG_LABELS, normalizedTag)
        ? BLOG_TAG_LABELS[normalizedTag as BlogTag]
        : normalizedTag.toUpperCase();

    return { text };
}
