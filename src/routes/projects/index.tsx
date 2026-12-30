import { createFileRoute } from "@tanstack/react-router";
import { HiChip, HiCode, HiLightningBolt } from "react-icons/hi";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSection } from "@/components/layout/PageSection";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { ActionChip } from "@/components/ui";
import {
    getActiveProjects,
    getUpcomingProjects,
    STELLAR_DS,
    STELLAR_TIME,
} from "@/lib/projects";
import {
    absoluteUrl,
    AUTHOR_EMAIL,
    AUTHOR_NAME,
    buildPageHead,
    SITE_NAME,
} from "@/lib/site";
import { cn } from "@/lib/utils";
import {
    loadStellarDsExamples,
    loadStellarTimeExamples,
} from "@/src/data/content";

const PROJECT_ROW =
    "section-tone flex flex-col items-start gap-4 border-t border-(--border) pt-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8";

const ENGINEERING_PILLARS = [
    {
        title: "Performance & Big-O Clarity",
        icon: HiLightningBolt,
        description:
            "Data structures and utilities with honest complexity guarantees, lean memory layouts, and zero hidden allocations.",
    },
    {
        title: "Modern TypeScript & ESM",
        icon: HiCode,
        description:
            "Pure ESM packages, strict type contracts, tree-shakeable subpath exports, and ergonomic APIs that feel natural to write.",
    },
    {
        title: "Zero-Dependency Craft",
        icon: HiChip,
        description:
            "Focused, well-tested foundations with no transitive bloat, built to inspect, understand, and ship cleanly to npm.",
    },
] as const;

/** One highlighted library example per project card, keyed by project slug. */
async function loadCardSamples(): Promise<Partial<Record<string, string>>> {
    const [stellarDs, stellarTime] = await Promise.all([
        loadStellarDsExamples(),
        loadStellarTimeExamples(),
    ]);
    const stellarDsIndex = STELLAR_DS.examples.indexOf("lru-cache");
    const stellarTimeIndex = STELLAR_TIME.examples.indexOf("repeated-hour");

    return {
        [STELLAR_DS.slug]: stellarDs.examples[stellarDsIndex],
        [STELLAR_TIME.slug]: stellarTime.examples[stellarTimeIndex],
    };
}

export const Route = createFileRoute("/projects/")({
    loader: () => loadCardSamples(),
    head: () =>
        buildPageHead({
            title: "Projects",
            description:
                "Open-source TypeScript libraries built by Masom Hamadeh, including stellar-ds and stellar-time.",
            path: "/projects",
        }),
    component: ProjectsPage,
});

function ProjectsPage(): React.ReactElement {
    const cardSamples = Route.useLoaderData();
    const activeProjects = getActiveProjects();
    const upcomingProjects = getUpcomingProjects();

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: `Projects | ${SITE_NAME}`,
        url: absoluteUrl("/projects"),
        author: {
            "@type": "Person",
            name: AUTHOR_NAME,
            url: absoluteUrl("/"),
        },
        hasPart: activeProjects.map((project) => ({
            "@type": "SoftwareSourceCode",
            name: project.name,
            description: project.tagline,
            codeRepository: project.repoUrl,
            url: project.href ? absoluteUrl(project.href) : project.docsUrl,
            programmingLanguage: "TypeScript",
        })),
    };

    return (
        <PageContainer>
            <JsonLd data={jsonLd} />

            <PageHeader
                section="projects"
                eyebrow="Open Source"
                title="Projects"
                description="Open-source libraries and tools I build in the open. Each project focuses on CS fundamentals, clean modern TypeScript syntax, predictable performance, and zero-dependency reliability."
                showDivider
            />

            <PageSection>
                <div className="grid grid-cols-1 gap-6 border-b border-(--border) pb-8 md:grid-cols-3">
                    {ENGINEERING_PILLARS.map((pillar) => {
                        const Icon = pillar.icon;
                        return (
                            <div key={pillar.title}>
                                <h2 className="inline-flex items-center gap-2.5 text-sm font-semibold text-heading">
                                    <span
                                        aria-hidden="true"
                                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-(--border) bg-(--surface-overlay) text-primary shadow-[inset_0_1px_0_var(--specular-top)]"
                                    >
                                        <Icon className="h-4 w-4" />
                                    </span>
                                    <span>{pillar.title}</span>
                                </h2>
                                <p className="text-content-muted mt-1.5 text-sm leading-relaxed">
                                    {pillar.description}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </PageSection>

            <PageSection>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-extrabold text-heading">
                        Active Projects
                    </h2>
                    <span className="font-mono text-xs text-content-muted">
                        {activeProjects.length}{" "}
                        {activeProjects.length === 1 ? "library" : "libraries"}
                    </span>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-5">
                    {activeProjects.map((project) => (
                        <ProjectCard
                            key={project.slug}
                            project={project}
                            headingAs="h3"
                            sample={cardSamples[project.slug]}
                        />
                    ))}
                </div>
            </PageSection>

            <PageSection
                className={cn(PROJECT_ROW, "scroll-reveal")}
                data-accent="primary"
            >
                <div>
                    <p className="section-kicker mb-2">Behind this site</p>
                    <h2 className="font-extrabold text-heading">
                        How I built hamadeh.dev
                    </h2>
                    <p className="mt-1 text-content-muted">
                        Why I chose TanStack Start and how search works without
                        a backend.
                    </p>
                </div>
                <ActionChip
                    href="/projects/hamadeh-dev/case-study"
                    accent="primary"
                    className="self-center lg:self-auto"
                >
                    Read the case study
                </ActionChip>
            </PageSection>

            {upcomingProjects.length > 0 ? (
                <PageSection className="scroll-reveal">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 className="font-extrabold text-heading">
                            Up Next / In Progress
                        </h2>
                        <span className="font-mono text-xs text-content-muted">
                            On the workbench
                        </span>
                    </div>
                    <div className="mt-4 grid grid-cols-1 gap-5">
                        {upcomingProjects.map((project) => (
                            <ProjectCard
                                key={project.slug}
                                project={project}
                                headingAs="h3"
                            />
                        ))}
                    </div>
                </PageSection>
            ) : null}

            <PageSection
                className={cn(PROJECT_ROW, "scroll-reveal")}
                data-accent="primary"
            >
                <div>
                    <p className="section-kicker mb-2">Collaboration</p>
                    <h2 className="font-extrabold text-heading">
                        Let’s build something together
                    </h2>
                    <div className="mt-1 space-y-2 leading-relaxed text-content-muted">
                        <p>
                            Found an edge case I missed? Open an issue or send a
                            pull request. I’d love to see how you’re using these
                            libraries.
                        </p>
                        <p>
                            Want to talk through a design decision or get some
                            guidance on your next step as an engineer? I’m an
                            open book. I’m also open to part-time consulting and
                            side projects we could build together.
                        </p>
                    </div>
                </div>
                <div className="flex shrink-0 flex-wrap justify-center gap-3 self-center lg:self-auto">
                    <ActionChip href={`mailto:${AUTHOR_EMAIL}`}>
                        Email me
                    </ActionChip>
                    <ActionChip
                        href="https://github.com/masomh-personal"
                        accent="neutral"
                        external
                    >
                        Find me on GitHub
                    </ActionChip>
                </div>
            </PageSection>
        </PageContainer>
    );
}
