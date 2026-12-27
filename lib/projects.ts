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

/** One problem a library solves, shown with the code that solves it. */
export interface LibraryScenario {
    /** The structures or functions the example is about, as imported. */
    apis: readonly string[];
    use: string;
    /** What you would write without the library. */
    instead: string;
    /** What the example does. */
    result: string;
    note?: string;
    /** File name in `lib/library-examples/`, without the extension. */
    example: string;
}

/** True of every published library. */
export const LIBRARY_GUARANTEES = [
    {
        id: "dependencies",
        title: "Zero dependencies",
        detail: "Nothing else comes with it",
    },
    {
        id: "imports",
        title: "Small imports",
        detail: "Take only what you use",
    },
    {
        id: "provenance",
        title: "npm provenance",
        detail: "Published straight from CI",
    },
    {
        id: "license",
        title: "MIT licensed",
        detail: "Free for commercial use",
    },
] as const;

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
    /** File names in `lib/library-examples/`, one per scenario. */
    examples: readonly string[];
    /** Continues `story` on the library page only. May mark code with backticks. */
    storyDetail: string;
    /** What a project needs before it can use the library. */
    requirement?: string;
    /** One per entry in `uses`, in the same order. */
    scenarios: readonly LibraryScenario[];
}

const STELLAR_DS_SCENARIOS: readonly LibraryScenario[] = [
    {
        apis: ["LRUCache"],
        use: "Keeping a cache from growing forever",
        instead: "Tracking what was used last and evicting by hand.",
        result: "Ada was read recently, so Alan makes room for Grace.",
        example: "lru-cache",
    },
    {
        apis: ["PriorityQueue"],
        use: "Always running the most urgent job first",
        instead: "Sorting the array again after every insert.",
        result: "The card is charged before the newsletter goes out.",
        example: "priority-queue",
    },
    {
        apis: ["RadixTree"],
        use: "Finding everything that starts with what someone typed",
        instead: "Checking every key on every keystroke.",
        result: "Typing “ca” finds the cart and the catalog, not checkout.",
        note: "The search on this site runs on it. Press ⌘K or Ctrl+K to try it.",
        example: "prefix-search",
    },
    {
        apis: ["IntervalMultiMap"],
        use: "Spotting overlapping bookings",
        instead: "Comparing each new booking with every other one.",
        result: "A clash is caught, and back-to-back meetings are fine.",
        example: "overlapping-bookings",
    },
];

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
    uses: STELLAR_DS_SCENARIOS.map((scenario) => scenario.use),
    story: "`Array`, `Map` and `Set` cover most of what I need. Then a cache needs a size limit, and suddenly I'm writing an eviction policy in the middle of a feature about user profiles. I missed having something like Java's Collections Framework in TypeScript, so I built it.",
    storyDetail:
        "The bar for adding a structure is one question: when would I actually use this at work? If I couldn't answer it, it stayed out. I also wanted swapping one for another to be easy, so moving from an LRU cache to an LFU one keeps the same `get` and `set` calls.",
    examples: STELLAR_DS_SCENARIOS.map((scenario) => scenario.example),
    scenarios: STELLAR_DS_SCENARIOS,
};

const STELLAR_TIME_SCENARIOS: readonly LibraryScenario[] = [
    {
        apis: ["eachAvailableSlot"],
        use: "Finding a time everyone is free, across time zones",
        instead:
            "Converting every calendar to one time zone and hunting for gaps.",
        result: "New York and London first overlap at 9:00 New York time.",
        example: "available-slots",
    },
    {
        apis: ["addBusinessHours"],
        use: "Promising a reply within four business hours",
        instead: "Special-casing weekends, holidays and closing time.",
        result: "A Thursday 4 p.m. ticket is due Monday at noon, after the holiday weekend.",
        example: "business-hours",
    },
    {
        apis: ["parseRecurrenceSet", "parseCron"],
        use: "Running recurring meetings and cron jobs",
        instead: "Expanding repeat rules and cron strings yourself.",
        result: "The cancelled meeting is skipped, and the job next runs on Monday at 9:00.",
        example: "recurring-schedules",
    },
    {
        apis: ["classifyWallTime"],
        use: "Handling the hour that happens twice when clocks change",
        instead: "Silently getting one of the two, maybe the wrong one.",
        result: "1:30 comes back as ambiguous, with both options, so you can ask.",
        example: "repeated-hour",
    },
];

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
    uses: STELLAR_TIME_SCENARIOS.map((scenario) => scenario.use),
    story: "You book a pickup for 1:30 a.m. on the night the clocks go back. Which 1:30 did you mean? `Temporal` gives JavaScript the right building blocks, but I still wanted help with the scheduling questions on top. I also didn't want another date class to convert in and out of.",
    storyDetail:
        "Most bookings have exactly one right answer. The awkward ones have two, or none, and I don't think a date library should guess for you. `classifyWallTime` tells you which case you've got, and what happens next stays your call.",
    requirement: "Needs `Temporal`, built into your runtime or polyfilled.",
    examples: STELLAR_TIME_SCENARIOS.map((scenario) => scenario.example),
    scenarios: STELLAR_TIME_SCENARIOS,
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
