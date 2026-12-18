import { RadixTree } from "stellar-ds/radix-tree";
import { normalizeSearchQuery } from "./blog-search";
import { PROJECTS } from "./projects";
import { AUTHOR_EMAIL } from "./site";

export type CommandCategory =
    | "projects"
    | "pages"
    | "writing"
    | "practice"
    | "actions";

export type CommandActionKind =
    | "navigate"
    | "external"
    | "toggle-theme"
    | "copy-email";

export interface CommandItem {
    id: string;
    title: string;
    subtitle?: string;
    category: CommandCategory;
    href?: string;
    action: CommandActionKind;
    keywords: readonly string[];
    meta?: string;
    priority: number;
}

export interface CommandIndexPageEntry {
    href: string;
    title: string;
    subtitle: string;
    keywords: readonly string[];
}

export interface CommandIndexProjectEntry {
    slug: string;
    title: string;
    subtitle: string;
    href: string;
    keywords: readonly string[];
}

export interface CommandIndexPostEntry {
    slug: string;
    title: string;
    excerpt: string;
    tags: readonly string[];
}

export interface CommandIndexProblemEntry {
    slug: string;
    title: string;
    excerpt: string;
    tags: readonly string[];
    difficulty: "easy" | "medium" | "hard";
}

export interface CommandIndexPayload {
    pages: readonly CommandIndexPageEntry[];
    projects: readonly CommandIndexProjectEntry[];
    posts: readonly CommandIndexPostEntry[];
    problems: readonly CommandIndexProblemEntry[];
}

export interface CommandSearchIndex {
    items: readonly CommandItem[];
    radixTree: RadixTree<CommandItem[]>;
}

export interface CommandGroup {
    category: CommandCategory;
    label: string;
    items: CommandItem[];
}

const MIN_TOKEN_LENGTH = 2;

const CATEGORY_ORDER: readonly CommandCategory[] = [
    "projects",
    "pages",
    "writing",
    "practice",
    "actions",
];

const CATEGORY_LABELS: Record<CommandCategory, string> = {
    projects: "Projects",
    pages: "Pages",
    writing: "Writing",
    practice: "Coding Practice",
    actions: "Actions",
};

export const DEFAULT_COMMAND_PAGES: readonly CommandIndexPageEntry[] = [
    {
        href: "/",
        title: "Home",
        subtitle: "Portfolio overview, featured projects, and recent notes",
        keywords: ["home", "portfolio", "overview", "start"],
    },
    {
        href: "/projects",
        title: "Projects",
        subtitle: "Shipped open-source TypeScript libraries and workbenches",
        keywords: ["projects", "open-source", "libraries", "work", "showcase"],
    },
    {
        href: "/blog",
        title: "Blog",
        subtitle: "Engineering notes on software design and systems tradeoffs",
        keywords: ["blog", "writing", "articles", "posts", "notes"],
    },
    {
        href: "/practice",
        title: "Coding Practice",
        subtitle:
            "Algorithm and data structure solutions with tested TypeScript",
        keywords: ["practice", "algorithms", "leetcode", "dsa", "problems"],
    },
    {
        href: "/about",
        title: "About",
        subtitle: "Experience, engineering background, and contact details",
        keywords: ["about", "bio", "career", "experience", "resume", "contact"],
    },
    {
        href: "/components",
        title: "Components",
        subtitle: "Interactive design system and UI component showcase",
        keywords: ["components", "ui", "design-system", "tokens"],
    },
];

const STATIC_ACTIONS: readonly CommandItem[] = [
    {
        id: "action:toggle-theme",
        title: "Toggle theme",
        subtitle: "Switch between dark and light appearance",
        category: "actions",
        action: "toggle-theme",
        keywords: ["theme", "dark", "light", "mode", "appearance", "color"],
        meta: "Action",
        priority: 80,
    },
    {
        id: "action:copy-email",
        title: "Copy email address",
        subtitle: AUTHOR_EMAIL,
        category: "actions",
        action: "copy-email",
        keywords: ["email", "contact", "copy", "mail", "hire", "reach"],
        meta: "Copy",
        priority: 75,
    },
    {
        id: "action:rss-feed",
        title: "Open RSS feed",
        subtitle: "Subscribe to blog updates via /blog/rss.xml",
        category: "actions",
        href: "/blog/rss.xml",
        action: "external",
        keywords: ["rss", "feed", "xml", "subscribe", "syndication"],
        meta: "RSS",
        priority: 70,
    },
];

