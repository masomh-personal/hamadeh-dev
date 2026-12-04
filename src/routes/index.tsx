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
import { JsonLd } from "@/components/seo/JsonLd";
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

            <PageSection className="grid grid-cols-1 gap-8 md:grid-cols-[1fr_260px] md:items-center">
                <div>
                    <h1 className="animate-reveal text-center font-bold leading-tight text-heading md:text-left">
                        Hi! I&apos;m Masom.
                        <br />I love building thoughtful software.
                    </h1>
                    <p
                        className="animate-reveal text-content mt-4 max-w-2xl md:text-lg"
                        style={{ animationDelay: "50ms" }}
                    >
                        This is my personal portfolio and engineering site. I
                        use it to write about software design, share technical
                        decisions, document what I&apos;m building and learning,
                        and work through coding problems with depth and honesty.
                        It&apos;s where I practice the craft in the open.
                    </p>
                    <div
                        className="animate-reveal mt-7 flex flex-wrap items-center justify-center gap-3 md:justify-start"
                        style={{ animationDelay: "100ms" }}
                    >
                        <Button
                            href="/blog"
                            size="md"
                            icon={<HiDocumentText />}
                        >
                            Read the blog
                        </Button>
                        <Button
                            href="/practice"
                            size="md"
                            variant="secondary"
                            icon={<HiCode />}
                        >
                            Coding Practice
                        </Button>
                    </div>
                </div>

                <div
                    className="animate-reveal mx-auto w-full max-w-[240px]"
                    style={{ animationDelay: "70ms" }}
                >
                    <div className="shadow-elevated rounded-2xl bg-linear-to-br from-primary/35 via-white/12 to-secondary/30 p-[1.5px]">
                        <div className="overflow-hidden rounded-[15px] bg-surface p-2">
                            <img
                                src="/images/avatar_prof.webp"
                                alt="Masom Hamadeh"
                                width={480}
                                height={480}
                                fetchPriority="high"
                                decoding="async"
                                className="h-auto w-full rounded-xl object-cover"
                            />
                        </div>
                    </div>
                </div>
            </PageSection>

            {showcasePosts.length > 0 ? (
                <PageSection>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="font-bold text-heading">
                            Recent Writing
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
                            className="group px-3.5"
                        >
                            <span className="inline-flex items-center gap-1.5">
                                <span>View all</span>
                                <span className="rounded bg-primary/18 px-1.5 py-0.5 font-mono text-xs font-bold text-primary">
                                    {totalPosts}
                                </span>
                                <span>posts</span>
                            </span>
                        </Button>
                    </div>
                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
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
                        <h2 className="font-bold text-heading">
                            Recent Coding Practice
                        </h2>
                        <Button
                            href="/practice"
                            variant="outline"
                            size="sm"
                            icon={
                                <HiArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none" />
                            }
                            iconPosition="right"
                            enforceMinWidth={false}
                            className="group px-3.5 hover:border-secondary/75 hover:text-secondary hover:shadow-[0_0_0_1px_rgba(149,213,178,0.2),0_0_20px_-2px_rgba(149,213,178,0.38),0_6px_14px_rgba(0,0,0,0.42)]"
                        >
                            <span className="inline-flex items-center gap-1.5">
                                <span>View all</span>
                                <span className="rounded bg-secondary/18 px-1.5 py-0.5 font-mono text-xs font-bold text-secondary">
                                    {totalProblems}
                                </span>
                                <span>entries</span>
                            </span>
                        </Button>
                    </div>
                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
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
                <h2 className="font-bold text-heading">About Me</h2>
                <div className="surface-card radius-card mt-4 p-5 sm:p-6">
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
                    <p className="text-content mt-3">
                        AI is changing how we write code, and I think that makes
                        the human side more important: knowing what to build,
                        why it matters, and how to make the right call at the
                        right time. I use AI as a copilot, not an autopilot, and
                        this site is where I document that work in public.
                    </p>
                    <div className="hairline-divider my-5" />
                    <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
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
                <h2 className="font-bold text-heading">
                    What&apos;s On This Site
                </h2>
                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                    <Card
                        title="Coding Practice"
                        subtitle="Data structures, algorithms, and real coding scenarios."
                        accent="primary"
                        icon={
                            <span className="inline-flex rounded-md border border-primary/25 bg-primary/10 p-1">
                                <HiCode className="h-4 w-4 text-primary" />
                            </span>
                        }
                        iconClassName="[&_svg]:h-4 [&_svg]:w-4"
                        className="min-h-56"
                        actions={[
                            { label: "Explore practice", href: "/practice" },
                        ]}
                    >
                        <p>
                            Hands-on implementations and tradeoff breakdowns for
                            practicing engineering fundamentals in the open.
                        </p>
                    </Card>

                    <Card
                        title="Blog"
                        subtitle="Engineering notes, lessons learned, and build logs."
                        accent="secondary"
                        icon={
                            <span className="inline-flex rounded-md border border-secondary/25 bg-secondary/10 p-1">
                                <HiDocumentText className="h-4 w-4 text-secondary" />
                            </span>
                        }
                        iconClassName="[&_svg]:h-4 [&_svg]:w-4"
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
                        subtitle="Reusable UI components and design tokens."
                        accent="tertiary"
                        icon={
                            <span className="inline-flex rounded-md border border-tertiary/25 bg-tertiary/10 p-1">
                                <HiCollection className="h-4 w-4 text-tertiary" />
                            </span>
                        }
                        iconClassName="[&_svg]:h-4 [&_svg]:w-4"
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
