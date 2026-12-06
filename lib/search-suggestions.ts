import { TrieMap } from "stellar-ds/trie";
import { normalizeSearchQuery } from "./blog-search";

export interface SuggestionSourceItem {
    title: string;
    tags?: readonly string[];
}

export interface SearchSuggestion {
    label: string;
    weight: number;
}

const MIN_TERM_LENGTH = 2;

/**
 * Builds a `TrieMap`-backed prefix index from content titles and tags so
 * `/blog` and `/practice` search boxes can offer O(m + k) autocomplete.
 */
export function buildSuggestionTrie(
    items: readonly SuggestionSourceItem[]
): TrieMap<SearchSuggestion> {
    const trie = new TrieMap<SearchSuggestion>();

    const upsert = (rawKey: string, label: string, weight: number): void => {
        const key = rawKey.trim().toLowerCase();
        if (key.length < MIN_TERM_LENGTH) {
            return;
        }
        const existing = trie.get(key);
        if (!existing || weight > existing.weight) {
            trie.set(key, { label, weight });
        }
    };

    for (const item of items) {
        const cleanTitle = item.title.trim();
        if (cleanTitle) {
            upsert(cleanTitle, cleanTitle, 2);
        }

        for (const tag of item.tags ?? []) {
            const cleanTag = tag.trim().toLowerCase();
            if (cleanTag) {
                upsert(cleanTag, cleanTag, 3);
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
    trie: TrieMap<SearchSuggestion>,
    rawQuery: string,
    limit = 5
): string[] {
    if (limit <= 0) {
        return [];
    }

    const normalized = normalizeSearchQuery(rawQuery).toLowerCase();
    if (normalized.length < MIN_TERM_LENGTH) {
        return [];
    }

    const matches = new Map<string, SearchSuggestion>();
    for (const [, suggestion] of trie.prefixEntries(normalized)) {
        if (suggestion.label.toLowerCase() === normalized) {
            continue;
        }
        const dedupeKey = suggestion.label.toLowerCase();
        const current = matches.get(dedupeKey);
        if (!current || suggestion.weight > current.weight) {
            matches.set(dedupeKey, suggestion);
        }
    }

    return [...matches.values()]
        .sort((a, b) => b.weight - a.weight || a.label.localeCompare(b.label))
        .slice(0, limit)
        .map((entry) => entry.label);
}
