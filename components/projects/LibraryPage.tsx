import {
    HiCheck,
    HiCube,
    HiPuzzle,
    HiScale,
    HiShieldCheck,
    HiX,
} from "react-icons/hi";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSection } from "@/components/layout/PageSection";
import { RichMarkdownContent } from "@/components/markdown/RichMarkdownContent";
import { InlineCodeText } from "@/components/projects/InlineCodeText";
import { ProjectShowcaseHeader } from "@/components/projects/ProjectShowcaseHeader";
import { JsonLd } from "@/components/seo/JsonLd";
import { ActionChip } from "@/components/ui";
import { LIBRARY_GUARANTEES, type LibraryProject } from "@/lib/projects";
import { absoluteUrl, AUTHOR_NAME } from "@/lib/site";

interface ComparisonProps {
    label: string;
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    iconClass: string;
    text: string;
}

function Comparison({
    label,
    icon: Icon,
    iconClass,
    text,
}: ComparisonProps): React.ReactElement {
    return (
        <div className="p-3.5">
            <dt className="flex items-center gap-3 font-mono text-[0.7rem] font-semibold uppercase tracking-wider text-content-muted">
                <Icon
                    aria-hidden="true"
                    className={`size-4 shrink-0 ${iconClass}`}
                />
                {label}
            </dt>
            <dd className="mt-1 pl-7 text-content">{text}</dd>
        </div>
    );
}

const GUARANTEE_ICONS = {
    dependencies: HiCube,
    imports: HiPuzzle,
    provenance: HiShieldCheck,
    license: HiScale,
} as const;

function Guarantees(): React.ReactElement {
    return (
        <ul className="grid grid-cols-1 gap-px border-t border-(--border) bg-(--border) sm:grid-cols-2 lg:grid-cols-4">
            {LIBRARY_GUARANTEES.map(({ id, title, detail }) => {
                const Icon = GUARANTEE_ICONS[id];
                return (
                    <li
                        key={id}
                        className="flex items-center gap-3 bg-surface p-4"
                    >
                        <span className="section-icon" aria-hidden="true">
                            <Icon className="size-4.5" />
                        </span>
                        <span className="leading-snug">
                            <span className="block font-heading text-sm font-bold text-heading">
                                {title}
                            </span>
                            <span className="block text-[0.8125rem] text-content-muted">
                                {detail}
                            </span>
                        </span>
                    </li>
                );
            })}
        </ul>
    );
}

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

            <div className="section-tone" data-accent={project.accent}>
                <PageHeader
                    title={project.name}
                    logo={project.logo}
                    description={project.tagline}
                    backLink={{ href: "/projects", label: "Back to Projects" }}
                    showDivider
                />

                <PageSection className="mb-8 md:mb-9">
                    <ProjectShowcaseHeader
                        packageName={project.npmPackage}
                        docsUrl={project.docsUrl}
                        repoUrl={project.repoUrl}
                        npmUrl={`https://www.npmjs.com/package/${project.npmPackage}`}
                    >
                        <Guarantees />
                    </ProjectShowcaseHeader>
                </PageSection>

                <ScenarioBody project={project} examples={examples} />
            </div>
        </PageContainer>
    );
}

function ScenarioBody({
    project,
    examples,
}: LibraryPageProps): React.ReactElement {
    return (
        <>
            <PageSection>
                <h2 className="font-extrabold text-heading">
                    What it&apos;s for
                </h2>
                <div className="mt-4 space-y-10">
                    {project.scenarios.map((scenario, index) => (
                        <article
                            key={scenario.example}
                            className="grid grid-cols-1 gap-4 border-t border-(--border) pt-6 first:border-t-0 first:pt-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.75fr)] lg:gap-8"
                        >
                            <div>
                                <p className="flex flex-wrap gap-2">
                                    {scenario.apis.map((api) => (
                                        <code
                                            key={api}
                                            className="rounded-md border border-(--border) bg-(--surface-overlay) px-2 py-0.5 font-mono text-xs font-semibold text-(--section-color)"
                                        >
                                            {api}
                                        </code>
                                    ))}
                                </p>
                                <h3 className="mt-2 font-bold text-heading">
                                    {scenario.use}
                                </h3>
                                <dl className="mt-4 divide-y divide-(--border-subtle) rounded-lg border border-(--border) bg-surface">
                                    <Comparison
                                        label="Without it"
                                        icon={HiX}
                                        iconClass="text-content-muted"
                                        text={scenario.instead}
                                    />
                                    <Comparison
                                        label="With it"
                                        icon={HiCheck}
                                        iconClass="text-(--section-color)"
                                        text={scenario.result}
                                    />
                                </dl>
                                {scenario.note ? (
                                    <p className="mt-4 border-l-2 border-(--section-color) pl-3 text-content">
                                        {scenario.note}
                                    </p>
                                ) : null}
                            </div>
                            <div className="min-w-0 [&_.prose]:max-w-none [&_[data-code-block]]:my-0">
                                <RichMarkdownContent
                                    html={examples[index] ?? ""}
                                />
                            </div>
                        </article>
                    ))}
                </div>
            </PageSection>

            <PageSection>
                <div className="border-l-2 border-(--section-color) pl-5">
                    <h2 className="font-extrabold text-heading">
                        Why I made it
                    </h2>
                    <div className="mt-3 grid grid-cols-1 gap-4 text-lg leading-relaxed text-content md:grid-cols-2 md:gap-10">
                        <p>
                            <InlineCodeText text={project.story} />
                        </p>
                        <p>
                            <InlineCodeText text={project.storyDetail} />
                        </p>
                    </div>
                    <div className="mt-5">
                        <ActionChip
                            href={project.caseStudyHref}
                            accent={project.accent}
                        >
                            Read the full story
                        </ActionChip>
                    </div>
                </div>
            </PageSection>

            <PageSection>
                <div className="surface-card radius-card flex flex-col items-start gap-4 p-6 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h2 className="font-extrabold text-heading">Try it</h2>
                        <p className="mt-2 font-mono text-sm text-content">
                            {project.installCommand}
                        </p>
                        {project.requirement ? (
                            <p className="mt-2 text-sm text-content-muted">
                                <InlineCodeText text={project.requirement} />
                            </p>
                        ) : null}
                    </div>
                    <ActionChip href={project.docsUrl} accent={project.accent}>
                        Read the {project.name} docs
                    </ActionChip>
                </div>
            </PageSection>
        </>
    );
}
