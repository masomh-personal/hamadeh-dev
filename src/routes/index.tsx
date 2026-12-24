import { createFileRoute, Link as RouterLink } from "@tanstack/react-router";
import { HiChevronRight, HiCube, HiStar, HiUser } from "react-icons/hi";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageSection } from "@/components/layout/PageSection";
import { sections, type SiteSection } from "@/components/layout/sections";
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

function SectionHeading({
    section,
    title,
    action,
    mobileAction = action,
}: {
    section: Exclude<SiteSection, "components">;
    title: React.ReactNode;
    action?: string;
    /** Shorter label that keeps the link beside the heading on narrow screens */
    mobileAction?: string;
}): React.ReactElement {
    const { icon, accent } = sections[section];
    const Icon = section === "projects" ? HiStar : icon;
    return (
        <div
            className="section-tone flex flex-wrap items-center gap-3"
            data-accent={accent}
        >
            <h2 className="flex items-center gap-3 font-extrabold text-heading">
                <span className="section-icon" aria-hidden="true">
                    <Icon className="size-5" />
                </span>
                {title}
            </h2>
            {action && (
                <>
                    <span
                        className="hairline-divider hidden flex-1 sm:block"
                        aria-hidden="true"
                    />
                    <ActionChip href={`/${section}`} accent={accent}>
                        <span className="sm:hidden">{mobileAction}</span>
                        <span className="hidden sm:inline">{action}</span>
                    </ActionChip>
                </>
            )}
        </div>
    );
}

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
            <PageSection className="mb-14 grid grid-cols-1 gap-8 md:mb-20 md:grid-cols-[1fr_240px] md:items-center">
                <div>
                    <p className="animate-reveal mx-auto flex w-fit items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3 py-1 font-mono text-xs font-semibold text-primary md:mx-0">
                        <span
                            aria-hidden="true"
                            className="size-2 shrink-0 rounded-full bg-secondary"
                        />
                        Senior Software Engineer · Atlanta
                    </p>
                    <h1
                        className="animate-reveal mt-4 text-center text-[2.125rem] font-black leading-[1.08] tracking-[-0.032em] text-balance text-heading sm:text-[2.75rem] md:text-left md:text-[3.125rem]"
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
                            className="border-tertiary/35 bg-tertiary/10 text-tertiary hover:border-tertiary/70 hover:bg-tertiary/16 hover:text-tertiary focus-visible:ring-tertiary/70"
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
                    <SectionHeading
                        section="projects"
                        title="Featured Projects"
                        action="All projects"
                    />
                    <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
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

            {/* Featured Writing */}
            {showcasePosts.length > 0 ? (
                <PageSection
                    className="section-tone scroll-reveal"
                    data-accent={sections.blog.accent}
                >
                    <SectionHeading
                        section="blog"
                        title="Featured Writing"
                        action={`View all ${totalPosts} posts`}
                        mobileAction="All posts"
                    />
                    <ul className="mt-5 divide-y divide-(--border) border-y border-(--border)">
                        {showcasePosts.map((post) => (
                            <li key={post.slug}>
                                <RouterLink
                                    to="/blog/$slug"
                                    params={{ slug: post.slug }}
                                    className="editorial-row group -mx-3 flex items-center justify-between gap-4 rounded-lg px-3 py-4 transition-colors hover:bg-(--surface-overlay) focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60"
                                >
                                    <div className="min-w-0">
                                        <h3 className="font-heading text-base font-bold text-heading transition-colors group-hover:text-(--section-color) sm:text-lg">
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
                                            className="h-4 w-4 text-content-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-(--section-color) motion-reduce:transform-none"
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
                <PageSection
                    className="section-tone scroll-reveal"
                    data-accent={sections.practice.accent}
                >
                    <SectionHeading
                        section="practice"
                        title={
                            <span>
                                <span className="hidden sm:inline">
                                    Recent{" "}
                                </span>
                                Coding Practice
                            </span>
                        }
                        action={`View all ${totalProblems} entries`}
                        mobileAction="All entries"
                    />
                    <ul className="mt-5 divide-y divide-(--border) border-y border-(--border)">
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
                                            <h3 className="font-heading text-base font-bold text-heading transition-colors group-hover:text-(--section-color) sm:text-lg">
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
                                                className="h-4 w-4 text-content-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-(--section-color) motion-reduce:transform-none"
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
            <PageSection className="scroll-reveal">
                <div
                    className="surface-card card-chrome card-top-rim radius-card p-5 sm:p-6"
                    data-accent={sections.about.accent}
                >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <SectionHeading section="about" title="About" />
                        <ActionChip
                            href="/about"
                            accent={sections.about.accent}
                        >
                            More about me
                        </ActionChip>
                    </div>
                    <p className="text-content mt-3 text-sm leading-relaxed sm:text-base">
                        I’m Masom, a Senior Software Engineer at Stord based in
                        Atlanta. I love building software, leading teams and
                        figuring out which problems are actually worth solving.
                        Outside of work, I build open-source TypeScript
                        libraries, write about engineering and pursue my M.S. in
                        Software Engineering. My mom always told me to never
                        stop learning. I’ve taken that pretty seriously.
                    </p>
                </div>
            </PageSection>
        </PageContainer>
    );
}
