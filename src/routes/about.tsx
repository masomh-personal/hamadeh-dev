import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { FaLinkedin } from "react-icons/fa";
import {
    HiAcademicCap,
    HiArrowRight,
    HiBriefcase,
    HiChatAlt2,
    HiCheck,
    HiClipboardCopy,
    HiCode,
    HiMail,
} from "react-icons/hi";
import { SiGithub } from "react-icons/si";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSection } from "@/components/layout/PageSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { Link } from "@/components/ui";
import { handleCardSpotlightMove } from "@/components/ui/component-utils";
import { formatTenureRange, type YearMonth } from "@/lib/experience-duration";
import {
    absoluteUrl,
    AUTHOR_EMAIL,
    AUTHOR_NAME,
    buildPageHead,
} from "@/lib/site";

const LINKEDIN_URL = "https://www.linkedin.com/in/masomh/";
const GITHUB_URL = "https://github.com/masomh-personal";

const TIMELINE_NODE_PAST =
    "absolute -left-[31px] top-1.5 h-2.5 w-2.5 rounded-full border border-tertiary/40 bg-surface-elevated";
const TIMELINE_DATE_TEXT =
    "shrink-0 font-mono text-xs text-content-muted tabular-nums";

const emptySubscribe = (): (() => void) => () => {};

interface SectionHeadingProps {
    icon: React.ComponentType<{ className?: string }>;
    children: React.ReactNode;
}

function SectionHeading({
    icon: Icon,
    children,
}: SectionHeadingProps): React.ReactElement {
    return (
        <h2 className="flex items-center gap-2.5 font-extrabold text-heading">
            <span
                className="section-icon section-tone"
                data-accent="tertiary"
                aria-hidden="true"
            >
                <Icon className="size-5" aria-hidden />
            </span>
            {children}
        </h2>
    );
}

function getBuildMonthKey(): string {
    const year = import.meta.env.VITE_BUILD_YEAR ?? "2026";
    const month = import.meta.env.VITE_BUILD_MONTH ?? "12";
    return `${year}-${month}`;
}

function getClientMonthKey(): string {
    const now = new Date();
    return `${now.getFullYear()}-${now.getMonth() + 1}`;
}

function parseMonthKey(key: string): YearMonth {
    const [yearRaw, monthRaw] = key.split("-");
    return {
        year: Number(yearRaw) || 2026,
        month: Number(monthRaw) || 12,
    };
}

interface ExperienceItem {
    role: string;
    start: YearMonth;
    end: YearMonth | "present";
    isCurrent?: boolean;
    summary: string;
}

