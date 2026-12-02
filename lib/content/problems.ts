import type { ProblemPost } from "@/lib/mdx";

export type PublishedProblemPost = Omit<ProblemPost, "filePath">;
export type ProblemSummary = Omit<PublishedProblemPost, "content">;

export function toProblemSummary({
    difficulty,
    excerpt,
    featured,
    publishedAt,
    readingTimeMinutes,
    slug,
    source,
    spaceComplexity,
    tags,
    timeComplexity,
    title,
}: ProblemPost | PublishedProblemPost): ProblemSummary {
    return {
        difficulty,
        excerpt,
        featured,
        publishedAt,
        readingTimeMinutes,
        slug,
        source,
        spaceComplexity,
        tags,
        timeComplexity,
        title,
    };
}
