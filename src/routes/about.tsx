import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { FaLinkedin } from "react-icons/fa";
import {
    HiAcademicCap,
    HiArrowRight,
    HiCheck,
    HiChip,
    HiClipboardCopy,
    HiCode,
    HiLightningBolt,
    HiMail,
    HiUser,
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

const SECTION_DIVIDER = "hairline-divider my-3";
const TIMELINE_NODE_PAST =
    "absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-primary/60 bg-surface";
const TIMELINE_DATE_TEXT =
    "shrink-0 font-mono text-xs text-content-muted tabular-nums";

const emptySubscribe = (): (() => void) => () => {};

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

            <PageSection className="animate-reveal grid grid-cols-1 gap-4 md:grid-cols-2">
                <article
                    data-accent="primary"
                    className="surface-card radius-card card-chrome accent-bar-static p-5 pl-6"
                >
                    <h2 className="inline-flex items-center gap-2 font-bold text-primary">
                        <HiUser className="h-4 w-4" />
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

                <article
                    data-accent="tertiary"
                    className="surface-card radius-card card-chrome accent-bar-static p-5 pl-6"
                >
                    <h2 className="inline-flex items-center gap-2 font-bold text-tertiary">
                        <HiLightningBolt className="h-4 w-4" />
                        Current Focus
                    </h2>
                    <div className={SECTION_DIVIDER} />
                    <p className="text-content">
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
                </article>
            </PageSection>

            <PageSection
                data-accent="secondary"
                className="animate-reveal surface-card radius-card card-chrome accent-bar-static p-6 pl-7"
                style={{ animationDelay: "60ms" }}
            >
                <h2 className="inline-flex items-center gap-2 font-bold text-secondary">
                    <HiCode className="h-4 w-4" />
                    Experience Highlights
                </h2>
                <div className={SECTION_DIVIDER} />
                <div className="relative mt-5 ml-2.5 space-y-7 border-l border-(--border) pl-6">
                    {EXPERIENCE_ITEMS.map((item) => (
                        <article key={item.role} className="relative">
                            <span
                                aria-hidden="true"
                                className={
                                    item.isCurrent
                                        ? "absolute -left-[33px] top-1 size-4 rounded-full bg-secondary-hover ring-4 ring-secondary/30 shadow-[0_0_12px_2px_color-mix(in_srgb,var(--color-secondary)_75%,transparent),0_0_24px_4px_color-mix(in_srgb,var(--color-secondary)_40%,transparent)]"
                                        : TIMELINE_NODE_PAST
                                }
                            />
                            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="font-semibold text-heading">
                                        {item.role}
                                    </h3>
                                    {item.isCurrent ? (
                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-secondary/35 bg-secondary/12 px-2 py-0.5 font-mono text-[0.6875rem] font-semibold uppercase tracking-wide text-secondary">
                                            <span
                                                aria-hidden="true"
                                                className="h-1.5 w-1.5 rounded-full bg-secondary-hover shadow-[0_0_6px_color-mix(in_srgb,var(--color-secondary)_80%,transparent)]"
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
                            <p className="text-content mt-2">{item.summary}</p>
                        </article>
                    ))}
                </div>
            </PageSection>

            <PageSection className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <article
                    data-accent="violet"
                    className="surface-card radius-card card-chrome accent-bar-static p-5 pl-6"
                >
                    <h2 className="inline-flex items-center gap-2 font-bold text-violet">
                        <HiAcademicCap className="h-4 w-4" />
                        Education
                    </h2>
                    <div className={SECTION_DIVIDER} />
                    <ul className="text-content mt-3 space-y-2">
                        <li className="flex items-start gap-2">
                            <span
                                aria-hidden="true"
                                className="mt-2 inline-block h-2 w-2 shrink-0 rounded-full bg-violet/70"
                            />
                            <span>
                                <strong>M.S. Software Engineering</strong> (in
                                progress, expected December 2028), Kennesaw
                                State University
                            </span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span
                                aria-hidden="true"
                                className="mt-2 inline-block h-2 w-2 shrink-0 rounded-full bg-violet/70"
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
                                className="mt-2 inline-block h-2 w-2 shrink-0 rounded-full bg-violet/70"
                            />
                            <span>
                                <strong>B.S. Computer Science</strong>, Kennesaw
                                State University (May 2010)
                            </span>
                        </li>
                    </ul>
                </article>

                <article
                    data-accent="secondary"
                    className="surface-card radius-card card-chrome accent-bar-static p-5 pl-6"
                >
                    <h2 className="inline-flex items-center gap-2 font-bold text-secondary">
                        <HiChip className="h-4 w-4" />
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

            <PageSection
                data-accent="primary"
                className="surface-card radius-card card-chrome accent-bar-static p-6 pl-7"
            >
                <h2 className="inline-flex items-center gap-2 font-bold text-primary">
                    <HiMail className="h-4 w-4" />
                    Get in Touch
                </h2>
                <div className={SECTION_DIVIDER} />
                <p className="text-content-muted text-sm">
                    Always happy to connect about software architecture,
                    engineering craft, or interesting projects.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div
                        data-accent="primary"
                        className="surface-card card-chrome accent-bar-static flex flex-col justify-between gap-3 rounded-lg p-4 pl-5"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-primary">
                                <HiMail
                                    aria-hidden="true"
                                    className="h-4 w-4 shrink-0"
                                />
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
                                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-(--border) bg-surface-bar px-2 py-1 font-mono text-[0.6875rem] font-medium text-content-muted transition-colors hover:border-primary/45 hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60"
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
                            className="font-mono text-sm font-medium text-heading transition-colors hover:text-primary focus-visible:rounded-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60"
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
                        data-accent="violet"
                        onPointerMove={handleCardSpotlightMove}
                        className="surface-card card-chrome card-hover accent-bar-hover group flex flex-col justify-between gap-3 rounded-lg p-4 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-violet/60"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-violet">
                                <FaLinkedin
                                    aria-hidden="true"
                                    className="h-4 w-4 shrink-0"
                                />
                                LinkedIn
                            </span>
                            <HiArrowRight
                                aria-hidden="true"
                                className="h-3.5 w-3.5 text-content-muted transition-transform duration-150 group-hover:translate-x-[2px] group-hover:text-violet motion-reduce:transform-none"
                            />
                        </div>
                        <span className="font-mono text-sm font-medium text-heading transition-colors group-hover:text-violet">
                            /in/masomh
                        </span>
                    </a>

                    <a
                        href={GITHUB_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-accent="secondary"
                        onPointerMove={handleCardSpotlightMove}
                        className="surface-card card-chrome card-hover accent-bar-hover group flex flex-col justify-between gap-3 rounded-lg p-4 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-secondary/60"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-secondary">
                                <SiGithub
                                    aria-hidden="true"
                                    className="h-4 w-4 shrink-0"
                                />
                                GitHub
                            </span>
                            <HiArrowRight
                                aria-hidden="true"
                                className="h-3.5 w-3.5 text-content-muted transition-transform duration-150 group-hover:translate-x-[2px] group-hover:text-secondary motion-reduce:transform-none"
                            />
                        </div>
                        <span className="font-mono text-sm font-medium text-heading transition-colors group-hover:text-secondary">
                            @masomh-personal
                        </span>
                    </a>
                </div>
            </PageSection>
        </PageContainer>
    );
}