const EXPERIENCE_ITEMS: readonly ExperienceItem[] = [
    {
        role: "Senior Software Engineer, Stord",
        start: { year: 2026, month: 3 },
        end: "present",
        isCurrent: true,
        summary:
            "On the Commerce team, building full-stack applications with TypeScript, React, and Tailwind CSS that power shipping, fulfillment, and upselling workflows across the Stord product ecosystem.",
    },
    {
        role: "Senior Software Engineer, Converse (Nike)",
        start: { year: 2025, month: 5 },
        end: { year: 2026, month: 2 },
        summary:
            "Transitioned into a technical lead role for a team of 4 engineers, supporting sprint planning, backlog refinement, and code reviews while staying hands-on. Contributed to the DDS component library (30+ components in Storybook), translated functional specs into technical specifications and API contracts, and built customer-facing commerce features with React, TypeScript, and Salesforce Commerce Cloud (PWA Kit). Authored content schemas in Amplience CMS, integrated RESTful APIs for commerce workflows, and supported CI/CD with GitHub Actions and Jenkins.",
    },
    {
        role: "Freelance Software Engineer, MHDesigns",
        start: { year: 2022, month: 2 },
        end: { year: 2025, month: 5 },
        summary:
            "Built full-stack applications with TypeScript, React, Next.js, Supabase, Appwrite, and Tailwind CSS. Adopted Bun as the primary runtime and test runner on personal projects. Helped early-stage teams reduce technical debt through Agile workflows and modularized legacy codebases. Refactored CPaaS API integrations with database indexing and endpoint optimization.",
    },
    {
        role: "Software Engineer I, Uber Technologies (via Routematch acquisition)",
        start: { year: 2020, month: 10 },
        end: { year: 2022, month: 2 },
        summary:
            "Retained through Uber's acquisition of Routematch and supported integration efforts across teams serving transit agencies. Contributed to the migration of 3 legacy monoliths to service-oriented architecture using Node.js and JavaScript. Built RESTful APIs and internal tools for transit routing and scheduling, maintained Angular and Vue applications, increased unit and API test coverage by 15% with Mocha, Chai, and Postman, and participated in on-call response for 24/7 transit operations.",
    },
    {
        role: "Software Engineer, Routematch (Acquired by Uber)",
        start: { year: 2018, month: 10 },
        end: { year: 2020, month: 10 },
        summary:
            "Developed RESTful APIs with Node.js and Express, modernizing legacy integrations for transit platforms. Maintained Vue and AngularJS web apps. Wrote PostgreSQL queries and stored procedures. Contributed to microservices architecture with Docker.",
    },
    {
        role: "Associate Software Engineer, Connecture/DRX",
        start: { year: 2012, month: 10 },
        end: { year: 2017, month: 2 },
        summary:
            "Began professional software engineering career supporting healthcare web applications for insurance enrollment and benefits management.",
    },
];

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
    const monthKey = useSyncExternalStore(
        emptySubscribe,
        getClientMonthKey,
        getBuildMonthKey
    );
    const currentYearMonth = parseMonthKey(monthKey);
    const [emailCopied, setEmailCopied] = useState(false);
    const copyTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
        undefined
    );

    useEffect(() => {
        return () => {
            if (copyTimerRef.current !== undefined) {
                clearTimeout(copyTimerRef.current);
            }
        };
    }, []);

    const handleCopyEmail = async (): Promise<void> => {
        try {
            await navigator.clipboard.writeText(AUTHOR_EMAIL);
            setEmailCopied(true);
            if (copyTimerRef.current !== undefined) {
                clearTimeout(copyTimerRef.current);
            }
            copyTimerRef.current = setTimeout(() => {
                setEmailCopied(false);
                copyTimerRef.current = undefined;
            }, 2000);
        } catch {
            // Clipboard API may be unavailable in restricted contexts; mailto link remains available.
        }
    };

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        mainEntity: {
            "@type": "Person",
            name: AUTHOR_NAME,
            email: `mailto:${AUTHOR_EMAIL}`,
            url: absoluteUrl("/about"),
            jobTitle: "Senior Software Engineer",
            worksFor: {
                "@type": "Organization",
                name: "Stord",
            },
            sameAs: [LINKEDIN_URL, GITHUB_URL],
        },
    };

    return (
        <PageContainer>
            <JsonLd data={jsonLd} />
            <PageHeader
                section="about"
                eyebrow="Profile"
                avatar={
                    <div className="portrait-bezel rounded-full">
                        <img
                            src="/images/about.webp"
                            alt="Masom Hamadeh"
                            width={160}
                            height={160}
                            fetchPriority="high"
                            decoding="async"
                            className="size-32 rounded-full object-cover sm:size-40"
                        />
                    </div>
                }
                title="About Me"
                description="I'm a full-stack software engineer based in Atlanta. I build production software for a living, write about engineering decisions and system design, and use this site to practice the craft in public. I care about maintainable systems, clear technical communication, and shipping things that hold up over time."
                descriptionClassName="max-w-4xl"
                showDivider
            />

            {/* Snapshot & Current Focus — Open 2-column typographic layout */}
            <PageSection className="animate-reveal grid grid-cols-1 gap-8 md:grid-cols-2">
                <div>
                    <h2 className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-tertiary">
                        Professional Snapshot
                    </h2>
                    <p className="text-content mt-3 leading-relaxed">
                        I specialize in full-stack web applications, RESTful API
                        design, and modern frontend systems using TypeScript,
                        React, Node.js, and Tailwind CSS, with Bun in my
                        workflow for runtime and tooling. I currently work as a
                        Senior Software Engineer at Stord on the Commerce team,
                        building applications that power shipping, fulfillment,
                        and commerce workflows.
                    </p>
                </div>

                <div>
                    <h2 className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-tertiary">
                        Current Focus
                    </h2>
                    <p className="text-content mt-3 leading-relaxed">
                        Building maintainable full-stack systems at Stord while
                        writing about software engineering, system design, and
                        open-source TypeScript libraries like{" "}
                        <Link
                            href="/projects/stellar-ds"
                            className="font-mono text-sm font-semibold"
                        >
                            stellar-ds
                        </Link>{" "}
                        and{" "}
                        <Link
                            href="/projects/stellar-time"
                            className="font-mono text-sm font-semibold"
                        >
                            stellar-time
                        </Link>
                        . I&apos;m also working toward my M.S. in Software
                        Engineering and use this site to document what I build
                        and learn as I go.
                    </p>
                </div>
            </PageSection>

            {/* Experience Timeline */}
            <PageSection
                className="animate-reveal border-t border-(--border) pt-8"
                style={{ animationDelay: "50ms" }}
            >
                <SectionHeading icon={HiBriefcase}>Experience</SectionHeading>
                <div className="relative mt-6 ml-2 space-y-8 border-l border-tertiary/30 pl-6">
                    {EXPERIENCE_ITEMS.map((item) => (
                        <article key={item.role} className="relative">
                            <span
                                aria-hidden="true"
                                className={
                                    item.isCurrent
                                        ? "absolute -left-[32px] top-1.5 size-3 rounded-full bg-tertiary ring-4 ring-tertiary/25"
                                        : TIMELINE_NODE_PAST
                                }
                            />
                            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="font-bold text-heading">
                                        {item.role}
                                    </h3>
                                    {item.isCurrent ? (
                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-tertiary/35 bg-tertiary/12 px-2 py-0.5 font-mono text-[0.6875rem] font-semibold uppercase tracking-wide text-tertiary">
                                            <span
                                                aria-hidden="true"
                                                className="h-1.5 w-1.5 rounded-full bg-tertiary"
                                            />
                                            Current
                                        </span>
                                    ) : null}
                                </div>
                                <p className={TIMELINE_DATE_TEXT}>
                                    {formatTenureRange(
                                        item.start,
                                        item.end,
                                        currentYearMonth
                                    )}
                                </p>
                            </div>
                            <p className="text-content mt-2 leading-relaxed">
                                {item.summary}
                            </p>
                        </article>
                    ))}
                </div>
            </PageSection>

            {/* Education & Technical Strengths */}
            <PageSection className="grid grid-cols-1 gap-8 border-t border-(--border) pt-8 md:grid-cols-2">
                <div>
                    <SectionHeading icon={HiAcademicCap}>
                        Education
                    </SectionHeading>
                    <ul className="text-content mt-4 space-y-3">
                        <li className="flex items-start gap-2.5">
                            <span
                                aria-hidden="true"
                                className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-tertiary"
                            />
                            <span>
                                <strong>M.S. Software Engineering</strong> (in
                                progress, expected December 2028), Kennesaw
                                State University
                            </span>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <span
                                aria-hidden="true"
                                className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-tertiary"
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
                        <li className="flex items-start gap-2.5">
                            <span
                                aria-hidden="true"
                                className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-tertiary"
                            />
                            <span>
                                <strong>B.S. Computer Science</strong>, Kennesaw
                                State University (May 2010)
                            </span>
                        </li>
                    </ul>
                </div>

                <div>
                    <SectionHeading icon={HiCode}>
                        Technical Strengths
                    </SectionHeading>
                    <ul className="text-content mt-4 space-y-3">
                        <li className="flex items-start gap-2.5">
                            <span
                                aria-hidden="true"
                                className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-(--border-strong)"
                            />
                            <span>
                                <strong>Languages:</strong> TypeScript,
                                JavaScript, SQL, Python, Lua
                            </span>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <span
                                aria-hidden="true"
                                className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-(--border-strong)"
                            />
                            <span>
                                <strong>Runtimes &amp; Frameworks:</strong>{" "}
                                Node.js, Bun, React, Next.js, Express, Vue
                            </span>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <span
                                aria-hidden="true"
                                className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-(--border-strong)"
                            />
                            <span>
                                <strong>Systems:</strong> REST API design,
                                PostgreSQL, Supabase, Appwrite, Docker, GitHub
                                Actions, Jenkins
                            </span>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <span
                                aria-hidden="true"
                                className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-(--border-strong)"
                            />
                            <span>
                                <strong>Testing:</strong> Vitest, bun:test,
                                Jest, Mocha, Chai
                            </span>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <span
                                aria-hidden="true"
                                className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-(--border-strong)"
                            />
                            <span>
                                <strong>Workflow:</strong> spec-driven
                                development, AI-assisted engineering (Cursor,
                                Copilot, Claude) as copilot, Jira, Confluence,
                                Agile/Scrum
                            </span>
                        </li>
                    </ul>
                </div>
            </PageSection>

            <PageSection className="border-t border-(--border) pt-8">
                <SectionHeading icon={HiChatAlt2}>Get in Touch</SectionHeading>
                <p className="text-content-muted mt-1.5 text-sm">
                    Always happy to connect about software architecture,
                    engineering craft, or interesting projects.
                </p>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div
                        data-accent="tertiary"
                        className="surface-card card-chrome card-hover card-top-rim flex flex-col justify-between gap-3 rounded-lg p-4"
                        onPointerMove={handleCardSpotlightMove}
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-heading">
                                <span
                                    className="section-icon section-tone"
                                    data-accent="tertiary"
                                    aria-hidden="true"
                                >
                                    <HiMail className="size-5" aria-hidden />
                                </span>
                                Email
                            </span>
                            <button
                                type="button"
                                onClick={handleCopyEmail}
                                aria-label={
                                    emailCopied
                                        ? "Email address copied"
                                        : "Copy email address"
                                }
                                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-(--border) bg-surface-bar px-2 py-1 font-mono text-[0.6875rem] font-medium text-content-muted transition-colors hover:border-tertiary/45 hover:text-tertiary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tertiary/70"
                            >
                                {emailCopied ? (
                                    <>
                                        <HiCheck
                                            aria-hidden="true"
                                            className="h-3.5 w-3.5 text-secondary"
                                        />
                                        <span className="text-secondary">
                                            Copied
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <HiClipboardCopy
                                            aria-hidden="true"
                                            className="h-3.5 w-3.5"
                                        />
                                        <span>Copy</span>
                                    </>
                                )}
                            </button>
                        </div>
                        <a
                            href={`mailto:${AUTHOR_EMAIL}`}
                            className="font-mono text-sm font-bold text-heading transition-colors hover:text-tertiary focus-visible:rounded-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tertiary/70"
                        >
                            {AUTHOR_EMAIL}
                        </a>
                        <output aria-live="polite" className="sr-only">
                            {emailCopied ? "Email copied to clipboard" : ""}
                        </output>
                    </div>

                    <a
                        href={LINKEDIN_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-accent="primary"
                        className="surface-card card-chrome card-hover card-top-rim group flex flex-col justify-between gap-3 rounded-lg p-4 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/70"
                        onPointerMove={handleCardSpotlightMove}
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-heading">
                                <span
                                    className="section-icon section-tone"
                                    data-accent="primary"
                                    aria-hidden="true"
                                >
                                    <FaLinkedin
                                        className="size-5"
                                        aria-hidden
                                    />
                                </span>
                                LinkedIn
                            </span>
                            <HiArrowRight
                                aria-hidden="true"
                                className="h-3.5 w-3.5 text-content-muted transition-transform duration-150 group-hover:translate-x-[2px] group-hover:text-primary motion-reduce:transform-none"
                            />
                        </div>
                        <span className="font-mono text-sm font-bold text-heading transition-colors group-hover:text-primary">
                            /in/masomh
                        </span>
                    </a>

                    <a
                        href={GITHUB_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="surface-card card-hover group flex flex-col justify-between gap-3 rounded-lg p-4 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-(--border-strong)"
                        onPointerMove={handleCardSpotlightMove}
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-heading">
                                <span
                                    className="section-icon inline-flex items-center justify-center rounded-lg border border-(--border) bg-(--surface-overlay) text-heading shadow-[inset_0_1px_0_var(--specular-top)]"
                                    aria-hidden="true"
                                >
                                    <SiGithub className="size-5" aria-hidden />
                                </span>
                                GitHub
                            </span>
                            <HiArrowRight
                                aria-hidden="true"
                                className="h-3.5 w-3.5 text-content-muted transition-transform duration-150 group-hover:translate-x-[2px] group-hover:text-heading motion-reduce:transform-none"
                            />
                        </div>
                        <span className="font-mono text-sm font-bold text-heading transition-colors group-hover:text-content">
                            @masomh-personal
                        </span>
                    </a>
                </div>
            </PageSection>
        </PageContainer>
    );
}
