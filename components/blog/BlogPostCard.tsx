import { HiDocumentText } from "react-icons/hi";
import { ContentMetadata } from "@/components/ContentMetadata";
import { PostCard } from "@/components/ui/PostCard";
import type { BlogPostSummary } from "@/lib/content/blog";
import type { LeadPlacement } from "@/components/ui/PostCard";
import { getBlogTagPresentation } from "./blog-tags";

interface BlogPostCardProps {
    morphTitle?: boolean;
    post: BlogPostSummary;
    headingAs?: "h2" | "h3" | "h4";
    lead?: LeadPlacement;
}

export function BlogPostCard({
    post,
    headingAs,
    lead,
    morphTitle,
}: BlogPostCardProps) {
    const tags = post.tags ?? [];

    return (
        <PostCard
            morphTitle={morphTitle}
            href={`/blog/${post.slug}`}
            accent="violet"
            icon={
                <HiDocumentText
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-violet"
                />
            }
            readingTimeMinutes={post.readingTimeMinutes}
            title={post.title}
            excerpt={post.excerpt}
            headingAs={headingAs}
            lead={lead}
            footer={
                tags.length > 0 ? (
                    <ContentMetadata
                        label="Topics"
                        items={tags.map(
                            (tag) => getBlogTagPresentation(tag).text
                        )}
                    />
                ) : null
            }
        />
    );
}
