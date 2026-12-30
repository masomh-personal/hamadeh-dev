import { useMemo } from "react";
import { type FilterOption } from "@/components/ui";
import { ContentListing } from "@/components/ui/ContentListing";
import {
    getBlogListing,
    getBlogListingPath,
    type TagCount,
} from "@/lib/blog-listing";
import type { BlogPostSummary } from "@/lib/content/blog";
import {
    buildSuggestionIndex,
    getPrefixSuggestions,
} from "@/lib/search-suggestions";
import { BlogPostCard } from "./BlogPostCard";
import { getBlogTagPresentation } from "./blog-tags";

interface BlogListingProps {
    posts: BlogPostSummary[];
    tagCounts: TagCount[];
    search: {
        tag?: string;
        q?: string;
        page?: string;
    };
}

export function BlogListing({
    posts,
    tagCounts,
    search,
}: BlogListingProps): React.ReactElement {
    const suggestionIndex = useMemo(
        () =>
            buildSuggestionIndex(posts, {
                itemHref: (slug) => `/blog/${slug}`,
                tagHref: (tag) => getBlogListingPath({ tag }),
                tagLabel: (tag) => getBlogTagPresentation(tag).text,
            }),
        [posts]
    );

    const tagOptions: FilterOption[] = tagCounts.map(({ tag, count }) => {
        const { text } = getBlogTagPresentation(tag);
        return {
            value: tag,
            label: text,
            count,
        };
    });

    return (
        <ContentListing
            totalItemsCount={posts.length}
            rawQuery={search.q}
            rawFilter={search.tag}
            rawPage={search.page}
            indexUrl="/blog/search-index.json"
            searchInputId="blog-search-input"
            searchLabel="Search all blog posts"
            searchPlaceholder="Search all posts..."
            searchScope="posts"
            featureLead
            foldSingleTopics
            filterAriaLabel="Filter by topic"
            filterAccent="violet"
            filterOptions={tagOptions}
            getListing={({ filter, q, page }, bodyIndex) => {
                const res = getBlogListing(
                    posts,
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
                    return `All posts matching "${listing.searchQuery}"`;
                }
                if (listing.activeFilter) {
                    return getBlogTagPresentation(listing.activeFilter).text;
                }
                return "All posts";
            }}
            getFilterHref={(tag) => getBlogListingPath({ tag })}
            getPageHref={(listing, page) =>
                getBlogListingPath({
                    tag: listing.activeFilter,
                    q: listing.searchQuery || null,
                    page,
                })
            }
            buildSearchParams={(q) => (q ? { q } : {})}
            getSuggestions={(query) =>
                getPrefixSuggestions(suggestionIndex, query)
            }
            resultsAriaLabel="Blog posts"
            singularNoun="post"
            pluralNoun="posts"
            searchingMessage="Searching posts..."
            emptyFilterHint="Try a different keyword or browse by topic on the left."
            renderCard={(post, lead) => (
                <BlogPostCard morphTitle post={post} lead={lead} />
            )}
        />
    );
}
