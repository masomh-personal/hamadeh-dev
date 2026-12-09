import type { CardAccent } from "@/components/ui/Card";

export type ProjectStatus = "active" | "alpha" | "in-progress";

export interface ProjectEntry {
    slug: string;
    name: string;
    tagline: string;
    summary: string;
    status: ProjectStatus;
    statusLabel: string;
    version?: string;
    accent: CardAccent;
    /** Internal showcase route when the project has an interactive page. */
    href?: string;
    docsUrl?: string;
    repoUrl?: string;
    npmPackage?: string;
    installCommand?: string;
    focusAreas: readonly string[];
    highlights: readonly string[];
}

export const PROJECTS: readonly ProjectEntry[] = [
    {
        slug: "stellar-ds",
        name: "stellar-ds",
        tagline: "Zero-dependency, pure-ESM, TypeScript-native data structures",
        summary:
            "A focused collection of 18 classic and systems-grade data structures built from scratch with modern TypeScript, strict contracts, and tree-shakeable subpath exports. Published GA with SLSA v1 provenance to bring clean syntax, predictable Big-O behavior, and zero runtime bloat to Node.js, Bun, Deno, and browser apps.",
        status: "active",
        statusLabel: "v1.0.1",
        version: "1.0.1",
        accent: "primary",
        href: "/projects/stellar-ds",
        docsUrl: "https://stellar-ds.hamadeh.dev",
        repoUrl: "https://github.com/masomh-personal/stellar-ds",
        npmPackage: "stellar-ds",
        installCommand: "bun add stellar-ds",
        focusAreas: [
            "TypeScript-Native",
            "Zero Dependencies",
            "Pure ESM",
            "18 Structures",
            "SLSA Provenance",
        ],
        highlights: [
            "Every structure shares a consistent API contract (size, isEmpty, clear, iterable, toArray) with fail-fast structural iteration.",
            "Tree-shakeable per-structure subpath exports (stellar-ds/lru-cache, stellar-ds/trie, stellar-ds/graph, and 17 more) with sideEffects: false.",
            "Verified across 258 unit tests, Node ESM smoke checks, publint validation, and SLSA v1 OIDC Trusted Publishing.",
        ],
    },
    {
        slug: "stellar-time",
        name: "stellar-time",
        tagline:
            "Zero-dependency, pure-ESM date, time, and scheduling utilities built on TC39 Temporal",
        summary:
            "12 tree-shakeable ESM subpath exports built directly on TC39 Stage 4 Temporal with zero wrapper classes. Covers token formatting, strict parsing, calendar grids, DST-safe timezone inspection, free-busy intervals, business-day SLAs, RFC 5545 recurrence rules, and cron schedules.",
        status: "active",
        statusLabel: "v1.0.1",
        version: "1.0.1",
        accent: "violet",
        href: "/projects/stellar-time",
        docsUrl: "https://stellar-time.hamadeh.dev",
        repoUrl: "https://github.com/masomh-personal/stellar-time",
        npmPackage: "stellar-time",
        installCommand: "bun add stellar-time",
        focusAreas: [
            "TC39 Temporal",
            "Zero Wrapper Classes",
            "Zero Dependencies",
            "12 Subpath Exports",
            "SLSA Provenance",
        ],
        highlights: [
            "Pure functions operating directly on Temporal.PlainDate, PlainDateTime, ZonedDateTime, Instant, and Duration with no custom wrapper types.",
            "DST-safe timezone classification (unique, ambiguous, skipped), interval set algebra, business-day SLA calendars, RFC 5545 RRULEs, and cron schedules.",
            "Verified across 116 unit tests, Node native and polyfill smoke checks, and SLSA v1 OIDC Trusted Publishing.",
        ],
    },
];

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
        ...PROJECTS.flatMap((project) => (project.href ? [project.href] : [])),
    ];
}