function tokenize(value: string): string[] {
    return value
        .toLowerCase()
        .split(/[^a-z0-9-]+/i)
        .flatMap((part) => {
            if (!part) {
                return [];
            }
            const subparts = part.includes("-") ? part.split("-") : [];
            return [part, ...subparts];
        })
        .filter((token) => token.length >= MIN_TOKEN_LENGTH);
}

function formatDifficulty(difficulty: "easy" | "medium" | "hard"): string {
    return difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
}

/**
 * Builds the flat list of searchable command items from the static index
 * payload (or falls back to built-in pages, projects, and actions while
 * loading).
 */
export function buildCommandItems(
    payload: CommandIndexPayload | null
): CommandItem[] {
    const pages = payload?.pages ?? DEFAULT_COMMAND_PAGES;
    const projects: readonly CommandIndexProjectEntry[] =
        payload?.projects ??
        PROJECTS.filter((project) => project.href).map((project) => ({
            slug: project.slug,
            title: project.name,
            subtitle: project.tagline,
            href: project.href ?? "/projects",
            keywords: [
                project.slug,
                ...project.focusAreas.map((area) => area.toLowerCase()),
            ],
        }));

    const projectItems: CommandItem[] = projects.map((project) => ({
        id: `project:${project.slug}`,
        title: project.title,
        subtitle: project.subtitle,
        category: "projects",
        href: project.href,
        action: "navigate",
        keywords: project.keywords,
        meta: "Showcase",
        priority: 100,
    }));

    const pageItems: CommandItem[] = pages.map((page) => ({
        id: `page:${page.href}`,
        title: page.title,
        subtitle: page.subtitle,
        category: "pages",
        href: page.href,
        action: "navigate",
        keywords: page.keywords,
        priority: 90,
    }));

    const postItems: CommandItem[] = (payload?.posts ?? []).map((post) => ({
        id: `writing:${post.slug}`,
        title: post.title,
        subtitle: post.excerpt,
        category: "writing",
        href: `/blog/${post.slug}`,
        action: "navigate",
        keywords: [...post.tags, post.slug],
        priority: 60,
    }));

    const problemItems: CommandItem[] = (payload?.problems ?? []).map(
        (problem) => ({
            id: `practice:${problem.slug}`,
            title: problem.title,
            subtitle: problem.excerpt,
            category: "practice",
            href: `/practice/${problem.slug}`,
            action: "navigate",
            keywords: [...problem.tags, problem.difficulty, problem.slug],
            meta: formatDifficulty(problem.difficulty),
            priority: 50,
        })
    );

    return [
        ...projectItems,
        ...pageItems,
        ...postItems,
        ...problemItems,
        ...STATIC_ACTIONS,
    ];
}

/**
 * Indexes command items into a `stellar-ds/radix-tree` prefix index over full
 * titles, title tokens, keywords/tags, and category labels.
 */
export function buildCommandIndex(
    items: readonly CommandItem[]
): CommandSearchIndex {
    const radixTree = new RadixTree<CommandItem[]>();

    const addKey = (rawKey: string, item: CommandItem): void => {
        const key = rawKey.trim().toLowerCase();
        if (key.length < MIN_TOKEN_LENGTH) {
            return;
        }
        const bucket = radixTree.get(key);
        if (!bucket) {
            radixTree.set(key, [item]);
            return;
        }
        if (!bucket.some((existing) => existing.id === item.id)) {
            bucket.push(item);
        }
    };

    for (const item of items) {
        addKey(item.title, item);
        addKey(CATEGORY_LABELS[item.category], item);

        for (const token of tokenize(item.title)) {
            addKey(token, item);
        }

        for (const keyword of item.keywords) {
            addKey(keyword, item);
            for (const token of tokenize(keyword)) {
                addKey(token, item);
            }
        }
    }

    return { items, radixTree };
}

