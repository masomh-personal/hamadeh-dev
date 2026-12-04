import { createFileRoute } from "@tanstack/react-router";
import {
    HiAcademicCap,
    HiChip,
    HiCode,
    HiLightningBolt,
    HiUser,
} from "react-icons/hi";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSection } from "@/components/layout/PageSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageHead, absoluteUrl, AUTHOR_NAME } from "@/lib/site";

const SECTION_DIVIDER = "hairline-divider my-3";
const TIMELINE_NODE_PAST =
    "absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-primary/60 bg-surface";
const TIMELINE_DATE_PILL =
    "mt-1.5 inline-flex items-center rounded border border-white/10 bg-surface-bar px-2 py-0.5 font-mono text-xs text-content-muted";

export const Route = createFileRoute("/about")({
    head: () =>
        buildPageHead({
            title: "About",
            description:
                "About Masom Hamadeh, a senior full-stack software engineer focused on maintainable systems, clear technical communication, and thoughtful delivery.",
            path: "/about",
        }),
    component: AboutPage,
});

function AboutPage(): React.ReactElement {
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        mainEntity: {
            "@type": "Person",
            name: AUTHOR_NAME,
            url: absoluteUrl("/about"),
            jobTitle: "Senior Software Engineer",
            worksFor: {
                "@type": "Organization",
                name: "Stord",
            },
            sameAs: [
                "https://www.linkedin.com/in/masomh/",
                "https://github.com/masomh-personal",
            ],
        },
    };

    return (
        <PageContainer>
            <JsonLd data={jsonLd} />
            <PageHeader
                avatar={
                    <img
                        src="/images/about.webp"
                        alt="Masom Hamadeh"
                        width={160}
                        height={160}
                        fetchPriority="high"
                        decoding="async"
                        className="size-32 rounded-full object-cover ring-2 ring-primary/35 ring-offset-2 ring-offset-(--background) sm:size-40"
                    />
                }
                title="About Me"
                description="I'm a full-stack software engineer based in Atlanta. I build production software for a living, write about engineering decisions and system design, and use this site to practice the craft in public. I care about maintainable systems, clear technical communication, and shipping things that hold up over time."
                descriptionClassName="max-w-4xl"
                showDivider
            />

            <PageSection className="animate-reveal grid gap-4 md:grid-cols-2">
                <article className="surface-card radius-card p-5">
                    <h2 className="inline-flex items-center gap-2 font-bold text-heading">
                        <HiUser className="h-4 w-4 text-primary" />
                        Professional Snapshot
                    </h2>
                    <div className={SECTION_DIVIDER} />
                    <p className="text-content">
                        I specialize in full-stack web applications, RESTful API
                        design, and modern frontend systems using TypeScript,
                        React, Node.js, and Tailwind CSS, with Bun in my
                        workflow for runtime and tooling. I currently work as a
                        Senior Software Engineer at Stord on the Commerce team,
                        building applications that power shipping, fulfillment,
                        and commerce workflows.
                    </p>
                </article>

                <article className="surface-card radius-card p-5">
                    <h2 className="inline-flex items-center gap-2 font-bold text-heading">
                        <HiLightningBolt className="h-4 w-4 text-tertiary" />
                        Current Focus
                    </h2>
                    <div className={SECTION_DIVIDER} />
                    <p className="text-content">
                        Building maintainable full-stack systems at Stord while
                        writing about software engineering, system design, and
                        the decisions that shape how good software gets made.
                        I&apos;m also working toward my M.S. in Software
                        Engineering and use this site to document what I learn
                        as I go.
                    </p>
                </article>
            </PageSection>

            <PageSection
                className="animate-reveal surface-card radius-card p-6"
                style={{ animationDelay: "60ms" }}
            >
                <h2 className="inline-flex items-center gap-2 font-bold text-heading">
                    <HiCode className="h-4 w-4 text-secondary" />
                    Experience Highlights
                </h2>
                <div className={SECTION_DIVIDER} />
                <div className="relative mt-5 ml-2.5 space-y-7 border-l border-white/12 pl-6">
                    <article className="relative">
                        <span
                            aria-hidden="true"
                            className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full bg-primary ring-4 ring-primary/20"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-heading">
                                Senior Software Engineer, Stord
                            </h3>
                            <span className="inline-flex items-center rounded border border-primary/30 bg-primary/12 px-2 py-0.5 font-mono text-[0.7rem] font-semibold uppercase tracking-wide text-primary">
                                Current
                            </span>
                        </div>
                        <p className="mt-1.5 inline-flex items-center rounded border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono text-xs text-primary">
                            March 2026 - Present
                        </p>
                        <p className="text-content mt-2.5">
                            On the Commerce team, building full-stack
                            applications with TypeScript, React, and Tailwind
                            CSS that power shipping, fulfillment, and upselling
                            workflows across the Stord product ecosystem.
                        </p>
                    </article>

                    <article className="relative">
                        <span
                            aria-hidden="true"
                            className={TIMELINE_NODE_PAST}
                        />
                        <h3 className="font-semibold text-heading">
                            Senior Software Engineer, Converse (Nike)
                        </h3>
                        <p className={TIMELINE_DATE_PILL}>
                            May 2025 - February 2026
                        </p>
                        <p className="text-content mt-2.5">
                            Transitioned into a technical lead role for a team
                            of 4 engineers, supporting sprint planning, backlog
                            refinement, and code reviews while staying hands-on.
                            Contributed to the DDS component library (30+
                            components in Storybook), translated functional
                            specs into technical specifications and API
                            contracts, and built customer-facing commerce
                            features with React, TypeScript, and Salesforce
                            Commerce Cloud (PWA Kit). Authored content schemas
                            in Amplience CMS, integrated RESTful APIs for
                            commerce workflows, and supported CI/CD with GitHub
                            Actions and Jenkins.
                        </p>
                    </article>

                    <article className="relative">
                        <span
                            aria-hidden="true"
                            className={TIMELINE_NODE_PAST}
                        />
                        <h3 className="font-semibold text-heading">
                            Freelance Software Engineer, MHDesigns
                        </h3>
                        <p className={TIMELINE_DATE_PILL}>
                            February 2022 - May 2025
                        </p>
                        <p className="text-content mt-2.5">
                            Built full-stack applications with TypeScript,
                            React, Next.js, Supabase, Appwrite, and Tailwind
                            CSS. Adopted Bun as the primary runtime and test
                            runner on personal projects. Helped early-stage
                            teams reduce technical debt through Agile workflows
                            and modularized legacy codebases. Refactored CPaaS
                            API integrations with database indexing and endpoint
                            optimization.
                        </p>
                    </article>

                    <article className="relative">
                        <span
                            aria-hidden="true"
                            className={TIMELINE_NODE_PAST}
                        />
                        <h3 className="font-semibold text-heading">
                            Software Engineer I, Uber Technologies (via
                            Routematch acquisition)
                        </h3>
                        <p className={TIMELINE_DATE_PILL}>
                            October 2020 - February 2022
                        </p>
                        <p className="text-content mt-2.5">
                            Retained through Uber&apos;s acquisition of
                            Routematch and supported integration efforts across
                            teams serving transit agencies. Contributed to the
                            migration of 3 legacy monoliths to service-oriented
                            architecture using Node.js and JavaScript. Built
                            RESTful APIs and internal tools for transit routing
                            and scheduling, maintained Angular and Vue
                            applications, increased unit and API test coverage
                            by 15% with Mocha, Chai, and Postman, and
                            participated in on-call response for 24/7 transit
                            operations.
                        </p>
                    </article>

                    <article className="relative">
                        <span
                            aria-hidden="true"
                            className={TIMELINE_NODE_PAST}
                        />
                        <h3 className="font-semibold text-heading">
                            Software Engineer, Routematch (Acquired by Uber)
                        </h3>
                        <p className={TIMELINE_DATE_PILL}>
                            October 2018 - October 2020
                        </p>
                        <p className="text-content mt-2.5">
                            Developed RESTful APIs with Node.js and Express,
                            modernizing legacy integrations for transit
                            platforms. Maintained Vue and AngularJS web apps.
                            Wrote PostgreSQL queries and stored procedures.
                            Contributed to microservices architecture with
                            Docker.
                        </p>
                    </article>

                    <article className="relative">
                        <span
                            aria-hidden="true"
                            className={TIMELINE_NODE_PAST}
                        />
                        <h3 className="font-semibold text-heading">
                            Associate Software Engineer, Connecture/DRX
                        </h3>
                        <p className={TIMELINE_DATE_PILL}>
                            October 2012 - February 2017
                        </p>
                        <p className="text-content mt-2.5">
                            Began professional software engineering career
                            supporting healthcare web applications for insurance
                            enrollment and benefits management.
                        </p>
                    </article>
                </div>
            </PageSection>

            <PageSection className="grid gap-4 md:grid-cols-2">
                <article className="surface-card radius-card p-5">
                    <h2 className="inline-flex items-center gap-2 font-bold text-heading">
                        <HiAcademicCap className="h-4 w-4 text-primary" />
                        Education
                    </h2>
                    <div className={SECTION_DIVIDER} />
                    <ul className="text-content mt-3 space-y-2">
                        <li className="flex items-start gap-2">
                            <span
                                aria-hidden="true"
                                className="mt-2 inline-block h-2 w-2 shrink-0 rounded-full bg-primary/70"
                            />
                            <span>
                                <strong>M.S. Software Engineering</strong> (in
                                progress, expected December 2027), Kennesaw
                                State University
                            </span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span
                                aria-hidden="true"
                                className="mt-2 inline-block h-2 w-2 shrink-0 rounded-full bg-primary/70"
                            />
                            <span>
                                <strong>
                                    M.S. Management Information Systems
                                </strong>
                                , Kennesaw State University (May 2024, GPA 4.0),
                                including Graduate Certificate in Information
                                Security and Assurance
                            </span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span
                                aria-hidden="true"
                                className="mt-2 inline-block h-2 w-2 shrink-0 rounded-full bg-primary/70"
                            />
                            <span>
                                <strong>B.S. Computer Science</strong>, Kennesaw
                                State University (May 2010)
                            </span>
                        </li>
                    </ul>
                </article>

                <article className="surface-card radius-card p-5">
                    <h2 className="inline-flex items-center gap-2 font-bold text-heading">
                        <HiChip className="h-4 w-4 text-secondary" />
                        Technical Strengths
                    </h2>
                    <div className={SECTION_DIVIDER} />
                    <ul className="text-content mt-3 space-y-2">
                        <li className="flex items-start gap-2">
                            <span
                                aria-hidden="true"
                                className="mt-2 inline-block h-2 w-2 shrink-0 rounded-full bg-secondary/70"
                            />
                            <span>
                                <strong>Languages:</strong> TypeScript,
                                JavaScript, SQL, Python, Lua
                            </span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span
                                aria-hidden="true"
                                className="mt-2 inline-block h-2 w-2 shrink-0 rounded-full bg-secondary/70"
                            />
                            <span>
                                <strong>Runtimes &amp; Frameworks:</strong>{" "}
                                Node.js, Bun, React, Next.js, Express, Vue
                            </span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span
                                aria-hidden="true"
                                className="mt-2 inline-block h-2 w-2 shrink-0 rounded-full bg-secondary/70"
                            />
                            <span>
                                <strong>Systems:</strong> REST API design,
                                PostgreSQL, Supabase, Appwrite, Docker, GitHub
                                Actions, Jenkins
                            </span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span
                                aria-hidden="true"
                                className="mt-2 inline-block h-2 w-2 shrink-0 rounded-full bg-secondary/70"
                            />
                            <span>
                                <strong>Testing:</strong> Vitest, bun:test,
                                Jest, Mocha, Chai
                            </span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span
                                aria-hidden="true"
                                className="mt-2 inline-block h-2 w-2 shrink-0 rounded-full bg-secondary/70"
                            />
                            <span>
                                <strong>Workflow:</strong> spec-driven
                                development, AI-assisted engineering (Cursor,
                                Copilot, Claude) as copilot, Jira, Confluence,
                                Agile/Scrum
                            </span>
                        </li>
                    </ul>
                </article>
            </PageSection>
        </PageContainer>
    );
}
