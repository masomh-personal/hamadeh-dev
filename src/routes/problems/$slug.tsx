import { createFileRoute, notFound } from "@tanstack/react-router";
import { HiDocumentText } from "react-icons/hi";
import { BackButton } from "@/components/layout/BackButton";
import { PageContainer } from "@/components/layout/PageContainer";
import { RichMarkdownContent } from "@/components/markdown/RichMarkdownContent";
import { JsonLd } from "@/components/seo/JsonLd";
import { Badge } from "@/components/ui";
import { formatReadingTime } from "@/lib/reading-time";
import { absoluteUrl, AUTHOR_NAME, buildPageHead } from "@/lib/site";
import { hasProblemSlug, loadProblemDetailData } from "@/src/data/content";

export const Route = createFileRoute("/problems/$slug")({
    beforeLoad: ({ params }) => {
        if (!hasProblemSlug(params.slug)) {
            throw notFound();
        }
    },
    loader: async ({ params }) => {
        const data = await loadProblemDetailData(params.slug);
        if (!data) {
            throw notFound();
        }
        return data;
    },
    head: ({ loaderData }) => {
        if (!loaderData) {
            return {};
        }
        const { problem } = loaderData;
        return buildPageHead({
            title: problem.title,
            description: problem.excerpt,
            path: `/problems/${problem.slug}`,
            ogImage: `/problems/${problem.slug}/opengraph-image.png`,
            ogAlt: problem.title,
            ogType: "article",
        });
    },
    component: ProblemPostPage,
});

function ProblemPostPage(): React.ReactElement {
    const { problem, problemHtml, remainingHtml, wordCount } =
        Route.useLoaderData();
    const difficultyVariant = `leetcode-${problem.difficulty}` as const;

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "TechArticle",
        headline: problem.title,
        description: problem.excerpt,
        inLanguage: "en-US",
        wordCount,
        image: absoluteUrl(`/problems/${problem.slug}/opengraph-image.png`),
        proficiencyLevel: problem.difficulty,
        author: {
            "@type": "Person",
            name: AUTHOR_NAME,
            url: absoluteUrl("/"),
        },
        publisher: {
            "@type": "Person",
            name: AUTHOR_NAME,
            url: absoluteUrl("/"),
        },
        mainEntityOfPage: absoluteUrl(`/problems/${problem.slug}`),
        url: absoluteUrl(`/problems/${problem.slug}`),
    };

    return (
        <PageContainer>
            <JsonLd data={jsonLd} />
            <article className="surface-card radius-card card-chrome p-6 md:p-10">
                <header>
                    <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2">
                        <span className="text-content-subtle inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wide">
                            <HiDocumentText
                                aria-hidden="true"
                                className="h-4 w-4 shrink-0 text-primary"
                            />
                            <span>
                                {formatReadingTime(problem.readingTimeMinutes)}
                            </span>
                        </span>
                        <BackButton
                            href="/problems"
                            label="Back to Problems"
                            className="mt-3 basis-full justify-center px-4 sm:mt-0 sm:ml-auto sm:basis-auto sm:justify-start sm:px-3"
                        />
                    </div>

                    <div className="mt-4 pb-3">
                        <div className="grid gap-6 md:grid-cols-[3fr_1fr]">
                            <div>
                                <div className="inline-flex items-center gap-3">
                                    <h1 className="font-heading inline-block text-xl font-bold tracking-tight text-heading md:text-2xl">
                                        {problem.title}
                                    </h1>
                                    <Badge
                                        text={problem.difficulty}
                                        variant={difficultyVariant}
                                        size="sm"
                                    />
                                </div>
                                {problemHtml.length > 0 ? (
                                    <div className="problem-post-intro mt-3">
                                        <RichMarkdownContent
                                            html={problemHtml}
                                        />
                                    </div>
                                ) : null}
                            </div>
                            <div className="border-t border-surface-outline/60 pt-4 md:flex md:flex-col md:justify-center md:border-t-0 md:border-l md:pl-5 md:pt-0">
                                <div>
                                    <p className="text-content-subtle text-xs uppercase tracking-wide">
                                        Time Complexity
                                    </p>
                                    <p className="text-content mt-2 text-xl font-bold">
                                        {problem.timeComplexity}
                                    </p>
                                </div>
                                <div className="mt-5 border-t border-surface-outline/60 pt-5">
                                    <p className="text-content-subtle text-xs uppercase tracking-wide">
                                        Space Complexity
                                    </p>
                                    <p className="text-content mt-2 text-xl font-bold">
                                        {problem.spaceComplexity}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {remainingHtml.length > 0 ? (
                    <div className="problem-post-content">
                        <RichMarkdownContent html={remainingHtml} />
                    </div>
                ) : null}
            </article>
        </PageContainer>
    );
}