function getDefaultResults(
    items: readonly CommandItem[],
    limit: number
): CommandItem[] {
    const byCategory = new Map<CommandCategory, CommandItem[]>();
    for (const item of items) {
        const list = byCategory.get(item.category) ?? [];
        list.push(item);
        byCategory.set(item.category, list);
    }

    const curated: CommandItem[] = [
        ...(byCategory.get("projects") ?? []),
        ...(byCategory.get("pages") ?? []).filter((item) => item.href !== "/"),
        ...(byCategory.get("actions") ?? []),
        ...(byCategory.get("writing") ?? []).slice(0, 3),
        ...(byCategory.get("practice") ?? []).slice(0, 3),
    ];

    return curated.slice(0, limit);
}

/**
 * Searches the prebuilt `RadixTree` index with prefix lookup and a lightweight
 * substring fallback so partial words, acronyms, and multi-word queries rank
 * accurately.
 */
export function searchCommands(
    index: CommandSearchIndex,
    rawQuery: string,
    limit = 20
): CommandItem[] {
    if (limit <= 0) {
        return [];
    }

    const normalized = normalizeSearchQuery(rawQuery).toLowerCase();
    if (!normalized) {
        return getDefaultResults(index.items, limit);
    }

    const queryTokens = normalized.split(" ").filter(Boolean);
    const scores = new Map<string, { item: CommandItem; score: number }>();

    const bump = (item: CommandItem, delta: number): void => {
        const existing = scores.get(item.id);
        if (existing) {
            existing.score += delta;
        } else {
            scores.set(item.id, { item, score: delta });
        }
    };

    // 1. Fast O(m + k) RadixTree prefix lookup for full query and each token
    for (const token of new Set([normalized, ...queryTokens])) {
        if (token.length < MIN_TOKEN_LENGTH) {
            continue;
        }
        for (const [key, bucket] of index.radixTree.prefixEntries(token)) {
            const isExactKey = key === token;
            const bonus = isExactKey ? 35 : 22;
            for (const item of bucket) {
                bump(item, bonus);
            }
        }
    }

    // 2. Substring fallback + phrase scoring across title, keywords, and subtitle
    for (const item of index.items) {
        const titleLower = item.title.toLowerCase();
        const subtitleLower = (item.subtitle ?? "").toLowerCase();
        const keywordsLower = item.keywords.map((k) => k.toLowerCase());

        let matchedTokens = 0;
        let itemScore = 0;

        if (titleLower === normalized) {
            itemScore += 120;
        } else if (titleLower.startsWith(normalized)) {
            itemScore += 80;
        } else if (titleLower.includes(normalized)) {
            itemScore += 45;
        }

        if (keywordsLower.some((k) => k === normalized)) {
            itemScore += 60;
        } else if (keywordsLower.some((k) => k.includes(normalized))) {
            itemScore += 28;
        }

        if (subtitleLower.includes(normalized)) {
            itemScore += 14;
        }

        for (const token of queryTokens) {
            const inTitle = titleLower.includes(token);
            const inKeywords = keywordsLower.some((k) => k.includes(token));
            const inSubtitle = subtitleLower.includes(token);
            if (inTitle || inKeywords || inSubtitle) {
                matchedTokens += 1;
                if (inTitle) {
                    itemScore += 18;
                } else if (inKeywords) {
                    itemScore += 12;
                } else {
                    itemScore += 6;
                }
            }
        }

        if (queryTokens.length > 1 && matchedTokens === queryTokens.length) {
            itemScore += 30;
        }

        if (itemScore > 0) {
            bump(item, itemScore);
        }
    }

    return [...scores.values()]
        .sort(
            (a, b) =>
                b.score - a.score ||
                b.item.priority - a.item.priority ||
                a.item.title.localeCompare(b.item.title)
        )
        .slice(0, limit)
        .map((entry) => entry.item);
}

/**
 * Groups command items in canonical display order for the command palette UI.
 */
export function groupCommandItems(
    items: readonly CommandItem[]
): CommandGroup[] {
    const map = new Map<CommandCategory, CommandItem[]>();
    for (const item of items) {
        const list = map.get(item.category) ?? [];
        list.push(item);
        map.set(item.category, list);
    }

    return CATEGORY_ORDER.flatMap((category) => {
        const groupItems = map.get(category);
        if (!groupItems || groupItems.length === 0) {
            return [];
        }
        return [
            {
                category,
                label: CATEGORY_LABELS[category],
                items: groupItems,
            },
        ];
    });
}
