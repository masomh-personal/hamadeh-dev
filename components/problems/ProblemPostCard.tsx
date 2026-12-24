import { HiCode } from "react-icons/hi";
import { ContentMetadata } from "@/components/ContentMetadata";
import { Badge } from "@/components/ui";
import { PostCard } from "@/components/ui/PostCard";
import type { ProblemSummary } from "@/lib/content/problems";
import { getProblemTagPresentation } from "./problem-tags";

interface ProblemPostCardProps {
    morphTitle?: boolean;
    problem: ProblemSummary;
    headingAs?: "h2" | "h3";
}

export function ProblemPostCard({
    problem,
    headingAs,
    morphTitle,
}: ProblemPostCardProps) {
    const difficultyVariant = `leetcode-${problem.difficulty}` as const;
    const tags = problem.tags ?? [];

    return (
        <PostCard
            morphTitle={morphTitle}
            href={`/practice/${problem.slug}`}
            accent="secondary"
            icon={
                <HiCode
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-secondary"
                />
            }
            readingTimeMinutes={problem.readingTimeMinutes}
            title={problem.title}
            excerpt={problem.excerpt}
            headingAs={headingAs}
            headerTrailing={
                <Badge
                    text={problem.difficulty}
                    variant={difficultyVariant}
                    size="sm"
                />
            }
            footer={
                tags.length > 0 ? (
                    <ContentMetadata
                        label="Topics"
                        items={tags.map(
                            (tag) => getProblemTagPresentation(tag).text
                        )}
                    />
                ) : null
            }
        />
    );
}
