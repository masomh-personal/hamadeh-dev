import { useNavigate } from "@tanstack/react-router";
import { type ReactNode, useSyncExternalStore } from "react";
import {
    Button,
    FilterList,
    type FilterOption,
    PaginationNav,
} from "@/components/ui";
import type { CardAccent } from "@/components/ui/Card";
import type { BlogBodyIndex } from "@/lib/blog-search";
import type { SearchSuggestionOption } from "@/lib/search-suggestions";
import { cn } from "@/lib/utils";
import { parseInternalHref } from "./component-utils";
import type { LeadPlacement } from "./PostCard";
import { SearchInput } from "./SearchInput";
import { useListingSearch } from "./use-listing-search";

const emptySubscribe = (): (() => void) => () => {};

interface ContentListingResult<TItem> {
    items: TItem[];
    total: number;
    page: number;
    totalPages: number;
    searchQuery: string;
    activeFilter: string | null;
}

interface ContentListingProps<TItem extends { slug: string }> {
    /** Total unfiltered items count for the "All" filter pill. */
    totalItemsCount: number;
    /** Raw search query `q` from validated route search params. */
    rawQuery?: string;
    /** Raw filter value (e.g. tag or difficulty) from validated route search params. */
    rawFilter?: string;
    /** Raw page string from validated route search params. */
    rawPage?: string;
    /** Static JSON index URL for body-copy search. */
    indexUrl: string;
    /** Search input element ID (deterministic for hydration). */
    searchInputId: string;
    searchLabel: string;
    searchPlaceholder: string;
    /** Names what a full search covers, e.g. `posts`. */
    searchScope: string;
    filterAriaLabel: string;
    filterMarker?: "tag" | "dot";
    /** Section accent for neutral topic filters in the sidebar. */
    filterAccent?: CardAccent;
    filterOptions: FilterOption[];
    /** Folds single-item topics behind a "More topics" button. */
    foldSingleTopics?: boolean;
    /** Widens the first card of each unfiltered page. */
    featureLead?: boolean;
    /** Resolves filtered + paginated listing data. */
    getListing: (
        query: {
            filter: string | null;
            q: string | null;
            page: string | null;
        },
        bodyIndex?: BlogBodyIndex
    ) => ContentListingResult<TItem>;
    /** Resolves heading text when viewing a filter or default state. */
    getHeading: (listing: ContentListingResult<TItem>) => string;
    getFilterHref: (value: string | null) => string;
    getPageHref: (listing: ContentListingResult<TItem>, page: number) => string;
    buildSearchParams: (
        q: string | null
    ) => Record<string, string | number | undefined>;
    /** Optional prefix suggestion resolver (e.g. RadixTree autocomplete). */
    getSuggestions: (query: string) => SearchSuggestionOption[];
    resultsAriaLabel: string;
    singularNoun: string;
    pluralNoun: string;
    searchingMessage: string;
    emptyFilterHint: string;
    renderCard: (item: TItem, lead?: LeadPlacement) => ReactNode;
}

/**
 * Shared URL-driven listing layout for `/blog` and `/practice`: full-width
 * search, sticky topic sidebar, live status count, empty-state reset, staggered
 * grid, and pagination.
 */
