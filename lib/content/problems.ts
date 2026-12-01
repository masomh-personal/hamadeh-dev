import type { ProblemPost } from "@/lib/mdx";

export type PublishedProblemPost = Omit<ProblemPost, "filePath">;
export type ProblemSummary = Omit<PublishedProblemPost, "content">;

export function toProblemSummary({
    difficulty,
    excerpt,
    featured,
    readingTimeMinutes,
    slug,
    source,
    spaceComplexity,
    timeComplexity,
    title,
}: ProblemPost | PublishedProblemPost): ProblemSummary {
    return {
        difficulty,
        excerpt,
        featured,
        readingTimeMinutes,
        slug,
        source,
        spaceComplexity,
        timeComplexity,
        title,
    };
}
