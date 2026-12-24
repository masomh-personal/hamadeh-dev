import { useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { LRUCache } from "stellar-ds/lru-cache";
import {
    type BlogBodyIndex,
    normalizeSearchQuery,
    parseBlogBodyIndex,
} from "@/lib/blog-search";

const cachedIndexes = new LRUCache<string, BlogBodyIndex>(8);
const inFlightRequests = new Map<string, Promise<BlogBodyIndex>>();

async function fetchSearchIndex(indexUrl: string): Promise<BlogBodyIndex> {
    try {
        const response = await fetch(indexUrl);
        if (!response.ok) {
            throw new Error(
                `Failed to fetch search index (${response.status})`
            );
        }

        const payload: unknown = await response.json();
        const parsed = parseBlogBodyIndex(payload);
        cachedIndexes.set(indexUrl, parsed);
        return parsed;
    } catch (error) {
        // Lets the next call retry.
        inFlightRequests.delete(indexUrl);
        throw error;
    }
}

function loadSearchIndex(indexUrl: string): Promise<BlogBodyIndex> {
    const cached = cachedIndexes.get(indexUrl);
    if (cached) {
        return Promise.resolve(cached);
    }

    const existing = inFlightRequests.get(indexUrl);
    if (existing) {
        return existing;
    }

    const request = fetchSearchIndex(indexUrl);
    inFlightRequests.set(indexUrl, request);
    return request;
}

type BodyIndexState =
    | { status: "loading" }
    | { status: "failed" }
    | { status: "loaded"; index: BlogBodyIndex };

const LOADING: BodyIndexState = { status: "loading" };

function getInitialIndexState(indexUrl: string): BodyIndexState {
    const index = cachedIndexes.get(indexUrl);
    return index ? { status: "loaded", index } : LOADING;
}

interface UseListingSearchOptions {
    /** Static JSON index route, e.g. `/blog/search-index.json`. */
    indexUrl: string;
    /** Raw search query `q` from the validated route search params. */
    rawUrlQuery: string | null;
    /** Raw companion filter value (e.g. `tag` or `difficulty`) from the URL. */
    rawUrlFilter: string | null;
    /** Builds the router search object for a committed search query (or cleared state). */
    buildSearchParams: (
        q: string | null
    ) => Record<string, string | number | undefined>;
}

export interface UseListingSearchResult {
    inputValue: string;
    bodyIndex: BlogBodyIndex | undefined;
    /** A query is committed and its body index is still loading. */
    isSearching: boolean;
    handleSearchChange: (nextValue: string) => void;
    commitSearch: (rawValue: string) => void;
    resetInput: () => void;
    ensureBodyIndex: () => void;
}

/**
 * Shared client search state for URL-driven static listing pages (`/blog`,
 * `/practice`). Typing only updates the input; committing writes `?q=` as a new
 * history entry, and emptying the input resets the listing in place.
 */
export function useListingSearch({
    indexUrl,
    rawUrlQuery,
    rawUrlFilter,
    buildSearchParams,
}: UseListingSearchOptions): UseListingSearchResult {
    const navigate = useNavigate();
    const urlQuery = normalizeSearchQuery(rawUrlQuery);

    const [inputValue, setInputValue] = useState(urlQuery);
    const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
    const [prevUrlFilter, setPrevUrlFilter] = useState(rawUrlFilter);
    const [indexState, setIndexState] = useState(() =>
        getInitialIndexState(indexUrl)
    );

    if (urlQuery !== prevUrlQuery || rawUrlFilter !== prevUrlFilter) {
        setPrevUrlQuery(urlQuery);
        setPrevUrlFilter(rawUrlFilter);
        setInputValue(urlQuery);
        // A new query retries, so an old failure must not look settled.
        if (urlQuery && indexState.status === "failed") {
            setIndexState(LOADING);
        }
    }

    const ensureBodyIndex = useCallback((): void => {
        loadSearchIndex(indexUrl).then(
            (index) => setIndexState({ status: "loaded", index }),
            // Search falls back to titles, excerpts and tags.
            () => setIndexState({ status: "failed" })
        );
    }, [indexUrl]);

    useEffect(() => {
        if (urlQuery) {
            ensureBodyIndex();
        }
    }, [urlQuery, ensureBodyIndex]);

    const writeQuery = useCallback(
        (query: string): void => {
            if (query === urlQuery) {
                return;
            }
            void navigate({
                to: ".",
                search: buildSearchParams(query || null),
                replace: !query,
                resetScroll: false,
            });
        },
        [urlQuery, buildSearchParams, navigate]
    );

    const handleSearchChange = (nextValue: string): void => {
        setInputValue(nextValue);
        if (!normalizeSearchQuery(nextValue)) {
            writeQuery("");
        }
    };

    return {
        inputValue,
        bodyIndex:
            indexState.status === "loaded" ? indexState.index : undefined,
        isSearching: urlQuery !== "" && indexState.status === "loading",
        handleSearchChange,
        commitSearch: (rawValue) => writeQuery(normalizeSearchQuery(rawValue)),
        resetInput: () => setInputValue(urlQuery),
        ensureBodyIndex,
    };
}
