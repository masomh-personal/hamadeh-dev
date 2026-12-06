import { createFileRoute } from "@tanstack/react-router";
import { HiChip, HiCode, HiLightningBolt } from "react-icons/hi";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSection } from "@/components/layout/PageSection";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { getActiveProjects, getUpcomingProjects } from "@/lib/projects";
import { absoluteUrl, AUTHOR_NAME, buildPageHead, SITE_NAME } from "@/lib/site";

const ENGINEERING_PILLARS = [
    {
        title: "Performance & Big-O Clarity",
        accent: "primary" as const,
        icon: HiLightningBolt,
        description:
            "Data structures and utilities with honest complexity guarantees, lean memory layouts, and zero hidden allocations.",
    },
    {
        title: "Modern TypeScript & ESM",
        accent: "secondary" as const,
        icon: HiCode,
        description:
            "Pure ESM packages, strict type contracts, tree-shakeable subpath exports, and ergonomic APIs that feel natural to write.",
    },
    {
        title: "Zero-Dependency Craft",
        accent: "violet" as const,
        icon: HiChip,
        description:
            "Focused, well-tested foundations with no transitive bloat — built to inspect, understand, and ship cleanly to npm.",
    },
] as const;

const PILLAR_TITLE_CLASSES = {
    primary: "text-primary",
    secondary: "text-secondary",
    violet: "text-violet",
} as const;

export const Route = createFileRoute("/projects/")({
    head: () =>
        buildPageHead({
            title: "Projects",
            description:
                "Open-source TypeScript libraries and interactive engineering showcases built by Masom Hamadeh, including stellar-ds and upcoming Temporal date utilities.",
            path: "/projects",
        }),
    component: ProjectsPage,
});

function ProjectsPage(): React.ReactElement {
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
                title="Projects"
                description="Open-source libraries and tools I build in the open. Each project focuses on CS fundamentals, clean modern TypeScript syntax, predictable performance, and zero-dependency reliability — with live interactive showcases so you can feel how they behave before installing."
                showDivider
            />

            <PageSection>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {ENGINEERING_PILLARS.map((pillar) => {
                        const Icon = pillar.icon;
                        return (
                            <article
                                key={pillar.title}
                                data-accent={pillar.accent}
                                className="surface-card radius-card card-chrome accent-bar-static p-5 pl-6"
                            >
                                <h2
                                    className={`inline-flex items-center gap-2 text-base font-bold ${PILLAR_TITLE_CLASSES[pillar.accent]}`}
                                >
                                    <Icon
                                        aria-hidden="true"
                                        className="h-4 w-4 shrink-0"
                                    />
                                    <span>{pillar.title}</span>
                                </h2>
                                <p className="text-content mt-2 text-sm leading-relaxed">
                                    {pillar.description}
                                </p>
                            </article>
                        );
                    })}
                </div>
            </PageSection>

            <PageSection>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-bold text-heading">Active Projects</h2>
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
                        />
                    ))}
                </div>
            </PageSection>

            {upcomingProjects.length > 0 ? (
                <PageSection>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 className="font-bold text-heading">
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
        </PageContainer>
    );
}
