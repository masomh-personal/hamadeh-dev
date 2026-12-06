import { useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { LRUCache } from "stellar-ds/lru-cache";
import {
    type BlogBodyIndex,
    normalizeSearchQuery,
    parseBlogBodyIndex,
} from "@/lib/blog-search";
import {
    type BlogSearchScheduler,
    createBlogSearchScheduler,
} from "@/lib/blog-search-scheduler";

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
    } catch {
        inFlightRequests.delete(indexUrl);
        return {};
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
    isSearching: boolean;
    handleSearchChange: (nextValue: string) => void;
    handleSubmitImmediate: (rawValue: string) => void;
    handleClearSearch: () => void;
    ensureBodyIndex: () => void;
}

/**
 * Shared client search state for URL-driven static listing pages (`/blog`,
 * `/practice`). Handles 400ms debounce and a 650ms minimum searching floor
 * synced with the lazy search-index fetch, plus canceling pending searches
 * when a filter is clicked.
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
    const [bodyIndex, setBodyIndex] = useState<BlogBodyIndex | undefined>(() =>
        cachedIndexes.get(indexUrl)
    );
    const [isSearching, setIsSearching] = useState(false);

    const indexUrlRef = useRef(indexUrl);
    const urlQueryRef = useRef(urlQuery);
    const buildSearchParamsRef = useRef(buildSearchParams);
    const prevFilterRef = useRef(rawUrlFilter);
    const schedulerRef = useRef<BlogSearchScheduler | null>(null);

    if (urlQuery !== prevUrlQuery || rawUrlFilter !== prevUrlFilter) {
        setPrevUrlQuery(urlQuery);
        setPrevUrlFilter(rawUrlFilter);
        setInputValue(urlQuery);
    }

    useEffect(() => {
        indexUrlRef.current = indexUrl;
        urlQueryRef.current = urlQuery;
        buildSearchParamsRef.current = buildSearchParams;
    }, [indexUrl, urlQuery, buildSearchParams]);

    const loadAndStoreBodyIndex = useCallback(async (): Promise<void> => {
        const targetUrl = indexUrlRef.current;
        const cached = cachedIndexes.get(targetUrl);
        if (cached) {
            setBodyIndex(cached);
            return;
        }

        const loaded = await loadSearchIndex(targetUrl);
        if (indexUrlRef.current === targetUrl) {
            setBodyIndex(loaded);
        }
    }, []);

    const ensureBodyIndex = useCallback(() => {
        void loadAndStoreBodyIndex();
    }, [loadAndStoreBodyIndex]);

    const getScheduler = useCallback((): BlogSearchScheduler => {
        if (!schedulerRef.current) {
            schedulerRef.current = createBlogSearchScheduler({
                prepare: loadAndStoreBodyIndex,
                onSearchingChange: setIsSearching,
                onCommit: (normalizedQuery) => {
                    if (normalizedQuery === urlQueryRef.current) {
                        return;
                    }

                    void navigate({
                        to: ".",
                        search: buildSearchParamsRef.current(
                            normalizedQuery || null
                        ),
                        replace: true,
                        resetScroll: false,
                    });
                },
            });
        }
        return schedulerRef.current;
    }, [loadAndStoreBodyIndex, navigate]);

    useEffect(() => {
        getScheduler();

        return () => {
            schedulerRef.current?.cancel();
            schedulerRef.current = null;
        };
    }, [getScheduler]);

    useEffect(() => {
        if (prevFilterRef.current !== rawUrlFilter) {
            prevFilterRef.current = rawUrlFilter;
            if (!urlQuery) {
                schedulerRef.current?.cancel();
            }
        }

        if (!urlQuery) {
            return;
        }

        let cancelled = false;
        void (async () => {
            const loaded = await loadSearchIndex(indexUrl);
            if (!cancelled) {
                setBodyIndex(loaded);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [urlQuery, rawUrlFilter, indexUrl]);

    const handleSearchChange = useCallback(
        (nextValue: string) => {
            setInputValue(nextValue);
            ensureBodyIndex();
            getScheduler().schedule(normalizeSearchQuery(nextValue));
        },
        [ensureBodyIndex, getScheduler]
    );

    const handleSubmitImmediate = useCallback(
        (rawValue: string) => {
            ensureBodyIndex();
            getScheduler().submitImmediate(normalizeSearchQuery(rawValue));
        },
        [ensureBodyIndex, getScheduler]
    );

    const handleClearSearch = useCallback(() => {
        schedulerRef.current?.cancel();
        setInputValue("");
        if (urlQueryRef.current) {
            void navigate({
                to: ".",
                search: buildSearchParamsRef.current(null),
                replace: true,
                resetScroll: false,
            });
        }
    }, [navigate]);

    return {
        inputValue,
        bodyIndex,
        isSearching,
        handleSearchChange,
        handleSubmitImmediate,
        handleClearSearch,
        ensureBodyIndex,
    };
}
