import { TrieMap } from "stellar-ds/trie";
import { normalizeSearchQuery } from "./blog-search";

export interface SuggestionSourceItem {
    title: string;
    tags?: readonly string[];
}

export type SearchSuggestionKind = "tag" | "title";

export interface SearchSuggestion {
    label: string;
    kind: SearchSuggestionKind;
    weight: number;
}

export interface SearchSuggestionOption {
    label: string;
    kind: SearchSuggestionKind;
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
 * Builds a `TrieMap`-backed prefix index from tags, full titles, and title
 * word tokens so `/blog` and `/practice` search boxes offer O(m + k)
 * autocomplete whether the user types a topic tag, title start, or keyword.
 */
export function buildSuggestionTrie(
    items: readonly SuggestionSourceItem[]
): TrieMap<SearchSuggestion[]> {
    const trie = new TrieMap<SearchSuggestion[]>();

    const addEntry = (
        rawKey: string,
        label: string,
        kind: SearchSuggestionKind,
        weight: number
    ): void => {
        const key = rawKey.trim().toLowerCase();
        if (key.length < MIN_TERM_LENGTH) {
            return;
        }
        const bucket = trie.get(key) ?? [];
        const existingIndex = bucket.findIndex(
            (entry) =>
                entry.label.toLowerCase() === label.toLowerCase() &&
                entry.kind === kind
        );
        if (existingIndex >= 0) {
            const existing = bucket[existingIndex];
            if (existing && weight > existing.weight) {
                bucket[existingIndex] = { label, kind, weight };
            }
        } else {
            bucket.push({ label, kind, weight });
            trie.set(key, bucket);
        }
    };

    for (const item of items) {
        const cleanTitle = item.title.trim();
        if (cleanTitle) {
            addEntry(cleanTitle, cleanTitle, "title", 2);
            for (const token of extractTitleTokens(cleanTitle)) {
                addEntry(token, cleanTitle, "title", 1.5);
            }
        }

        for (const tag of item.tags ?? []) {
            const cleanTag = tag.trim().toLowerCase();
            if (cleanTag) {
                addEntry(cleanTag, cleanTag, "tag", 3);
            }
        }
    }

    return trie;
}

/**
 * Queries a prebuilt `TrieMap` for up to `limit` prefix suggestions matching
 * the normalized user input.
 */
export function getPrefixSuggestions(
    trie: TrieMap<SearchSuggestion[]>,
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
    for (const [, bucket] of trie.prefixEntries(normalized)) {
        for (const suggestion of bucket) {
            if (suggestion.label.toLowerCase() === normalized) {
                continue;
            }
            const dedupeKey = `${suggestion.kind}:${suggestion.label.toLowerCase()}`;
            const current = matches.get(dedupeKey);
            if (!current || suggestion.weight > current.weight) {
                matches.set(dedupeKey, suggestion);
            }
        }
    }

    return [...matches.values()]
        .sort((a, b) => b.weight - a.weight || a.label.localeCompare(b.label))
        .slice(0, limit)
        .map(({ label, kind }) => ({ label, kind }));
}
