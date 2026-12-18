import type { CardAccent } from "@/components/ui/Card";

export type ProjectStatus = "active" | "alpha" | "in-progress";

interface ProjectStat {
    label: string;
    value: string;
}

export interface ProjectEntry {
    slug: string;
    name: string;
    tagline: string;
    compactSummary: string;
    summary: string;
    status: ProjectStatus;
    statusLabel?: string;
    accent: CardAccent;
    /** Internal showcase route when the project has an interactive page. */
    href?: string;
    caseStudyHref?: string;
    docsUrl?: string;
    repoUrl?: string;
    npmPackage?: string;
    installCommand?: string;
    stats?: readonly [ProjectStat, ProjectStat, ProjectStat];
    focusAreas: readonly string[];
    highlights: readonly string[];
}

export const PROJECTS: readonly ProjectEntry[] = [
    {
        slug: "stellar-ds",
        name: "stellar-ds",
        tagline: "Zero-dependency, pure-ESM, TypeScript-native data structures",
        compactSummary:
            "TypeScript data structures for caching, prefix search and graph traversal. Import only what you need.",
        summary:
            "A focused collection of 27 classic and systems-grade data structures built from scratch with modern TypeScript, strict contracts, and 29 tree-shakeable subpath exports. Published with SLSA v1 provenance, the library brings predictable Big-O behavior and zero runtime dependencies to Node.js, Bun, Deno, and browser apps.",
        status: "active",
        accent: "primary",
        href: "/projects/stellar-ds",
        caseStudyHref: "/projects/stellar-ds/case-study",
        docsUrl: "https://stellar-ds.hamadeh.dev",
        repoUrl: "https://github.com/masomh-personal/stellar-ds",
        npmPackage: "stellar-ds",
        installCommand: "bun add stellar-ds",
        stats: [
            { label: "Data structures", value: "27" },
            { label: "Runtime dependencies", value: "0" },
            { label: "Build provenance", value: "SLSA v1" },
        ],
        focusAreas: [
            "TypeScript-Native",
            "Zero Dependencies",
            "Pure ESM",
            "27 Structures",
            "SLSA Provenance",
        ],
        highlights: [
            "Consistent API contract (size, isEmpty, clear, iterable, toArray) with fail-fast structural iteration across 27 structures including BiMap, IntervalTree, RadixTree, SkipList, and CountMinSketch.",
            "Tree-shakeable per-structure subpath exports (29 subpaths, sideEffects: false) plus standalone graph algorithms: BFS, DFS, Topological Sort, Dijkstra, A*, Kruskal MST, SCC, and cycle detection.",
            "Verified with standalone consumer type checks, Red-Black/AVL invariant checks, gzip bundle budgets, and SLSA v1 OIDC Trusted Publishing.",
        ],
    },
    {
        slug: "stellar-time",
        name: "stellar-time",
        tagline:
            "Zero-dependency, pure-ESM Temporal date, time, and scheduling",
        compactSummary:
            "Scheduling tools built on Temporal for time zones, business hours and recurring events.",
        summary:
            "12 tree-shakeable ESM subpath exports built directly on TC39 Stage 4 Temporal with zero wrapper classes. Covers token formatting, strict RFC 3339/9557 and ISO week-date parsing, CLDR locale calendar grids, DST-safe timezone inspection, free-busy intervals, business-day SLAs, RFC 5545 recurrence rules, and Vixie cron schedules.",
        status: "active",
        accent: "violet",
        href: "/projects/stellar-time",
        caseStudyHref: "/projects/stellar-time/case-study",
        docsUrl: "https://stellar-time.hamadeh.dev",
        repoUrl: "https://github.com/masomh-personal/stellar-time",
        npmPackage: "stellar-time",
        installCommand: "bun add stellar-time",
        stats: [
            { label: "ESM modules", value: "12" },
            { label: "Wrapper classes", value: "0" },
            { label: "Temporal proposal", value: "Stage 4" },
        ],
        focusAreas: [
            "TC39 Temporal",
            "Zero Wrapper Classes",
            "Zero Dependencies",
            "12 Subpath Exports",
            "SLSA Provenance",
        ],
        highlights: [
            "Pure functions operating directly on Temporal.PlainDate, PlainDateTime, ZonedDateTime, Instant, and Duration with zero custom wrapper types.",
            "DST-safe wall-time classification, non-drifting interval splits (eachInterval/splitBy), bidirectional business-hour SLAs (add/subtractBusinessHours, nextWorkingTime), RFC 5545 RRULEs, and Vixie cron.",
            "Verified with packed-tarball consumer checks (Node 22/24/26, Bun, TS 6/7), native and polyfilled example execution, gzip budgets, and SLSA v1 OIDC Trusted Publishing.",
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
        ...PROJECTS.flatMap(({ href, caseStudyHref }) =>
            [href, caseStudyHref].filter((path) => path !== undefined)
        ),
        "/projects/hamadeh-dev/case-study",
    ];
}
