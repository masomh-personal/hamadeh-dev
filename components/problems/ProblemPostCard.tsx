import { HiCode } from "react-icons/hi";
import { Badge } from "@/components/ui";
import { PostCard } from "@/components/ui/PostCard";
import type { ProblemSummary } from "@/lib/content/problems";
import { getProblemTagPresentation } from "./problem-tags";

interface ProblemPostCardProps {
    problem: ProblemSummary;
    headingAs?: "h2" | "h3";
}

export function ProblemPostCard({ problem, headingAs }: ProblemPostCardProps) {
    const difficultyVariant = `leetcode-${problem.difficulty}` as const;
    const tags = problem.tags ?? [];

    return (
        <PostCard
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
            titleClassName="md:min-h-[3.5rem]"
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
                    <div className="flex flex-wrap gap-x-2 gap-y-2.5">
                        {tags.map((tag) => {
                            const { text, color, bgColor } =
                                getProblemTagPresentation(tag);

                            return (
                                <Badge
                                    key={tag}
                                    text={text}
                                    size="sm"
                                    isBlogTag
                                    tagColor={color}
                                    tagBackgroundColor={bgColor}
                                />
                            );
                        })}
                    </div>
                ) : null
            }
        />
    );
}
