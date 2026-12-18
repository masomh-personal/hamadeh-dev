import { createFileRoute, Link as RouterLink } from "@tanstack/react-router";
import { HiChevronRight, HiCube, HiUser } from "react-icons/hi";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageSection } from "@/components/layout/PageSection";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { ActionChip, Badge, Button } from "@/components/ui";
import { getActiveProjects } from "@/lib/projects";
import { formatReadingTime } from "@/lib/reading-time";
import {
    absoluteUrl,
    AUTHOR_NAME,
    buildPageHead,
    SITE_DESCRIPTION,
    SITE_NAME,
} from "@/lib/site";
import { loadHomePageData } from "@/src/data/content";

export const Route = createFileRoute("/")({
    loader: () => loadHomePageData(),
    head: () =>
        buildPageHead({
            title: `${SITE_NAME} | ${AUTHOR_NAME}`,
            description: SITE_DESCRIPTION,
            path: "/",
        }),
    component: HomePage,
});

function HomePage(): React.ReactElement {
    const { showcasePosts, showcaseProblems, totalPosts, totalProblems } =
        Route.useLoaderData();
    const featuredProjects = getActiveProjects();

    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebSite",
                name: SITE_NAME,
                url: absoluteUrl("/"),
            },
            {
                "@type": "Person",
                name: AUTHOR_NAME,
                url: absoluteUrl("/"),
                jobTitle: "Senior Software Engineer",
                sameAs: [
                    "https://www.linkedin.com/in/masomh/",
                    "https://github.com/masomh-personal",
                ],
            },
        ],
    };

    return (
        <PageContainer>
            <JsonLd data={jsonLd} />

            {/* Portfolio-first Hero */}
            <PageSection className="grid grid-cols-1 gap-8 md:grid-cols-[1fr_240px] md:items-center">
                <div>
                    <p className="animate-reveal mx-auto flex w-fit items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3 py-1 font-mono text-xs font-semibold text-primary md:mx-0">
                        <span
                            aria-hidden="true"
                            className="size-2 shrink-0 rounded-full bg-secondary"
                        />
                        Senior Software Engineer · Atlanta
                    </p>
                    <h1
                        className="animate-reveal mt-4 text-center text-[2.125rem] font-bold leading-[1.08] tracking-[-0.032em] text-balance text-heading sm:text-[2.75rem] md:text-left md:text-[3.125rem]"
                        style={{ animationDelay: "30ms" }}
                    >
                        Hi, I&apos;m Masom.
                        <span className="hero-luminous-text block">
                            I build reliable systems and TypeScript libraries.
                        </span>
                    </h1>
                    <p
                        className="animate-reveal text-content mt-4 max-w-2xl md:text-lg"
                        style={{ animationDelay: "60ms" }}
                    >
                        Full-stack engineer on the Commerce team at Stord. I
                        design maintainable web applications, ship
                        zero-dependency open-source TypeScript packages, and
                        write about architecture tradeoffs and CS fundamentals
                        in the open.
                    </p>
                    <div
                        className="animate-reveal mt-7 flex flex-wrap items-center justify-center gap-3 md:justify-start"
                        style={{ animationDelay: "90ms" }}
                    >
                        <Button href="/projects" size="md" icon={<HiCube />}>
                            Explore Projects
                        </Button>
                        <Button
                            href="/about"
                            size="md"
                            variant="outline"
                            icon={<HiUser />}
                        >
                            About Me
                        </Button>
                    </div>
                </div>

                <div
                    className="animate-reveal mx-auto w-full max-w-[220px]"
                    style={{ animationDelay: "70ms" }}
                >
                    <div className="portrait-bezel rounded-2xl">
                        <img
                            src="/images/avatar_prof.webp"
                            alt="Masom Hamadeh"
                            width={480}
                            height={480}
                            fetchPriority="high"
                            decoding="async"
                            className="h-auto w-full rounded-[15px] object-cover"
                        />
                    </div>
                </div>
            </PageSection>

            {/* Featured Projects */}
            {featuredProjects.length > 0 ? (
                <PageSection>
                    <p className="section-kicker mb-1">01 · Open Source</p>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="font-bold text-heading">
                            Featured Projects
                        </h2>
                        <ActionChip href="/projects" accent="primary">
                            All projects
                        </ActionChip>
                    </div>
                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                        {featuredProjects.map((project) => (
                            <ProjectCard
                                key={project.slug}
                                project={project}
                                headingAs="h3"
                                compact
                            />
                        ))}
                    </div>
                </PageSection>
            ) : null}

            {/* Recent Writing — Editorial Row List */}
            {showcasePosts.length > 0 ? (
                <PageSection>
                    <p className="section-kicker mb-1">02 · Notebook</p>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="font-bold text-heading">
                            Recent Writing
                        </h2>
                        <ActionChip href="/blog" accent="neutral">
                            View all {totalPosts} posts
                        </ActionChip>
                    </div>
                    <ul className="mt-4 divide-y divide-(--border) border-y border-(--border)">
                        {showcasePosts.map((post) => (
                            <li key={post.slug}>
                                <RouterLink
                                    to="/blog/$slug"
                                    params={{ slug: post.slug }}
                                    className="editorial-row group -mx-3 flex items-center justify-between gap-4 rounded-lg px-3 py-4 transition-colors hover:bg-(--surface-overlay) focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60"
                                >
                                    <div className="min-w-0">
                                        <h3 className="font-heading text-base font-semibold text-heading transition-colors group-hover:text-primary sm:text-lg">
                                            {post.title}
                                        </h3>
                                        <p className="text-content-muted mt-0.5 line-clamp-1 text-sm">
                                            {post.excerpt}
                                        </p>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-3">
                                        <span className="hidden font-mono text-xs uppercase tracking-wide text-content-muted sm:inline">
                                            {formatReadingTime(
                                                post.readingTimeMinutes
                                            )}
                                        </span>
                                        <HiChevronRight
                                            aria-hidden="true"
                                            className="h-4 w-4 text-content-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary motion-reduce:transform-none"
                                        />
                                    </div>
                                </RouterLink>
                            </li>
                        ))}
                    </ul>
                </PageSection>
            ) : null}

            {/* Recent Coding Practice — Editorial Row List */}
            {showcaseProblems.length > 0 ? (
                <PageSection>
                    <p className="section-kicker mb-1">03 · Practice</p>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="font-bold text-heading">
                            Recent Coding Practice
                        </h2>
                        <ActionChip href="/practice" accent="neutral">
                            View all {totalProblems} entries
                        </ActionChip>
                    </div>
                    <ul className="mt-4 divide-y divide-(--border) border-y border-(--border)">
                        {showcaseProblems.map((problem) => {
                            const difficultyVariant =
                                `leetcode-${problem.difficulty}` as const;

                            return (
                                <li key={problem.slug}>
                                    <RouterLink
                                        to="/practice/$slug"
                                        params={{ slug: problem.slug }}
                                        className="editorial-row group -mx-3 flex items-center justify-between gap-4 rounded-lg px-3 py-4 transition-colors hover:bg-(--surface-overlay) focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60"
                                    >
                                        <div className="min-w-0">
                                            <h3 className="font-heading text-base font-semibold text-heading transition-colors group-hover:text-primary sm:text-lg">
                                                {problem.title}
                                            </h3>
                                            <p className="text-content-muted mt-0.5 line-clamp-1 text-sm">
                                                {problem.excerpt}
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-3">
                                            <Badge
                                                text={problem.difficulty}
                                                variant={difficultyVariant}
                                                size="sm"
                                            />
                                            <HiChevronRight
                                                aria-hidden="true"
                                                className="h-4 w-4 text-content-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary motion-reduce:transform-none"
                                            />
                                        </div>
                                    </RouterLink>
                                </li>
                            );
                        })}
                    </ul>
                </PageSection>
            ) : null}

            {/* Concise About Strip */}
            <PageSection>
                <div className="surface-card card-top-rim radius-card p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
                        <div className="max-w-2xl">
                            <h2 className="font-bold text-heading">About</h2>
                            <p className="text-content mt-2.5 text-sm leading-relaxed sm:text-base">
                                I&apos;m a Senior Software Engineer at Stord
                                focused on full-stack TypeScript systems, clean
                                API contracts, and shipping software that holds
                                up over time. My background spans a B.S. in
                                Computer Science, an M.S. in Information
                                Systems, and an in-progress M.S. in Software
                                Engineering.
                            </p>
                        </div>
                        <ActionChip
                            href="/about"
                            accent="primary"
                            className="w-fit shrink-0"
                        >
                            More about me
                        </ActionChip>
                    </div>
                </div>
            </PageSection>
        </PageContainer>
    );
}
