import { BlogPostCard } from "@/components/blog/BlogPostCard";
import { BlogPostHeader } from "@/components/blog/BlogPostHeader";
import { getBlogTagPresentation } from "@/components/blog/blog-tags";
import { getDifficultyPresentation } from "@/components/problems/difficulty-filter";
import { FilterList, type FilterOption } from "@/components/ui";
import type { PublishedBlogPost } from "@/lib/content/blog";
import { ShowcaseHeader, ShowcaseStage } from "./ShowcaseStage";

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
            <ShowcaseHeader
                title="Blog"
                badge="Cards & Filters"
                description="Blog-specific components for list cards, URL-driven filter lists, and post headers including metadata states."
            />

            <div className="space-y-6">
                <ShowcaseStage title="BlogPostCard Examples">
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                        <BlogPostCard post={publishedBlogPost} headingAs="h4" />
                        <BlogPostCard post={secondaryBlogPost} headingAs="h4" />
                    </div>
                </ShowcaseStage>

                <ShowcaseStage title="FilterList · Responsive & Dot Marker Variants">
                    <div className="space-y-5">
                        <div>
                            <p className="text-content-muted mb-2.5 font-mono text-xs">
                                Responsive (pills below lg, stacked list with
                                counts at lg)
                            </p>
                            <FilterList
                                ariaLabel="Showcase topic filter"
                                options={showcaseTagOptions}
                                activeValue="dsa"
                                totalCount={30}
                                getHref={() => "/components"}
                            />
                        </div>
                        <div className="hairline-divider" />
                        <div>
                            <p className="text-content-muted mb-2.5 font-mono text-xs">
                                Row with dot markers
                            </p>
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
                    </div>
                </ShowcaseStage>

                <ShowcaseStage title="BlogPostHeader Examples">
                    <div className="space-y-6">
                        <div className="surface-card radius-card p-5">
                            <BlogPostHeader
                                post={publishedBlogPost}
                                headingAs="h4"
                            />
                        </div>
                        <div className="surface-card radius-card p-5">
                            <BlogPostHeader
                                post={secondaryBlogPost}
                                headingAs="h4"
                            />
                        </div>
                    </div>
                </ShowcaseStage>
            </div>
        </section>
    );
}
