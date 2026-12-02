import type { BlogPost } from "@/lib/mdx";

export type PublishedBlogPost = Omit<BlogPost, "filePath">;
export type BlogPostSummary = Omit<PublishedBlogPost, "content">;

export function toBlogPostSummary({
    excerpt,
    featured,
    publishedAt,
    readingTimeMinutes,
    series,
    seriesOrder,
    slug,
    tags,
    title,
}: BlogPost | PublishedBlogPost): BlogPostSummary {
    return {
        excerpt,
        featured,
        publishedAt,
        readingTimeMinutes,
        series,
        seriesOrder,
        slug,
        tags,
        title,
    };
}
