import type { CardAccent } from "@/components/ui/Card";

export type ProjectStatus = "active" | "alpha" | "in-progress";

export interface ProjectEntry {
    slug: string;
    name: string;
    tagline: string;
    status: ProjectStatus;
    statusLabel?: string;
    accent: CardAccent;
    /** Path under `public/`. Copied from the project's own docs site. */
    logo?: string;
    /** Internal project page route. */
    href?: string;
    caseStudyHref?: string;
    docsUrl?: string;
    repoUrl?: string;
    npmPackage?: string;
    installCommand?: string;
    /** Extra command palette search terms. */
    keywords: readonly string[];
    /** Problems the project solves. */
    uses?: readonly string[];
    /** Why it exists. May mark code with backticks. */
    story?: string;
}

/** A published library with its own page. */
export interface LibraryProject extends ProjectEntry {
    href: string;
    logo: string;
    caseStudyHref: string;
    docsUrl: string;
    repoUrl: string;
    npmPackage: string;
    installCommand: string;
    pageTitle: string;
    uses: readonly string[];
    story: string;
    /** File names in `lib/library-examples/`, without the extension. */
    examples: readonly string[];
}

export const STELLAR_DS: LibraryProject = {
    slug: "stellar-ds",
    name: "stellar-ds",
    tagline:
        "The data structures JavaScript doesn't ship. Typed, with zero dependencies.",
    status: "active",
    accent: "primary",
    logo: "/branding/stellar-ds.svg",
    href: "/projects/stellar-ds",
    caseStudyHref: "/projects/stellar-ds/case-study",
    docsUrl: "https://stellar-ds.hamadeh.dev",
    repoUrl: "https://github.com/masomh-personal/stellar-ds",
    npmPackage: "stellar-ds",
    installCommand: "bun add stellar-ds",
    keywords: [
        "typescript",
        "data structures",
        "zero dependencies",
        "pure esm",
        "slsa provenance",
    ],
    pageTitle: "stellar-ds: Typed Data Structures for TypeScript",
    uses: [
        "Keeping a cache from growing forever",
        "Always running the most urgent job first",
        "Finding everything that starts with what someone typed",
        "Spotting overlapping bookings",
    ],
    story: "`Array`, `Map` and `Set` cover most of what I need. Then a cache needs a size limit, and suddenly I'm writing an eviction policy in the middle of a feature about user profiles. I missed having something like Java's Collections Framework in TypeScript, so I built it.",
    examples: ["lru-cache", "priority-queue"],
};

export const STELLAR_TIME: LibraryProject = {
    slug: "stellar-time",
    name: "stellar-time",
    tagline:
        "Appointment slots, business deadlines and recurring schedules, built on Temporal.",
    status: "active",
    accent: "violet",
    logo: "/branding/stellar-time.svg",
    href: "/projects/stellar-time",
    caseStudyHref: "/projects/stellar-time/case-study",
    docsUrl: "https://stellar-time.hamadeh.dev",
    repoUrl: "https://github.com/masomh-personal/stellar-time",
    npmPackage: "stellar-time",
    installCommand: "bun add stellar-time",
    keywords: [
        "temporal",
        "tc39 temporal",
        "zero wrapper classes",
        "zero dependencies",
        "scheduling",
        "slsa provenance",
    ],
    pageTitle: "stellar-time: Scheduling Built on Temporal",
    uses: [
        "Finding a time everyone is free, across time zones",
        "Promising a reply within four business hours",
        "Running recurring meetings and cron jobs",
        "Handling the hour that happens twice when clocks change",
    ],
    story: "You book a pickup for 1:30 a.m. on the night the clocks go back. Which 1:30 did you mean? `Temporal` gives JavaScript the right building blocks, but I still wanted help with the scheduling questions on top. I also didn't want another date class to convert in and out of.",
    examples: ["available-slots", "business-hours"],
};

const LIBRARY_PROJECTS: readonly LibraryProject[] = [STELLAR_DS, STELLAR_TIME];

export const PROJECTS: readonly ProjectEntry[] = LIBRARY_PROJECTS;

export function getLibraryProjects(): readonly LibraryProject[] {
    return LIBRARY_PROJECTS;
}

export function getActiveProjects(): ProjectEntry[] {
    return PROJECTS.filter((project) => project.status !== "in-progress");
}

export function getUpcomingProjects(): ProjectEntry[] {
    return PROJECTS.filter((project) => project.status === "in-progress");
}

export function getProjectBySlug(slug: string): ProjectEntry | undefined {
    return PROJECTS.find((project) => project.slug === slug);
}

export function getProjectRoutes(): string[] {
    return [
        "/projects",
        ...PROJECTS.flatMap(({ href, caseStudyHref }) =>
            [href, caseStudyHref].filter((path) => path !== undefined)
        ),
        "/projects/hamadeh-dev/case-study",
    ];
}
