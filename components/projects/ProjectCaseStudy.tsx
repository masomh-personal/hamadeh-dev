import { BackButton } from "@/components/layout/BackButton";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";

interface ProjectCaseStudyProps {
    title: string;
    description: string;
    children: React.ReactNode;
    actions: React.ReactNode;
}

export function ProjectCaseStudy({
    title,
    description,
    children,
    actions,
}: ProjectCaseStudyProps): React.ReactElement {
    return (
        <PageContainer className="max-w-3xl">
            <div className="mb-4">
                <BackButton href="/projects" label="Back to Projects" />
            </div>
            <article className="[&_h1]:text-balance [&_h2]:text-balance">
                <PageHeader
                    className="mb-6 md:mb-6"
                    section="projects"
                    eyebrow="Engineering case study"
                    title={title}
                    description={description}
                    showBackLink={false}
                    showDivider
                />
                <div className="prose prose-invert prose-content max-w-none">
                    {children}
                </div>
                <div className="mt-8 flex flex-wrap justify-center gap-3 border-t border-(--border) pt-5 md:justify-start">
                    {actions}
                </div>
            </article>
        </PageContainer>
    );
}
