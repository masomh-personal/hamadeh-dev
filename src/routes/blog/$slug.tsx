import {
    createFileRoute,
    Link as RouterLink,
    notFound,
} from "@tanstack/react-router";
import { HiArrowLeft, HiArrowRight } from "react-icons/hi";
import { BlogPostCard } from "@/components/blog/BlogPostCard";
import { BlogPostHeader } from "@/components/blog/BlogPostHeader";
import { BackButton } from "@/components/layout/BackButton";
import { PageContainer } from "@/components/layout/PageContainer";
import { ReadingProgressBar } from "@/components/layout/ReadingProgressBar";
import { RichMarkdownContent } from "@/components/markdown/RichMarkdownContent";
import {
    MobileTableOfContents,
    TableOfContents,
} from "@/components/markdown/TableOfContents";
import { SidebarProjectPromo } from "@/components/projects/SidebarProjectPromo";
import { JsonLd } from "@/components/seo/JsonLd";
import { handleCardSpotlightMove } from "@/components/ui/component-utils";
import { absoluteUrl, AUTHOR_NAME, buildPageHead } from "@/lib/site";
import { hasBlogSlug, loadBlogDetailData } from "@/src/data/content";

export const Route = createFileRoute("/blog/$slug")({
    beforeLoad: ({ params }) => {
        if (!hasBlogSlug(params.slug)) {
            throw notFound();
        }
    },
    loader: async ({ params }) => {
        const data = await loadBlogDetailData(params.slug);
        if (!data) {
            throw notFound();
        }
        return data;
    },
    head: ({ loaderData }) => {
        if (!loaderData) {
            return {};
        }
        const { post } = loaderData;
        return buildPageHead({
            title: post.title,
            description: post.excerpt,
            path: `/blog/${post.slug}`,
            ogImage: `/blog/${post.slug}/opengraph-image.png`,
            ogAlt: post.title,
            ogType: "article",
        });
    },
    component: BlogPostPage,
});

function formatSeriesLinkLabel(title: string, partNumber: number): string {
    const colonIndex = title.indexOf(": ");
    const subtitle =
        colonIndex !== -1 ? title.slice(colonIndex + 2).trim() : title;
    return `Part ${partNumber}: ${subtitle}`;
}

