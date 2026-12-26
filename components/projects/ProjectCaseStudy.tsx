import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";

interface ProjectCaseStudyProps {
    title: string;
    description: string;
    logo?: string;
    children: React.ReactNode;
    actions: React.ReactNode;
}

export function ProjectCaseStudy({
    title,
    description,
    logo,
    children,
    actions,
}: ProjectCaseStudyProps): React.ReactElement {
    return (
        <PageContainer>
            <article className="[&_h1]:text-balance [&_h2]:text-balance">
                <PageHeader
                    className="mb-6 md:mb-6"
                    section="projects"
                    logo={logo}
                    eyebrow="Engineering case study"
                    title={title}
                    description={description}
                    backLink={{ href: "/projects", label: "Back to Projects" }}
                    showDivider
                />
                <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_230px] lg:items-start lg:gap-8">
                    <div className="surface-card radius-card p-6 md:p-10">
                        <div className="prose prose-invert prose-content max-w-none">
                            {children}
                        </div>
                    </div>
                    <aside
                        aria-label="Project links"
                        className="mt-6 flex flex-wrap justify-center gap-3 lg:sticky lg:top-24 lg:mt-0 lg:flex-col [&>a]:justify-center"
                    >
                        {actions}
                    </aside>
                </div>
            </article>
        </PageContainer>
    );
}
