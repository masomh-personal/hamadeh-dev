import { BlogPostCard } from "@/components/blog/BlogPostCard";
import { BlogPostHeader } from "@/components/blog/BlogPostHeader";
import { getBlogTagPresentation } from "@/components/blog/blog-tags";
import { getDifficultyPresentation } from "@/components/problems/difficulty-filter";
import { FilterList, type FilterOption } from "@/components/ui";
import type { PublishedBlogPost } from "@/lib/content/blog";

type ShowcaseBlogPost = PublishedBlogPost;

const publishedBlogPost: ShowcaseBlogPost = {
    title: "Building the Blog Foundation (Markdown + Syntax Highlighting)",
    slug: "solid-srp-ai-era-part-1",
    readingTimeMinutes: 5,
    excerpt:
        "How I designed a clean blog architecture with Markdown-first content, server-side syntax highlighting, and room to scale.",
    tags: ["engineering", "nextjs", "markdown"],
    content: "Sample markdown content for component showcase.",
};

const secondaryBlogPost: ShowcaseBlogPost = {
    title: "Async Patterns in Modern TypeScript Services",
    slug: "timeouts-rate-limits-and-circuit-breakers",
    readingTimeMinutes: 4,
    excerpt:
        "Article exploring cancellation, timeouts, and error boundaries in async workflows.",
    tags: ["typescript", "backend", "async"],
    content: "Secondary showcase content.",
};

const showcaseTagOptions: FilterOption[] = [
    ["dsa", 6],
    ["system-design", 6],
    ["typescript", 6],
    ["solid", 5],
].map(([tag, count]) => {
    const { text, color, bgColor } = getBlogTagPresentation(String(tag));
    return {
        value: String(tag),
        label: text,
        color,
        bgColor,
        count: Number(count),
    };
});

const showcaseDifficultyOptions: FilterOption[] = (
    [
        ["easy", 14],
        ["medium", 6],
        ["hard", 2],
    ] as const
).map(([difficulty, count]) => ({
    value: difficulty,
    count,
    ...getDifficultyPresentation(difficulty),
}));

export function BlogShowcase() {
    return (
        <section>
            <h2 className="font-bold text-heading">Blog</h2>
            <p className="text-content-muted mb-4">
                Blog-specific components for list cards and post headers,
                including metadata states.
            </p>

            <div className="space-y-8">
                <div>
                    <h3 className="text-content-subtle mb-3 border-t border-surface-outline/40 pt-4 font-mono text-sm">
                        BlogPostCard examples
                    </h3>
                    <div className="grid gap-4 lg:grid-cols-2">
                        <BlogPostCard post={publishedBlogPost} headingAs="h4" />
                        <BlogPostCard post={secondaryBlogPost} headingAs="h4" />
                    </div>
                </div>

                <div>
                    <h3 className="text-content-subtle mb-3 border-t border-surface-outline/40 pt-4 font-mono text-sm">
                        FilterList, responsive (pills below lg, list with counts
                        at lg)
                    </h3>
                    <FilterList
                        ariaLabel="Showcase topic filter"
                        options={showcaseTagOptions}
                        activeValue="dsa"
                        totalCount={30}
                        getHref={() => "/components"}
                    />
                </div>

                <div>
                    <h3 className="text-content-subtle mb-3 border-t border-surface-outline/40 pt-4 font-mono text-sm">
                        FilterList, row with dot markers
                    </h3>
                    <FilterList
                        ariaLabel="Showcase difficulty filter"
                        orientation="row"
                        marker="dot"
                        options={showcaseDifficultyOptions}
                        activeValue="medium"
                        totalCount={22}
                        getHref={() => "/components"}
                    />
                </div>

                <div>
                    <h3 className="text-content-subtle mb-3 border-t border-surface-outline/40 pt-4 font-mono text-sm">
                        BlogPostHeader examples
                    </h3>
                    <div className="space-y-4">
                        <BlogPostHeader
                            post={publishedBlogPost}
                            headingAs="h4"
                        />
                        <BlogPostHeader
                            post={secondaryBlogPost}
                            headingAs="h4"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
