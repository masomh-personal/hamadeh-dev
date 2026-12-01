import { type FilterOption } from "@/components/ui";
import { ContentListing } from "@/components/ui/ContentListing";
import type { ProblemSummary } from "@/lib/content/problems";
import {
    type DifficultyCount,
    getProblemListing,
    getProblemListingPath,
    isDifficulty,
} from "@/lib/problem-listing";
import { getDifficultyPresentation } from "./difficulty-filter";
import { ProblemPostCard } from "./ProblemPostCard";

interface ProblemListingProps {
    problems: ProblemSummary[];
    difficultyCounts: DifficultyCount[];
    search: {
        difficulty?: string;
        q?: string;
        page?: string;
    };
}

export function ProblemListing({
    problems,
    difficultyCounts,
    search,
}: ProblemListingProps): React.ReactElement {
    const options: FilterOption[] = difficultyCounts.map(
        ({ difficulty, count }) => ({
            value: difficulty,
            count,
            ...getDifficultyPresentation(difficulty),
        })
    );

    return (
        <ContentListing
            totalItemsCount={problems.length}
            rawQuery={search.q}
            rawFilter={search.difficulty}
            rawPage={search.page}
            indexUrl="/problems/search-index.json"
            searchInputId="problem-search-input"
            searchLabel="Search all code problems"
            searchPlaceholder="Search all problems..."
            filterAriaLabel="Filter by difficulty"
            filterMarker="dot"
            filterOptions={options}
            getListing={({ filter, q, page }, bodyIndex) => {
                const res = getProblemListing(
                    problems,
                    { difficulty: filter, q, page },
                    undefined,
                    bodyIndex
                );
                return {
                    ...res,
                    activeFilter: res.activeDifficulty,
                };
            }}
            getHeading={(listing) =>
                listing.searchQuery
                    ? `All problems matching "${listing.searchQuery}"`
                    : isDifficulty(listing.activeFilter)
                      ? getDifficultyPresentation(listing.activeFilter).label
                      : "All problems"
            }
            getFilterHref={(value) =>
                getProblemListingPath({
                    difficulty: isDifficulty(value) ? value : null,
                })
            }
            getPageHref={(listing, page) =>
                getProblemListingPath({
                    difficulty: isDifficulty(listing.activeFilter)
                        ? listing.activeFilter
                        : null,
                    q: listing.searchQuery || null,
                    page,
                })
            }
            buildSearchParams={(q) => (q ? { q } : {})}
            resultsAriaLabel="Code problems"
            singularNoun="problem"
            pluralNoun="problems"
            searchingMessage="Searching problems..."
            emptyFilterHint="Try a different keyword or browse by difficulty on the left."
            renderCard={(problem) => <ProblemPostCard problem={problem} />}
        />
    );
}
