import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSection } from "@/components/layout/PageSection";
import { RichMarkdownContent } from "@/components/markdown/RichMarkdownContent";
import { InlineCodeText } from "@/components/projects/InlineCodeText";
import { ProjectShowcaseHeader } from "@/components/projects/ProjectShowcaseHeader";
import { JsonLd } from "@/components/seo/JsonLd";
import { ActionChip } from "@/components/ui";
import type { LibraryProject } from "@/lib/projects";
import { absoluteUrl, AUTHOR_NAME } from "@/lib/site";

interface LibraryPageProps {
    project: LibraryProject;
    /** Highlighted HTML built from `lib/library-examples/`. */
    examples: readonly string[];
}

export function LibraryPage({
    project,
    examples,
}: LibraryPageProps): React.ReactElement {
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "SoftwareSourceCode",
        name: project.name,
        description: project.tagline,
        url: absoluteUrl(project.href),
        codeRepository: project.repoUrl,
        programmingLanguage: "TypeScript",
        license: "https://opensource.org/licenses/MIT",
        author: {
            "@type": "Person",
            name: AUTHOR_NAME,
            url: absoluteUrl("/"),
        },
    };

    return (
        <PageContainer>
            <JsonLd data={jsonLd} />

            <div data-accent={project.accent}>
                <PageHeader
                    title={project.name}
                    logo={project.logo}
                    description={project.tagline}
                    backLink={{ href: "/projects", label: "Back to Projects" }}
                    showDivider
                />

                <PageSection>
                    <ProjectShowcaseHeader
                        packageName={project.npmPackage}
                        docsUrl={project.docsUrl}
                        repoUrl={project.repoUrl}
                        npmUrl={`https://www.npmjs.com/package/${project.npmPackage}`}
                    />
                </PageSection>

                <PageSection className="grid grid-cols-1 gap-10 md:grid-cols-2">
                    <div>
                        <h2 className="font-extrabold text-heading">
                            What it&apos;s for
                        </h2>
                        <ul className="mt-3 list-disc space-y-2 pl-5 text-content marker:text-content-muted">
                            {project.uses.map((use) => (
                                <li key={use}>{use}</li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h2 className="font-extrabold text-heading">
                            Why I made it
                        </h2>
                        <p className="mt-3 leading-relaxed text-content">
                            <InlineCodeText text={project.story} />
                        </p>
                        <div className="mt-4">
                            <ActionChip
                                href={project.caseStudyHref}
                                accent="secondary"
                            >
                                Read the full story
                            </ActionChip>
                        </div>
                    </div>
                </PageSection>

                <PageSection>
                    <h2 className="font-extrabold text-heading">Examples</h2>
                    <div className="mt-3 space-y-4 [&_.prose]:max-w-none [&_.prose_figure]:my-0">
                        {examples.map((html, index) => (
                            <RichMarkdownContent
                                key={project.examples[index]}
                                html={html}
                            />
                        ))}
                    </div>
                </PageSection>

                <PageSection>
                    <p className="text-content-muted">
                        Everything else is in the{" "}
                        <a
                            href={project.docsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-primary"
                        >
                            {project.name} docs
                        </a>
                        .
                    </p>
                </PageSection>
            </div>
        </PageContainer>
    );
}
