import { type ReactNode, useSyncExternalStore } from "react";
import { LoadingIndicator } from "@/components/layout/LoadingIndicator";
import {
    Button,
    FilterList,
    type FilterOption,
    PaginationNav,
} from "@/components/ui";
import type { BlogBodyIndex } from "@/lib/blog-search";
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
    filterAriaLabel: string;
    filterMarker?: "tag" | "dot";
    filterOptions: FilterOption[];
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
    resultsAriaLabel: string;
    singularNoun: string;
    pluralNoun: string;
    searchingMessage: string;
    emptyFilterHint: string;
    renderCard: (item: TItem) => ReactNode;
}

/**
 * Shared URL-driven listing layout for `/blog` and `/problems`:
 * sticky search + filter sidebar, live status count, searching skeleton,
 * empty-state reset, staggered grid, and pagination.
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
    filterAriaLabel,
    filterMarker = "tag",
    filterOptions,
    getListing,
    getHeading,
    getFilterHref,
    getPageHref,
    buildSearchParams,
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
        handleSubmitImmediate,
        handleClearSearch,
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

    return (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-8">
            <aside className="-mx-6 min-w-0 px-6 lg:sticky lg:top-24 lg:-mx-1.5 lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto lg:px-1.5 lg:py-1">
                <div className="mb-3">
                    <SearchInput
                        id={searchInputId}
                        label={searchLabel}
                        placeholder={searchPlaceholder}
                        value={inputValue}
                        onValueChange={handleSearchChange}
                        onSubmitImmediate={handleSubmitImmediate}
                        onClear={handleClearSearch}
                        onPrepareIndex={ensureBodyIndex}
                        isSearching={isSearching}
                    />
                </div>
                <FilterList
                    ariaLabel={filterAriaLabel}
                    marker={filterMarker}
                    options={filterOptions}
                    activeValue={listing.activeFilter}
                    totalCount={totalItemsCount}
                    getHref={getFilterHref}
                />
            </aside>

            <section
                aria-label={resultsAriaLabel}
                aria-busy={isSearching || undefined}
                className="min-w-0"
            >
                <p
                    aria-live="polite"
                    className="text-content-subtle mb-4 font-mono text-xs uppercase tracking-widest"
                >
                    {isSearching
                        ? searchingMessage
                        : `${heading} · ${listing.total} ${listing.total === 1 ? singularNoun : pluralNoun}`}
                </p>

                {isSearching ? (
                    <LoadingIndicator
                        message={searchingMessage}
                        showSkeletonBackground
                        className="animate-panel-in w-full py-14"
                    />
                ) : listing.items.length === 0 ? (
                    <div className="surface-card radius-card animate-reveal p-8">
                        <p className="text-content">
                            No {pluralNoun} match{" "}
                            <span className="font-semibold text-heading">
                                &ldquo;{listing.searchQuery}&rdquo;
                            </span>
                            .
                        </p>
                        <p className="text-content-subtle mt-1 text-sm">
                            {emptyFilterHint}
                        </p>
                        <div className="mt-4">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleClearSearch}
                            >
                                Clear search
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div
                        key={`${listing.activeFilter ?? "all"}-${listing.searchQuery}-${listing.page}`}
                        className="grid gap-4 md:grid-cols-2"
                    >
                        {listing.items.map((item, index) => (
                            <div
                                key={item.slug}
                                className="animate-reveal h-full"
                                style={{
                                    animationDelay: `${Math.min(index, 5) * 25}ms`,
                                }}
                            >
                                {renderCard(item)}
                            </div>
                        ))}
                    </div>
                )}

                {!isSearching ? (
                    <PaginationNav
                        className="mt-8"
                        currentPage={listing.page}
                        totalPages={listing.totalPages}
                        getPageHref={(page) => getPageHref(listing, page)}
                    />
                ) : null}
            </section>
        </div>
    );
}