function BlogPostPage(): React.ReactElement {
    const { post, html, headings, wordCount, seriesNav, relatedPosts } =
        Route.useLoaderData();
    const hasSidebar = headings.length >= 2 || seriesNav !== null;

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        description: post.excerpt,
        ...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
        inLanguage: "en-US",
        wordCount,
        image: absoluteUrl(`/blog/${post.slug}/opengraph-image.png`),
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
        mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
        url: absoluteUrl(`/blog/${post.slug}`),
        keywords: post.tags,
    };

    const seriesOverviewCard = seriesNav ? (
        <section
            aria-label="Series overview"
            className="surface-card mt-5 rounded-xl p-4"
        >
            <p className="font-mono text-[0.65rem] font-bold uppercase tracking-widest text-primary">
                Series · Part {seriesNav.currentIndex + 1} of {seriesNav.total}
            </p>
            <p className="font-heading mt-1 text-sm font-bold text-heading">
                {seriesNav.series}
            </p>
            <div className="mt-3 space-y-1.5 border-t border-(--border-subtle) pt-3">
                {seriesNav.previous ? (
                    <RouterLink
                        to="/blog/$slug"
                        params={{ slug: seriesNav.previous.slug }}
                        title={seriesNav.previous.title}
                        className="group flex min-h-6 items-center gap-1.5 text-xs text-content-muted transition-colors hover:text-primary focus-visible:rounded-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60"
                    >
                        <HiArrowLeft
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:-translate-x-0.5 motion-reduce:transform-none"
                        />
                        <span className="truncate">
                            {formatSeriesLinkLabel(
                                seriesNav.previous.title,
                                seriesNav.currentIndex
                            )}
                        </span>
                    </RouterLink>
                ) : null}
                {seriesNav.next ? (
                    <RouterLink
                        to="/blog/$slug"
                        params={{ slug: seriesNav.next.slug }}
                        title={seriesNav.next.title}
                        className="group flex min-h-6 items-center gap-1.5 text-xs text-content-muted transition-colors hover:text-primary focus-visible:rounded-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60"
                    >
                        <HiArrowRight
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none"
                        />
                        <span className="truncate">
                            {formatSeriesLinkLabel(
                                seriesNav.next.title,
                                seriesNav.currentIndex + 2
                            )}
                        </span>
                    </RouterLink>
                ) : null}
            </div>
        </section>
    ) : null;

    const sidebarHeader = (
        <div className="mb-4">
            <BackButton
                href="/blog"
                label="Back to Blog"
                className="w-full justify-center"
            />
            <div className="hairline-divider mt-4" />
        </div>
    );

    return (
        <PageContainer className={hasSidebar ? "max-w-[78rem]" : undefined}>
            <ReadingProgressBar />
            <JsonLd data={jsonLd} />

            <div
                className={
                    hasSidebar
                        ? "lg:grid lg:grid-cols-[minmax(0,1fr)_230px] lg:items-start lg:gap-8"
                        : undefined
                }
            >
                <div className="min-w-0">
                    <article
                        data-accent="primary"
                        className="surface-card radius-card card-chrome accent-bar-static p-6 pl-7 md:p-10 md:pl-11"
                    >
                        <BlogPostHeader
                            post={post}
                            hideBackButtonOnDesktop={hasSidebar}
                        />
                        <MobileTableOfContents
                            headings={headings}
                            accent="primary"
                        />
                        <RichMarkdownContent html={html} />
                    </article>

                    {seriesNav ? (
                        <nav
                            aria-label={`${seriesNav.series} series navigation`}
                            className="surface-card radius-card mt-6 p-5 md:p-6"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-content-muted font-mono text-xs uppercase tracking-widest">
                                    Series: {seriesNav.series} · Part{" "}
                                    {seriesNav.currentIndex + 1} of{" "}
                                    {seriesNav.total}
                                </p>
                                <div
                                    aria-hidden="true"
                                    className="flex items-center gap-1"
                                >
                                    {Array.from(
                                        { length: seriesNav.total },
                                        (_, index) => (
                                            <span
                                                key={index}
                                                className={
                                                    index ===
                                                    seriesNav.currentIndex
                                                        ? "h-1.5 w-6 rounded-full bg-primary"
                                                        : index <
                                                            seriesNav.currentIndex
                                                          ? "h-1.5 w-4 rounded-full bg-primary/45"
                                                          : "h-1.5 w-4 rounded-full bg-(--border)"
                                                }
                                            />
                                        )
                                    )}
                                </div>
                            </div>

                            {seriesNav.previous && seriesNav.next ? (
                                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <RouterLink
                                        to="/blog/$slug"
                                        params={{
                                            slug: seriesNav.previous.slug,
                                        }}
                                        data-accent="primary"
                                        onPointerMove={handleCardSpotlightMove}
                                        className="surface-card card-chrome card-hover accent-bar-hover group flex flex-col rounded-lg p-3.5"
                                    >
                                        <span className="text-content-muted inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wide">
                                            <HiArrowLeft
                                                aria-hidden="true"
                                                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5 motion-reduce:transform-none"
                                            />
                                            Previous
                                        </span>
                                        <span className="font-heading mt-1 text-sm font-semibold text-heading transition-colors duration-150 group-hover:text-primary">
                                            {seriesNav.previous.title}
                                        </span>
                                    </RouterLink>
                                    <RouterLink
                                        to="/blog/$slug"
                                        params={{ slug: seriesNav.next.slug }}
                                        data-accent="primary"
                                        onPointerMove={handleCardSpotlightMove}
                                        className="surface-card card-chrome card-hover group flex flex-col rounded-lg p-3.5 text-right"
                                    >
                                        <span className="text-content-muted inline-flex items-center justify-end gap-1.5 font-mono text-xs uppercase tracking-wide">
                                            Next
                                            <HiArrowRight
                                                aria-hidden="true"
                                                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none"
                                            />
                                        </span>
                                        <span className="font-heading mt-1 text-sm font-semibold text-heading transition-colors duration-150 group-hover:text-primary">
                                            {seriesNav.next.title}
                                        </span>
                                    </RouterLink>
                                </div>
                            ) : seriesNav.next ? (
                                <div className="mt-4">
                                    <RouterLink
                                        to="/blog/$slug"
                                        params={{ slug: seriesNav.next.slug }}
                                        data-accent="primary"
                                        onPointerMove={handleCardSpotlightMove}
                                        className="surface-card card-chrome card-hover group flex items-center justify-between gap-4 rounded-lg p-4"
                                    >
                                        <div className="min-w-0">
                                            <span className="text-content-muted font-mono text-xs uppercase tracking-wide">
                                                Up Next · Part{" "}
                                                {seriesNav.currentIndex + 2}
                                            </span>
                                            <p className="font-heading mt-1 text-sm font-semibold text-heading transition-colors duration-150 group-hover:text-primary">
                                                {seriesNav.next.title}
                                            </p>
                                        </div>
                                        <HiArrowRight
                                            aria-hidden="true"
                                            className="h-4 w-4 shrink-0 text-primary transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none"
                                        />
                                    </RouterLink>
                                </div>
                            ) : seriesNav.previous ? (
                                <div className="mt-4">
                                    <RouterLink
                                        to="/blog/$slug"
                                        params={{
                                            slug: seriesNav.previous.slug,
                                        }}
                                        data-accent="primary"
                                        onPointerMove={handleCardSpotlightMove}
                                        className="surface-card card-chrome card-hover group flex items-center justify-between gap-4 rounded-lg p-4"
                                    >
                                        <HiArrowLeft
                                            aria-hidden="true"
                                            className="h-4 w-4 shrink-0 text-primary transition-transform duration-150 group-hover:-translate-x-0.5 motion-reduce:transform-none"
                                        />
                                        <div className="min-w-0 text-right">
                                            <span className="text-content-muted font-mono text-xs uppercase tracking-wide">
                                                Previous · Part{" "}
                                                {seriesNav.currentIndex}
                                            </span>
                                            <p className="font-heading mt-1 text-sm font-semibold text-heading transition-colors duration-150 group-hover:text-primary">
                                                {seriesNav.previous.title}
                                            </p>
                                        </div>
                                    </RouterLink>
                                </div>
                            ) : null}
                        </nav>
                    ) : null}
                </div>

                {hasSidebar ? (
                    <TableOfContents
                        headings={headings}
                        accent="primary"
                        header={sidebarHeader}
                        footer={
                            <>
                                {seriesOverviewCard}
                                <SidebarProjectPromo accent="primary" />
                            </>
                        }
                    />
                ) : null}
            </div>

            {relatedPosts.length > 0 ? (
                <section aria-label="Related posts" className="mt-8">
                    <h2 className="font-bold text-heading">Related Posts</h2>
                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                        {relatedPosts.map((related) => (
                            <BlogPostCard
                                key={related.slug}
                                post={related}
                                headingAs="h3"
                            />
                        ))}
                    </div>
                </section>
            ) : null}
        </PageContainer>
    );
}
