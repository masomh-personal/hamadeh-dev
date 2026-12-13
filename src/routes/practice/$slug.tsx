import { createFileRoute, notFound } from "@tanstack/react-router";
import { HiCode } from "react-icons/hi";
import { BackButton } from "@/components/layout/BackButton";
import { PageContainer } from "@/components/layout/PageContainer";
import { ReadingProgressBar } from "@/components/layout/ReadingProgressBar";
import { RichMarkdownContent } from "@/components/markdown/RichMarkdownContent";
import {
    MobileTableOfContents,
    TableOfContents,
} from "@/components/markdown/TableOfContents";
import { getProblemTagPresentation } from "@/components/problems/problem-tags";
import { SidebarProjectPromo } from "@/components/projects/SidebarProjectPromo";
import { JsonLd } from "@/components/seo/JsonLd";
import { Badge } from "@/components/ui";
import { formatReadingTime } from "@/lib/reading-time";
import { absoluteUrl, AUTHOR_NAME, buildPageHead } from "@/lib/site";
import { cn } from "@/lib/utils";
import { hasProblemSlug, loadProblemDetailData } from "@/src/data/content";

export const Route = createFileRoute("/practice/$slug")({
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
            path: `/practice/${problem.slug}`,
            ogImage: `/practice/${problem.slug}/opengraph-image.png`,
            ogAlt: problem.title,
            ogType: "article",
        });
    },
    component: PracticeDetailPage,
});

function PracticeDetailPage(): React.ReactElement {
    const { problem, problemHtml, remainingHtml, headings, wordCount } =
        Route.useLoaderData();
    const difficultyVariant = `leetcode-${problem.difficulty}` as const;
    const tags = problem.tags ?? [];
    const hasSidebar = headings.length >= 2;

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "TechArticle",
        headline: problem.title,
        description: problem.excerpt,
        ...(problem.publishedAt ? { datePublished: problem.publishedAt } : {}),
        inLanguage: "en-US",
        wordCount,
        image: absoluteUrl(`/practice/${problem.slug}/opengraph-image.png`),
        proficiencyLevel: problem.difficulty,
        keywords: tags.length > 0 ? tags.join(", ") : undefined,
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
        mainEntityOfPage: absoluteUrl(`/practice/${problem.slug}`),
        url: absoluteUrl(`/practice/${problem.slug}`),
    };

    const sidebarHeader = (
        <div className="mb-4">
            <BackButton
                href="/practice"
                label="Back to Coding Practice"
                accent="secondary"
                className="w-full justify-center"
            />
            <div className="hairline-divider mt-4" />
        </div>
    );

    return (
        <PageContainer className={hasSidebar ? "max-w-[78rem]" : undefined}>
            <ReadingProgressBar variant="secondary" />
            <JsonLd data={jsonLd} />
            <div
                className={
                    hasSidebar
                        ? "lg:grid lg:grid-cols-[minmax(0,1fr)_230px] lg:items-start lg:gap-8"
                        : undefined
                }
            >
                <article
                    data-accent="secondary"
                    className="surface-card radius-card card-chrome accent-bar-static min-w-0 p-6 pl-7 md:p-10 md:pl-11"
                >
                    <header>
                        <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2">
                            <span className="text-content-muted inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wide">
                                <HiCode
                                    aria-hidden="true"
                                    className="h-4 w-4 shrink-0 text-secondary"
                                />
                                <span>
                                    {formatReadingTime(
                                        problem.readingTimeMinutes
                                    )}
                                </span>
                            </span>
                            <BackButton
                                href="/practice"
                                label="Back to Coding Practice"
                                accent="secondary"
                                className={cn(
                                    "mt-3 basis-full justify-center px-4 sm:mt-0 sm:ml-auto sm:basis-auto sm:justify-start sm:px-3",
                                    hasSidebar && "lg:hidden"
                                )}
                            />
                        </div>

                        <div className="mt-4 pb-3">
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-[3fr_1fr]">
                                <div>
                                    <div className="inline-flex flex-wrap items-center gap-3">
                                        <h1 className="font-heading inline-block text-xl font-bold tracking-tight text-heading md:text-2xl">
                                            {problem.title}
                                        </h1>
                                        <Badge
                                            text={problem.difficulty}
                                            variant={difficultyVariant}
                                            size="sm"
                                        />
                                    </div>
                                    {tags.length > 0 ? (
                                        <div className="mt-3 flex flex-wrap gap-2">
                                            {tags.map((tag) => {
                                                const {
                                                    text,
                                                    color,
                                                    bgColor,
                                                    lightColor,
                                                    lightBgColor,
                                                } =
                                                    getProblemTagPresentation(
                                                        tag
                                                    );
                                                return (
                                                    <Badge
                                                        key={tag}
                                                        text={text}
                                                        size="sm"
                                                        isBlogTag
                                                        tagColor={color}
                                                        tagBackgroundColor={
                                                            bgColor
                                                        }
                                                        tagLightColor={
                                                            lightColor
                                                        }
                                                        tagLightBackgroundColor={
                                                            lightBgColor
                                                        }
                                                    />
                                                );
                                            })}
                                        </div>
                                    ) : null}
                                    {problemHtml.length > 0 ? (
                                        <div className="problem-post-intro mt-3">
                                            <RichMarkdownContent
                                                html={problemHtml}
                                            />
                                        </div>
                                    ) : null}
                                </div>
                                <div className="space-y-3 border-t border-(--border) pt-4 md:flex md:flex-col md:justify-center md:border-t-0 md:border-l md:pl-5 md:pt-0">
                                    <div className="rounded-lg border border-(--border) bg-surface-elevated p-3.5 shadow-[inset_0_1px_0_var(--specular-top)]">
                                        <p className="text-content-muted flex items-center gap-1.5 font-mono text-[0.7rem] uppercase tracking-wider">
                                            <span
                                                aria-hidden="true"
                                                className="h-1.5 w-1.5 rounded-full bg-primary"
                                            />
                                            Time Complexity
                                        </p>
                                        <p className="text-heading mt-1.5 font-mono text-lg font-bold">
                                            {problem.timeComplexity}
                                        </p>
                                    </div>
                                    <div className="rounded-lg border border-(--border) bg-surface-elevated p-3.5 shadow-[inset_0_1px_0_var(--specular-top)]">
                                        <p className="text-content-muted flex items-center gap-1.5 font-mono text-[0.7rem] uppercase tracking-wider">
                                            <span
                                                aria-hidden="true"
                                                className="h-1.5 w-1.5 rounded-full bg-secondary"
                                            />
                                            Space Complexity
                                        </p>
                                        <p className="text-heading mt-1.5 font-mono text-lg font-bold">
                                            {problem.spaceComplexity}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </header>

                    <MobileTableOfContents
                        headings={headings}
                        accent="secondary"
                    />

                    {remainingHtml.length > 0 ? (
                        <div className="problem-post-content">
                            <RichMarkdownContent html={remainingHtml} />
                        </div>
                    ) : null}
                </article>

                {hasSidebar ? (
                    <TableOfContents
                        headings={headings}
                        accent="secondary"
                        header={sidebarHeader}
                        footer={<SidebarProjectPromo accent="secondary" />}
                    />
                ) : null}
            </div>
        </PageContainer>
    );
}
