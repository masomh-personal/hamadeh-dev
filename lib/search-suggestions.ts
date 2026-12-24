import { RadixTree } from "stellar-ds/radix-tree";
import { normalizeSearchQuery } from "./blog-search";
import { formatReadingTime } from "./reading-time";

export interface SuggestionSourceItem {
    slug: string;
    title: string;
    readingTimeMinutes: number;
    tags?: readonly string[];
}

/** Routing and labels owned by the listing that builds the index. */
export interface SuggestionResolvers {
    itemHref: (slug: string) => string;
    tagHref: (tag: string) => string;
    tagLabel: (tag: string) => string;
}

export type SearchSuggestionKind = "tag" | "title";

export interface SearchSuggestionOption {
    label: string;
    kind: SearchSuggestionKind;
    href: string;
    meta?: string;
}

export interface SearchSuggestion extends SearchSuggestionOption {
    weight: number;
}

const MIN_TERM_LENGTH = 2;

const STOPWORDS = new Set([
    "a",
    "an",
    "and",
    "are",
    "as",
    "at",
    "be",
    "by",
    "for",
    "from",
    "how",
    "in",
    "is",
    "it",
    "not",
    "of",
    "on",
    "or",
    "the",
    "to",
    "vs",
    "why",
    "with",
]);

function extractTitleTokens(title: string): string[] {
    return title
        .toLowerCase()
        .split(/[^a-z0-9-]+/i)
        .filter(
            (token) => token.length >= MIN_TERM_LENGTH && !STOPWORDS.has(token)
        );
}

/**
 * Builds a path-compressed `RadixTree` prefix index from tags, full titles,
 * and title word tokens so `/blog` and `/practice` search boxes offer O(m + k)
 * autocomplete with compact edge storage whether the user types a topic tag,
 * title start, or keyword.
 */
export function buildSuggestionIndex(
    items: readonly SuggestionSourceItem[],
    { itemHref, tagHref, tagLabel }: SuggestionResolvers
): RadixTree<SearchSuggestion[]> {
    const index = new RadixTree<SearchSuggestion[]>();

    const addEntry = (rawKey: string, entry: SearchSuggestion): void => {
        const key = rawKey.trim().toLowerCase();
        if (key.length < MIN_TERM_LENGTH) {
            return;
        }
        const bucket = index.get(key) ?? [];
        // Every title and tag has its own href, so it identifies the entry.
        if (!bucket.some((existing) => existing.href === entry.href)) {
            bucket.push(entry);
            index.set(key, bucket);
        }
    };

    for (const item of items) {
        const cleanTitle = item.title.trim();
        if (cleanTitle) {
            const option = {
                label: cleanTitle,
                kind: "title",
                href: itemHref(item.slug),
                meta: formatReadingTime(item.readingTimeMinutes),
            } as const;
            addEntry(cleanTitle, { ...option, weight: 2 });
            for (const token of extractTitleTokens(cleanTitle)) {
                addEntry(token, { ...option, weight: 1.5 });
            }
        }

        for (const tag of item.tags ?? []) {
            const cleanTag = tag.trim().toLowerCase();
            if (cleanTag) {
                const entry = {
                    label: tagLabel(cleanTag),
                    kind: "tag",
                    href: tagHref(cleanTag),
                    meta: "Topic",
                    weight: 3,
                } as const;
                addEntry(cleanTag, entry);
                addEntry(cleanTag.replaceAll("-", " "), entry);
            }
        }
    }

    return index;
}

/**
 * Queries a prebuilt `RadixTree` for up to `limit` prefix suggestions matching
 * the normalized user input.
 */
export function getPrefixSuggestions(
    index: RadixTree<SearchSuggestion[]>,
    rawQuery: string,
    limit = 6
): SearchSuggestionOption[] {
    if (limit <= 0) {
        return [];
    }

    const normalized = normalizeSearchQuery(rawQuery).toLowerCase();
    if (normalized.length < MIN_TERM_LENGTH) {
        return [];
    }

    const matches = new Map<string, SearchSuggestion>();
    for (const [, bucket] of index.prefixEntries(normalized)) {
        for (const suggestion of bucket) {
            const current = matches.get(suggestion.href);
            if (!current || suggestion.weight > current.weight) {
                matches.set(suggestion.href, suggestion);
            }
        }
    }

    return [...matches.values()]
        .sort((a, b) => b.weight - a.weight || a.label.localeCompare(b.label))
        .slice(0, limit)
        .map(({ weight: _weight, ...option }) => option);
}
