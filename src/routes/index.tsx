import { createFileRoute } from "@tanstack/react-router";
import {
    HiArrowRight,
    HiCode,
    HiCollection,
    HiDocumentText,
    HiUser,
} from "react-icons/hi";
import { BlogPostCard } from "@/components/blog/BlogPostCard";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageSection } from "@/components/layout/PageSection";
import { ProblemPostCard } from "@/components/problems/ProblemPostCard";
import { Button, Card } from "@/components/ui";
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
    head: () => {
        const pageHead = buildPageHead({
            title: `${SITE_NAME} | ${AUTHOR_NAME}`,
            description: SITE_DESCRIPTION,
            path: "/",
        });
        return {
            ...pageHead,
            links: [
                ...pageHead.links,
                {
                    rel: "preload",
                    as: "image",
                    href: "/images/avatar_prof.webp",
                    fetchPriority: "high",
                },
            ],
        };
    },
    component: HomePage,
});

function HomePage(): React.ReactElement {
    const { showcasePosts, showcaseProblems, totalPosts, totalProblems } =
        Route.useLoaderData();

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
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
                }}
            />

            <PageSection className="grid gap-8 md:grid-cols-[1fr_260px] md:items-center">
                <div>
                    <h1 className="text-center font-bold leading-tight text-white md:text-left">
                        Hi! I&apos;m Masom.
                        <br />I love building thoughtful software.
                    </h1>
                    <p className="text-content mt-4 max-w-2xl md:text-lg">
                        This is my personal portfolio and engineering site. I
                        use it to write about software design, share technical
                        decisions, document what I&apos;m building and learning,
                        and work through coding problems with depth and honesty.
                        It&apos;s where I practice the craft in the open.
                    </p>
                    <div className="mt-7 flex flex-wrap items-center justify-center gap-3 md:justify-start">
                        <Button
                            href="/blog"
                            size="md"
                            icon={<HiDocumentText />}
                        >
                            Read the blog
                        </Button>
                        <Button href="/problems" size="md" variant="secondary">
                            View Code Problems
                        </Button>
                    </div>
                </div>

                <div className="mx-auto w-full max-w-[240px]">
                    <div className="shadow-elevated overflow-hidden rounded-2xl border-2 border-slate-700 bg-slate-900/60 p-2">
                        <img
                            src="/images/avatar_prof.webp"
                            alt="Masom Hamadeh"
                            width={480}
                            height={540}
                            fetchPriority="high"
                            decoding="async"
                            className="h-auto w-full rounded-xl object-cover"
                        />
                    </div>
                </div>
            </PageSection>

            {showcasePosts.length > 0 ? (
                <PageSection>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="font-bold text-white">
                            Featured Writing
                        </h2>
                        <Button
                            href="/blog"
                            variant="outline"
                            size="sm"
                            icon={
                                <HiArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none" />
                            }
                            iconPosition="right"
                            enforceMinWidth={false}
                            className="group border-primary/50 bg-slate-800/80 px-3.5 text-slate-100 hover:border-primary hover:bg-primary/15 hover:text-white"
                        >
                            <span className="inline-flex items-center gap-1.5">
                                <span>View all</span>
                                <span className="rounded bg-primary/20 px-1.5 py-0.5 font-mono text-xs font-extrabold text-primary-hover">
                                    {totalPosts}
                                </span>
                                <span>posts</span>
                            </span>
                        </Button>
                    </div>
                    <div className="mt-4 grid gap-4 md:grid-cols-3">
                        {showcasePosts.map((post) => (
                            <BlogPostCard
                                key={post.slug}
                                post={post}
                                headingAs="h3"
                            />
                        ))}
                    </div>
                </PageSection>
            ) : null}

            {showcaseProblems.length > 0 ? (
                <PageSection>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="font-bold text-white">
                            Featured Code Problems
                        </h2>
                        <Button
                            href="/problems"
                            variant="outline"
                            size="sm"
                            icon={
                                <HiArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none" />
                            }
                            iconPosition="right"
                            enforceMinWidth={false}
                            className="group border-secondary/50 bg-slate-800/80 px-3.5 text-slate-100 hover:border-secondary hover:bg-secondary/15 hover:text-white"
                        >
                            <span className="inline-flex items-center gap-1.5">
                                <span>View all</span>
                                <span className="rounded bg-secondary/20 px-1.5 py-0.5 font-mono text-xs font-extrabold text-secondary-hover">
                                    {totalProblems}
                                </span>
                                <span>problems</span>
                            </span>
                        </Button>
                    </div>
                    <div className="mt-4 grid gap-4 md:grid-cols-3">
                        {showcaseProblems.map((problem) => (
                            <ProblemPostCard
                                key={problem.slug}
                                problem={problem}
                                headingAs="h3"
                            />
                        ))}
                    </div>
                </PageSection>
            ) : null}

            <PageSection>
                <h2 className="font-bold text-white">About Me</h2>
                <div className="surface-card radius-card mt-4 p-5">
                    <p className="text-content">
                        I&apos;m a full-stack software engineer at Stord,
                        working on the Commerce team to build applications that
                        power shipping, fulfillment, and commerce workflows. My
                        background spans Computer Science, a Master&apos;s in
                        Information Systems, and I&apos;m currently working
                        toward a second Master&apos;s in Software Engineering.
                    </p>
                    <p className="text-content mt-3">
                        I care deeply about the craft of building software:
                        clear system design, honest technical communication, and
                        shipping things that hold up. Great products come from
                        more than just good code. They come from good judgment
                        on tradeoffs, clear requirements, and teams that
                        communicate well.
                    </p>
                    <p className="text-content-muted mt-3">
                        AI is changing how we write code, and I think that makes
                        the human side more important: knowing what to build,
                        why it matters, and how to make the right call at the
                        right time. I use AI as a copilot, not an autopilot, and
                        this site is where I document that work in public.
                    </p>
                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:justify-center">
                        <Button
                            href="/blog"
                            variant="secondary"
                            size="sm"
                            icon={<HiDocumentText />}
                        >
                            Read my blog
                        </Button>
                        <Button
                            href="/about"
                            variant="tertiary"
                            size="sm"
                            icon={<HiUser />}
                        >
                            Learn more about me
                        </Button>
                    </div>
                </div>
            </PageSection>

            <PageSection>
                <h2 className="font-bold text-white">
                    What&apos;s On This Site
                </h2>
                <div className="mt-5 grid gap-4 md:grid-cols-3">
                    <Card
                        title="Code Problems"
                        subtitle="Problem breakdowns, patterns, and complexity insights."
                        icon={<HiCode className="h-4 w-4 text-primary" />}
                        className="min-h-56"
                        actions={[
                            { label: "Explore problems", href: "/problems" },
                        ]}
                    >
                        <p>
                            Deep dives into algorithms, patterns, and complexity
                            with honest tradeoff analysis.
                        </p>
                    </Card>

                    <Card
                        title="Blog"
                        subtitle="Engineering notes, lessons learned, and build logs."
                        icon={
                            <HiDocumentText className="h-4 w-4 text-secondary" />
                        }
                        className="min-h-56"
                        actions={[{ label: "Read posts", href: "/blog" }]}
                    >
                        <p>
                            Short technical posts about implementation choices
                            and iteration.
                        </p>
                    </Card>

                    <Card
                        title="Components"
                        subtitle="A live gallery of reusable UI components and design tweaks."
                        icon={
                            <HiCollection className="h-4 w-4 text-tertiary" />
                        }
                        className="min-h-56"
                        actions={[
                            { label: "Open showcase", href: "/components" },
                        ]}
                    >
                        <p>
                            UI primitives and wrappers that evolve with
                            practical design feedback.
                        </p>
                    </Card>
                </div>
            </PageSection>
        </PageContainer>
    );
}
