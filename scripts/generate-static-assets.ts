#!/usr/bin/env bun

/**
 * Generates static machine-readable assets into `public/` and precompiled
 * content data (including Shiki-highlighted HTML) into `src/generated/` before
 * `vite build` / `vite dev`:
 * - public/blog/rss.xml
 * - public/blog/search-index.json
 * - public/practice/search-index.json
 * - public/sitemap.xml
 * - public/robots.txt
 * - public/opengraph-image.png
 * - public/blog/<slug>/opengraph-image.png
 * - public/practice/<slug>/opengraph-image.png
 * - src/generated/{home,blog-listing,problems-listing}.json
 * - src/generated/blog/<slug>.json
 * - src/generated/problems/<slug>.json
 */

import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { format as formatTemporal } from "stellar-time/format";
import { parseIsoDate } from "stellar-time/parse";
import {
    getRelatedPosts,
    getSeriesNavigation,
    getTagCounts,
} from "@/lib/blog-listing";
import { stripMarkdownForSearch } from "@/lib/blog-search";
import {
    type CommandIndexPayload,
    DEFAULT_COMMAND_PAGES,
} from "@/lib/command-palette";
import { toBlogPostSummary } from "@/lib/content/blog";
import { toProblemSummary } from "@/lib/content/problems";
import { getAllBlogPosts, getAllProblems } from "@/lib/mdx";
import { renderOgImagePng } from "@/lib/og";
import { getProblemTagCounts } from "@/lib/problem-listing";
import { splitProblemSections } from "@/lib/problem-markdown";
import { getProjectRoutes, PROJECTS } from "@/lib/projects";
import { selectMostRecent } from "@/lib/recent-content";
import { STELLAR_DS_DEMOS, STELLAR_STRUCTURES } from "@/lib/stellar-ds-catalog";
import {
    STELLAR_TIME_DEMOS,
    STELLAR_TIME_SUBPATHS,
} from "@/lib/stellar-time-catalog";
import { absoluteUrl, AUTHOR_EMAIL, AUTHOR_NAME, SITE_NAME } from "@/lib/site";
import {
    renderMarkdownToHtml,
    renderMarkdownWithHeadings,
} from "@/src/server/markdown";

const PUBLIC_DIR = join(process.cwd(), "public");
const GENERATED_DIR = join(process.cwd(), "src", "generated");

const FEATURED_POST_SLUGS = [
    "system-architecture-in-the-age-of-ai",
    "parse-dont-validate-illegal-states",
    "engineers-are-problem-solvers-not-just-coders",
] as const;

const XML_ILLEGAL_CONTROL_CHARS =
    // eslint-disable-next-line no-control-regex
    /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g;

function escapeXml(value: string): string {
    return value
        .replace(XML_ILLEGAL_CONTROL_CHARS, "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&apos;");
}

async function writeFileEnsured(
    baseDir: string,
    relativePath: string,
    contents: string | Uint8Array
): Promise<void> {
    const fullPath = join(baseDir, relativePath);
    await mkdir(dirname(fullPath), { recursive: true });
    await writeFile(fullPath, contents);
}

function formatRssPubDate(publishedAt?: string): string | null {
    if (!publishedAt) {
        return null;
    }
    try {
        const plainDate = parseIsoDate(publishedAt);
        return formatTemporal(plainDate, "ddd, DD MMM YYYY [00:00:00 GMT]", {
            locale: "en-US",
        });
    } catch {
        return null;
    }
}

function formatSitemapLastmod(publishedAt?: string): string | null {
    if (!publishedAt) {
        return null;
    }
    try {
        const plainDate = parseIsoDate(publishedAt);
        return formatTemporal(plainDate, "YYYY-MM-DD");
    } catch {
        return null;
    }
}

