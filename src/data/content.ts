/**
 * Static content loaders backed by build-time generated JSON payloads in
 * `src/generated/`. Works identically during SSR prerendering and client-side
 * SPA navigation on static hosting (no runtime server RPC calls needed).
 */

import type { SeriesNavigation, TagCount } from "@/lib/blog-listing";
import type { BlogPostSummary } from "@/lib/content/blog";
import type { ProblemSummary } from "@/lib/content/problems";
import type { ProblemTagCount } from "@/lib/problem-listing";
import type { TocHeading } from "@/src/server/markdown";

export interface HomePageData {
    showcasePosts: BlogPostSummary[];
    showcaseProblems: ProblemSummary[];
    totalPosts: number;
    totalProblems: number;
}

export interface BlogListingData {
    posts: BlogPostSummary[];
    tagCounts: TagCount[];
}

export interface BlogDetailData {
    post: BlogPostSummary;
    html: string;
    headings: TocHeading[];
    wordCount: number;
    seriesNav: SeriesNavigation<BlogPostSummary> | null;
    relatedPosts: BlogPostSummary[];
}

export interface ProblemListingData {
    problems: ProblemSummary[];
    tagCounts: ProblemTagCount[];
}

export interface ProblemDetailData {
    problem: ProblemSummary;
    problemHtml: string;
    remainingHtml: string;
    headings: TocHeading[];
    wordCount: number;
}

const blogDetailModules = import.meta.glob<{ default: BlogDetailData }>(
    "../generated/blog/*.json"
);

const problemDetailModules = import.meta.glob<{ default: ProblemDetailData }>(
    "../generated/problems/*.json"
);

export async function loadHomePageData(): Promise<HomePageData> {
    const mod = await import("../generated/home.json");
    return mod.default as HomePageData;
}

export async function loadBlogListingData(): Promise<BlogListingData> {
    const mod = await import("../generated/blog-listing.json");
    return mod.default as BlogListingData;
}

export async function loadProblemListingData(): Promise<ProblemListingData> {
    const mod = await import("../generated/problems-listing.json");
    return mod.default as ProblemListingData;
}

export function hasBlogSlug(slug: string): boolean {
    return Object.hasOwn(blogDetailModules, `../generated/blog/${slug}.json`);
}

export function hasProblemSlug(slug: string): boolean {
    return Object.hasOwn(
        problemDetailModules,
        `../generated/problems/${slug}.json`
    );
}

export async function loadBlogDetailData(
    slug: string
): Promise<BlogDetailData | null> {
    const loader = blogDetailModules[`../generated/blog/${slug}.json`];
    if (!loader) {
        return null;
    }

    const mod = await loader();
    return mod.default;
}

export async function loadProblemDetailData(
    slug: string
): Promise<ProblemDetailData | null> {
    const loader = problemDetailModules[`../generated/problems/${slug}.json`];
    if (!loader) {
        return null;
    }

    const mod = await loader();
    return mod.default;
}

export interface ProjectShowcaseSnippets {
    demos: Record<string, string>;
    catalog: Record<string, string>;
}

export async function loadStellarDsSnippets(): Promise<ProjectShowcaseSnippets> {
    const mod = await import("../generated/projects/stellar-ds.json");
    return mod.default as ProjectShowcaseSnippets;
}

export async function loadStellarTimeSnippets(): Promise<ProjectShowcaseSnippets> {
    const mod = await import("../generated/projects/stellar-time.json");
    return mod.default as ProjectShowcaseSnippets;
}
