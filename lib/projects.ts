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
            "A focused collection of 18 classic and systems-grade data structures built from scratch with modern TypeScript, strict contracts, and tree-shakeable subpath exports. Designed to bring clean syntax, predictable Big-O behavior, and zero runtime bloat to Node.js, Bun, Deno, and browser apps.",
        status: "alpha",
        statusLabel: "v0.1.0-alpha.1",
        version: "0.1.0-alpha.1",
        accent: "primary",
        href: "/projects/stellar-ds",
        docsUrl: "https://stellar-ds.hamadeh.dev",
        repoUrl: "https://github.com/masomh-personal/stellar-ds",
        npmPackage: "stellar-ds",
        installCommand: "bun add stellar-ds@next",
        focusAreas: [
            "TypeScript-Native",
            "Zero Dependencies",
            "Pure ESM",
            "18 Structures",
            "20 Subpath Exports",
        ],
        highlights: [
            "Every structure shares a consistent API contract (size, isEmpty, clear, iterable, toArray) with fail-fast structural iteration.",
            "Tree-shakeable per-structure subpath exports (stellar-ds/lru-cache, stellar-ds/trie, stellar-ds/graph, and 17 more) with sideEffects: false.",
            "Verified across 258 unit tests, Node ESM smoke checks, and publint package validation.",
        ],
    },
    {
        slug: "temporal-date-library",
        name: "Temporal Date Library",
        tagline:
            "Ergonomic date, time, and timezone utilities built on the TC39 Temporal standard",
        summary:
            "An upcoming TypeScript library exploring clean, immutable calendar and duration workflows on top of the modern Temporal API. Built to make timezone-aware scheduling, formatting, and business-day arithmetic predictable without legacy Date pitfalls.",
        status: "in-progress",
        statusLabel: "Up Next",
        accent: "violet",
        focusAreas: [
            "TC39 Temporal",
            "Immutable APIs",
            "Timezone Safety",
            "Strict TypeScript",
            "Zero Dependencies",
        ],
        highlights: [
            "Designed around Temporal.PlainDate, Temporal.ZonedDateTime, and Temporal.Duration instead of mutable Date instances.",
            "Focused on small, composable helpers for scheduling, recurrence, and human-readable intervals.",
            "Same engineering bar as stellar-ds: pure ESM, strict typing, thorough edge-case tests, and clean documentation.",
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