function buildRssXml(posts: ReturnType<typeof toBlogPostSummary>[]): string {
    const items = posts
        .map((post) => {
            const url = escapeXml(absoluteUrl(`/blog/${post.slug}`));
            const pubDate = formatRssPubDate(post.publishedAt);
            const pubDateLine = pubDate
                ? `\n    <pubDate>${escapeXml(pubDate)}</pubDate>`
                : "";

            return `<item>
    <title>${escapeXml(post.title)}</title>
    <link>${url}</link>
    <guid isPermaLink="true">${url}</guid>${pubDateLine}
    <description>${escapeXml(post.excerpt)}</description>
</item>`;
        })
        .join("\n");

    return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
    <title>${escapeXml(`${SITE_NAME} Blog`)}</title>
    <link>${escapeXml(absoluteUrl("/blog"))}</link>
    <description>Engineering notes on software development, system design, and practical coding.</description>
    <language>en-us</language>
    <managingEditor>${escapeXml(`${AUTHOR_EMAIL} (${AUTHOR_NAME})`)}</managingEditor>
    <atom:link href="${escapeXml(absoluteUrl("/blog/rss.xml"))}" rel="self" type="application/rss+xml" />
${items}
</channel>
</rss>
`;
}

function buildSitemapXml(
    posts: ReturnType<typeof toBlogPostSummary>[],
    problems: ReturnType<typeof toProblemSummary>[]
): string {
    const entries: Array<{
        url: string;
        changefreq: string;
        priority: string;
        lastmod?: string | null;
    }> = [
        { url: absoluteUrl("/"), changefreq: "monthly", priority: "1.0" },
        ...getProjectRoutes().map((route) => ({
            url: absoluteUrl(route),
            changefreq: "monthly",
            priority: route === "/projects" ? "0.9" : "0.85",
        })),
        { url: absoluteUrl("/about"), changefreq: "yearly", priority: "0.7" },
        { url: absoluteUrl("/blog"), changefreq: "weekly", priority: "0.9" },
        {
            url: absoluteUrl("/practice"),
            changefreq: "weekly",
            priority: "0.9",
        },
        ...posts.map((post) => ({
            url: absoluteUrl(`/blog/${post.slug}`),
            changefreq: "monthly",
            priority: "0.8",
            lastmod: formatSitemapLastmod(post.publishedAt),
        })),
        ...problems.map((problem) => ({
            url: absoluteUrl(`/practice/${problem.slug}`),
            changefreq: "monthly",
            priority: "0.7",
            lastmod: formatSitemapLastmod(problem.publishedAt),
        })),
    ];

    const urlNodes = entries
        .map((entry) => {
            const lastmodLine = entry.lastmod
                ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`
                : "";
            return `  <url>
    <loc>${escapeXml(entry.url)}</loc>${lastmodLine}
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`;
        })
        .join("\n");

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlNodes}
</urlset>
`;
}

function buildRobotsTxt(): string {
    return `User-Agent: *
Allow: /

Sitemap: ${absoluteUrl("/sitemap.xml")}
`;
}

async function generateAppleTouchIconPng(): Promise<Uint8Array> {
    const faviconSvg = await readFile(
        join(PUBLIC_DIR, "branding", "favicon.svg"),
        "utf-8"
    );
    const wrappedSvg = `<svg width="180" height="180" viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
  <rect width="180" height="180" rx="36" fill="#1f2024"/>
  <g transform="translate(26, 26) scale(5.3333)">
    ${faviconSvg.replace(/^[\s\S]*?<svg[^>]*>/i, "").replace(/<\/svg>[\s\S]*$/i, "")}
  </g>
