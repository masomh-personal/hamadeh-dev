import { useMemo } from "react";
import { type FilterOption } from "@/components/ui";
import { ContentListing } from "@/components/ui/ContentListing";
import type { ProblemSummary } from "@/lib/content/problems";
import {
    getProblemListing,
    getProblemListingPath,
    type ProblemTagCount,
} from "@/lib/problem-listing";
import {
    buildSuggestionIndex,
    getPrefixSuggestions,
} from "@/lib/search-suggestions";
import { ProblemPostCard } from "./ProblemPostCard";
import { getProblemTagPresentation } from "./problem-tags";

interface ProblemListingProps {
    problems: ProblemSummary[];
    tagCounts: ProblemTagCount[];
    search: {
        tag?: string;
        q?: string;
        page?: string;
    };
}

export function ProblemListing({
    problems,
    tagCounts,
    search,
}: ProblemListingProps): React.ReactElement {
    const suggestionIndex = useMemo(
        () =>
            buildSuggestionIndex(problems, {
                itemHref: (slug) => `/practice/${slug}`,
                tagHref: (tag) => getProblemListingPath({ tag }),
                tagLabel: (tag) => getProblemTagPresentation(tag).text,
            }),
        [problems]
    );

    const tagOptions: FilterOption[] = tagCounts.map(({ tag, count }) => {
        const { text } = getProblemTagPresentation(tag);
        return {
            value: tag,
            label: text,
            count,
        };
    });

    return (
        <ContentListing
            totalItemsCount={problems.length}
            rawQuery={search.q}
            rawFilter={search.tag}
            rawPage={search.page}
            indexUrl="/practice/search-index.json"
            searchInputId="problem-search-input"
            searchLabel="Search all coding practice"
            searchPlaceholder="Search all practice..."
            searchScope="practice"
            foldSingleTopics
            filterAriaLabel="Filter by topic"
            filterMarker="tag"
            filterAccent="secondary"
            filterOptions={tagOptions}
            getListing={({ filter, q, page }, bodyIndex) => {
                const res = getProblemListing(
                    problems,
                    { tag: filter, q, page },
                    undefined,
                    bodyIndex
                );
                return {
                    ...res,
                    activeFilter: res.activeTag,
                };
            }}
            getHeading={(listing) => {
                if (listing.searchQuery) {
                    return `All practice matching "${listing.searchQuery}"`;
                }
                if (listing.activeFilter) {
                    return getProblemTagPresentation(listing.activeFilter).text;
                }
                return "All practice";
            }}
            getFilterHref={(tag) => getProblemListingPath({ tag })}
            getPageHref={(listing, page) =>
                getProblemListingPath({
                    tag: listing.activeFilter,
                    q: listing.searchQuery || null,
                    page,
                })
            }
            buildSearchParams={(q) => (q ? { q } : {})}
            getSuggestions={(query) =>
                getPrefixSuggestions(suggestionIndex, query)
            }
            resultsAriaLabel="Coding practice"
            singularNoun="entry"
            pluralNoun="entries"
            searchingMessage="Searching practice..."
            emptyFilterHint="Try a different keyword or browse by topic on the left."
            renderCard={(problem) => (
                <ProblemPostCard morphTitle problem={problem} />
            )}
        />
    );
}
