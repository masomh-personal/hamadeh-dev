import { HiDocumentText } from "react-icons/hi";
import { BackButton } from "@/components/layout/BackButton";
import { Badge } from "@/components/ui";
import type { BlogPostSummary } from "@/lib/content/blog";
import { formatReadingTime } from "@/lib/reading-time";
import { cn } from "@/lib/utils";
import { getBlogTagPresentation } from "./blog-tags";

interface BlogPostHeaderProps {
    post: BlogPostSummary;
    headingAs?: "h1" | "h2" | "h3" | "h4";
    hideBackButtonOnDesktop?: boolean;
}

export function BlogPostHeader({
    post,
    headingAs = "h1",
    hideBackButtonOnDesktop = false,
}: BlogPostHeaderProps) {
    const { readingTimeMinutes, title, excerpt, tags = [] } = post;
    const Heading = headingAs;

    return (
        <header className="mb-8">
            <div className="text-content-muted font-mono mb-3 flex flex-wrap items-center gap-x-1.5 gap-y-2 text-xs uppercase tracking-wide">
                <HiDocumentText
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-primary"
                />
                <span>{formatReadingTime(readingTimeMinutes)}</span>
                <BackButton
                    href="/blog"
                    label="Back to Blog"
                    className={cn(
                        "mt-3 basis-full justify-center px-4 sm:mt-0 sm:ml-auto sm:basis-auto sm:justify-start sm:px-3",
                        hideBackButtonOnDesktop && "lg:hidden"
                    )}
                />
            </div>

            <Heading className="font-heading text-xl font-bold tracking-tight text-heading md:text-2xl lg:text-3xl">
                {title}
            </Heading>

            <p className="text-content-muted mt-3 max-w-3xl text-base leading-relaxed md:text-lg">
                {excerpt}
            </p>

            {tags.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2">
                    {tags.map((tag) => {
                        const {
                            text,
                            color,
                            bgColor,
                            lightColor,
                            lightBgColor,
                        } = getBlogTagPresentation(tag);

                        return (
                            <Badge
                                key={tag}
                                text={text}
                                size="sm"
                                isBlogTag
                                tagColor={color}
                                tagBackgroundColor={bgColor}
                                tagLightColor={lightColor}
                                tagLightBackgroundColor={lightBgColor}
                            />
                        );
                    })}
                </div>
            ) : null}

            <hr className="hairline-divider mt-6" />
        </header>
    );
}