</svg>`;
    const resvg = new Resvg(wrappedSvg, {
        fitTo: { mode: "width", value: 180 },
    });
    return resvg.render().asPng();
}

async function generateStaticAssets(): Promise<void> {
    const start = performance.now();
    await rm(GENERATED_DIR, { recursive: true, force: true });

    const [fullPosts, fullProblems] = await Promise.all([
        getAllBlogPosts(),
        getAllProblems(),
    ]);

    const posts = fullPosts.map(toBlogPostSummary);
    const problems = fullProblems.map(toProblemSummary);
    const blogSearchIndex = Object.fromEntries(
        fullPosts.map((post) => [
            post.slug,
            stripMarkdownForSearch(post.content),
        ])
    );
    const problemSearchIndex = Object.fromEntries(
        fullProblems.map((problem) => [
            problem.slug,
            stripMarkdownForSearch(problem.content),
        ])
    );

    const showcasePosts = FEATURED_POST_SLUGS.map((slug) => {
        const post = posts.find((entry) => entry.slug === slug);
        if (!post) {
            throw new Error(
                `Featured Writing: no published post found for "${slug}"`
            );
        }
        return post;
    });
    const showcaseProblems = selectMostRecent(problems, 3);
    const commandIndex: CommandIndexPayload = {
        pages: DEFAULT_COMMAND_PAGES,
        projects: PROJECTS.filter((project) => project.href).map((project) => ({
            slug: project.slug,
            title: project.name,
            subtitle: project.tagline,
            href: project.href ?? "/projects",
            keywords: [
                project.slug,
                ...project.focusAreas.map((area) => area.toLowerCase()),
            ],
        })),
        posts: posts.map((post) => ({
            slug: post.slug,
            title: post.title,
            excerpt: post.excerpt,
            tags: post.tags ?? [],
        })),
        problems: problems.map((problem) => ({
            slug: problem.slug,
            title: problem.title,
            excerpt: problem.excerpt,
            tags: problem.tags ?? [],
            difficulty: problem.difficulty,
        })),
    };

    await Promise.all([
        writeFileEnsured(PUBLIC_DIR, "blog/rss.xml", buildRssXml(posts)),
        writeFileEnsured(
            PUBLIC_DIR,
            "command-index.json",
            JSON.stringify(commandIndex)
        ),
        writeFileEnsured(
            PUBLIC_DIR,
            "blog/search-index.json",
            JSON.stringify(blogSearchIndex)
        ),
        writeFileEnsured(
            PUBLIC_DIR,
            "practice/search-index.json",
            JSON.stringify(problemSearchIndex)
        ),
        writeFileEnsured(
            PUBLIC_DIR,
            "sitemap.xml",
            buildSitemapXml(posts, problems)
        ),
        writeFileEnsured(PUBLIC_DIR, "robots.txt", buildRobotsTxt()),
        generateAppleTouchIconPng().then((png) =>
            writeFileEnsured(PUBLIC_DIR, "branding/apple-touch-icon.png", png)
        ),
        writeFileEnsured(
            GENERATED_DIR,
            "home.json",
            JSON.stringify({
                showcasePosts,
                showcaseProblems,
                totalPosts: posts.length,
                totalProblems: problems.length,
            })
        ),
        writeFileEnsured(
            GENERATED_DIR,
            "blog-listing.json",
            JSON.stringify({
                posts,
                tagCounts: getTagCounts(posts),
            })
        ),
        writeFileEnsured(
            GENERATED_DIR,
            "problems-listing.json",
            JSON.stringify({
                problems,
                tagCounts: getProblemTagCounts(problems),
            })
        ),
    ]);

    // Precompile every blog post and problem Markdown body with Shiki so zero
    // Markdown/highlighter code ever enters the client or SSR bundle.
    await Promise.all([
        ...fullPosts.map(async (fullPost) => {
            const summary = toBlogPostSummary(fullPost);
            const { html, headings } = await renderMarkdownWithHeadings(
                fullPost.content
            );
            const seriesNav = getSeriesNavigation(posts, summary);
            const relatedPosts = getRelatedPosts(posts, summary, 3);
            const wordCount = fullPost.content
                .trim()
                .split(/\s+/)
                .filter(Boolean).length;

            await writeFileEnsured(
                GENERATED_DIR,
                `blog/${summary.slug}.json`,
                JSON.stringify({
                    post: summary,
                    html,
                    headings,
                    wordCount,
                    seriesNav,
                    relatedPosts,
                })
            );
        }),
        ...fullProblems.map(async (fullProblem) => {
            const summary = toProblemSummary(fullProblem);
            const { problemContent, remainingContent } = splitProblemSections(
                fullProblem.content
            );
            const [problemHtml, remaining] = await Promise.all([
                renderMarkdownToHtml(problemContent),
                renderMarkdownWithHeadings(remainingContent),
            ]);
            const wordCount = fullProblem.content
                .trim()
                .split(/\s+/)
                .filter(Boolean).length;

            await writeFileEnsured(
                GENERATED_DIR,
                `problems/${summary.slug}.json`,
                JSON.stringify({
                    problem: summary,
                    problemHtml,
                    remainingHtml: remaining.html,
                    headings: remaining.headings,
                    wordCount,
                })
            );
        }),
        (async () => {
            const [demoEntries, catalogEntries] = await Promise.all([
                Promise.all(
                    STELLAR_DS_DEMOS.map(async (item) => {
                        const html = await renderMarkdownToHtml(
                            `\`\`\`typescript\n${item.snippet}\n\`\`\``
                        );
                        return [item.id, html] as const;
                    })
                ),
                Promise.all(
                    STELLAR_STRUCTURES.map(async (item) => {
                        const html = await renderMarkdownToHtml(
                            `\`\`\`typescript\n${item.example}\n\`\`\``
                        );
                        return [item.id, html] as const;
                    })
                ),
            ]);
            await writeFileEnsured(
                GENERATED_DIR,
                "projects/stellar-ds.json",
                JSON.stringify({
                    demos: Object.fromEntries(demoEntries),
                    catalog: Object.fromEntries(catalogEntries),
                })
            );
        })(),
        (async () => {
            const [demoEntries, catalogEntries] = await Promise.all([
                Promise.all(
                    STELLAR_TIME_DEMOS.map(async (item) => {
                        const html = await renderMarkdownToHtml(
                            `\`\`\`typescript\n${item.snippet}\n\`\`\``
                        );
                        return [item.id, html] as const;
                    })
                ),
                Promise.all(
                    STELLAR_TIME_SUBPATHS.map(async (item) => {
                        const html = await renderMarkdownToHtml(
                            `\`\`\`typescript\n${item.example}\n\`\`\``
                        );
                        return [item.id, html] as const;
                    })
                ),
            ]);
            await writeFileEnsured(
                GENERATED_DIR,
                "projects/stellar-time.json",
                JSON.stringify({
                    demos: Object.fromEntries(demoEntries),
                    catalog: Object.fromEntries(catalogEntries),
                })
            );
        })(),
    ]);

    const ogJobs: Array<{
        path: string;
        eyebrow: string;
        title: string;
        meta?: Array<{ id: string; text: string }>;
    }> = [
        {
            path: "opengraph-image.png",
            eyebrow: AUTHOR_NAME,
            title: "Software engineering notes, system design, and tested code problems",
        },
        ...posts.map((post) => ({
            path: `blog/${post.slug}/opengraph-image.png`,
            eyebrow: "Blog",
            title: post.title,
            meta: (post.tags ?? []).map((tag) => ({ id: tag, text: tag })),
        })),
        ...problems.map((problem) => ({
            path: `practice/${problem.slug}/opengraph-image.png`,
            eyebrow: "Coding Practice",
            title: problem.title,
            meta: [
                {
                    id: "difficulty",
                    text:
                        problem.difficulty.charAt(0).toUpperCase() +
                        problem.difficulty.slice(1),
                },
                { id: "time-complexity", text: problem.timeComplexity },
                { id: "space-complexity", text: problem.spaceComplexity },
            ],
        })),
    ];

    await Promise.all(
        ogJobs.map(async (job) => {
            const png = await renderOgImagePng({
                eyebrow: job.eyebrow,
                title: job.title,
                meta: job.meta,
            });
            await writeFileEnsured(PUBLIC_DIR, job.path, png);
        })
    );

    const elapsedMs = Math.round(performance.now() - start);
    console.log(
        `Generated static assets (${posts.length} blog + ${problems.length} problem Shiki HTML payloads, ${ogJobs.length} OG PNGs, RSS, sitemap, robots, 2 search indexes) in ${elapsedMs}ms`
    );
}

await generateStaticAssets();