export function ContentListing<TItem extends { slug: string }>({
    totalItemsCount,
    rawQuery,
    rawFilter,
    rawPage,
    indexUrl,
    searchInputId,
    searchLabel,
    searchPlaceholder,
    searchScope,
    filterAriaLabel,
    filterMarker = "tag",
    filterAccent = "primary",
    filterOptions,
    foldSingleTopics = false,
    featureLead = false,
    getListing,
    getHeading,
    getFilterHref,
    getPageHref,
    buildSearchParams,
    getSuggestions,
    resultsAriaLabel,
    singularNoun,
    pluralNoun,
    searchingMessage,
    emptyFilterHint,
    renderCard,
}: ContentListingProps<TItem>): React.ReactElement {
    // Match the prerendered static HTML on the initial hydration pass so
    // deep-linked query strings (?q=, ?tag=, ?page=) never cause a hydration
    // mismatch, then immediately apply the URL search params on the client.
    const isHydrated = useSyncExternalStore(
        emptySubscribe,
        () => true,
        () => false
    );
    const activeQuery = isHydrated ? (rawQuery ?? null) : null;
    const activeFilter = isHydrated ? (rawFilter ?? null) : null;
    const activePage = isHydrated ? (rawPage ?? null) : null;

    const {
        inputValue,
        bodyIndex,
        isSearching,
        handleSearchChange,
        commitSearch,
        resetInput,
        ensureBodyIndex,
    } = useListingSearch({
        indexUrl,
        rawUrlQuery: activeQuery,
        rawUrlFilter: activeFilter,
        buildSearchParams,
    });

    const listing = getListing(
        {
            filter: activeFilter,
            q: activeQuery,
            page: activePage,
        },
        bodyIndex
    );
    const heading = getHeading(listing);
    const navigate = useNavigate();
    const hasLead =
        featureLead && !listing.searchQuery && !listing.activeFilter;
    const clearSearch = (): void => handleSearchChange("");

    function openSuggestion({ href, kind }: SearchSuggestionOption): void {
        resetInput();
        void navigate({
            ...parseInternalHref(href),
            resetScroll: kind === "title",
        });
    }

    return (
        <div className="section-tone mt-6" data-accent={filterAccent}>
            {/* Above the animated cards, below the sticky header. */}
            <div className="relative z-30 mb-6">
                <SearchInput
                    id={searchInputId}
                    label={searchLabel}
                    placeholder={searchPlaceholder}
                    value={inputValue}
                    onValueChange={handleSearchChange}
                    onSubmitImmediate={commitSearch}
                    onClear={clearSearch}
                    onPrepareIndex={ensureBodyIndex}
                    suggestions={getSuggestions(inputValue)}
                    onSelectSuggestion={openSuggestion}
                    searchScope={searchScope}
                />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-8">
                <aside className="-mx-6 min-w-0 px-6 lg:sticky lg:top-24 lg:-mx-1.5 lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto lg:px-1.5 lg:py-1">
                    <FilterList
                        ariaLabel={filterAriaLabel}
                        marker={filterMarker}
                        accent={filterAccent}
                        options={filterOptions}
                        activeValue={listing.activeFilter}
                        totalCount={totalItemsCount}
                        getHref={getFilterHref}
                        foldSingles={foldSingleTopics}
                    />
                </aside>

                <section
                    aria-label={resultsAriaLabel}
                    aria-busy={isSearching || undefined}
                    className="min-w-0"
                >
                    <p
                        aria-live="polite"
                        className="mb-4 min-h-[1lh] font-mono text-xs uppercase tracking-widest text-content-muted"
                    >
                        {isSearching ? (
                            <span className="reveal-delayed">
                                {searchingMessage}
                            </span>
                        ) : (
                            `${heading} · ${listing.total} ${listing.total === 1 ? singularNoun : pluralNoun}`
                        )}
                    </p>

                    {listing.items.length > 0 ? (
                        <div
                            key={`${listing.activeFilter ?? "all"}-${listing.searchQuery}-${listing.page}`}
                            className="grid grid-cols-1 gap-4 md:grid-cols-2"
                        >
                            {listing.items.map((item, index) => {
                                const isLead = hasLead && index === 0;
                                return (
                                    <div
                                        key={item.slug}
                                        className={cn(
                                            "animate-reveal h-full",
                                            isLead && "md:col-span-2"
                                        )}
                                        style={{
                                            animationDelay: `${Math.min(index, 5) * 25}ms`,
                                        }}
                                    >
                                        {renderCard(
                                            item,
                                            isLead
                                                ? {
                                                      label:
                                                          listing.page === 1
                                                              ? "Latest"
                                                              : undefined,
                                                  }
                                                : undefined
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ) : isSearching ? null : (
                        <div className="surface-card radius-card animate-reveal p-8">
                            <p className="text-content">
                                No {pluralNoun} match{" "}
                                <span className="font-semibold text-heading">
                                    &ldquo;{listing.searchQuery}&rdquo;
                                </span>
                                .
                            </p>
                            <p className="text-content-muted mt-1 text-sm">
                                {emptyFilterHint}
                            </p>
                            <div className="mt-4">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        clearSearch();
                                        document
                                            .getElementById(searchInputId)
                                            ?.focus();
                                    }}
                                >
                                    Clear search
                                </Button>
                            </div>
                        </div>
                    )}

                    <PaginationNav
                        className="mt-8"
                        currentPage={listing.page}
                        totalPages={listing.totalPages}
                        getPageHref={(page) => getPageHref(listing, page)}
                    />
                </section>
            </div>
        </div>
    );
}
