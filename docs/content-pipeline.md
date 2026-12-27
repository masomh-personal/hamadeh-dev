# Content Pipeline

How posts and practice problems are written, validated, and turned into pages. Content is plain Markdown in Git: no database, CMS, or JSX in posts.

| Content           | Location                     | URL                |
| ----------------- | ---------------------------- | ------------------ |
| Blog posts        | `content/blog/<slug>.md`     | `/blog/<slug>`     |
| Practice problems | `content/problems/<slug>.md` | `/practice/<slug>` |

The filename must match the frontmatter `slug`.

## Frontmatter

[`lib/schemas.ts`](../lib/schemas.ts) is the source of truth, including the registered tags.

| Field                   | Blog     | Problem  | Rule                                    |
| ----------------------- | -------- | -------- | --------------------------------------- |
| `title`                 | Required | Required | Non-empty                               |
| `slug`                  | Required | Required | Lowercase letters, numbers, and hyphens |
| `excerpt`               | Required | Required | 200 characters or fewer                 |
| `source`                |          | Required | `leetcode`, `dsa`, or `custom`          |
| `difficulty`            |          | Required | `easy`, `medium`, or `hard`             |
| `timeComplexity`        |          | Required | Big O notation, such as `O(n)`          |
| `spaceComplexity`       |          | Required | Big O notation                          |
| `tags`                  | Optional | Optional | Up to 3 registered tags                 |
| `publishedAt`           | Optional | Optional | `YYYY-MM-DD`                            |
| `featured`              | Optional | Optional | Boolean; the pages do not read it       |
| `series`, `seriesOrder` | Optional |          | Series name and position                |

The home page's featured posts are listed in `FEATURED_POST_SLUGS` in [`scripts/generate-static-assets.ts`](../scripts/generate-static-assets.ts).

## Writing a Blog Post

1. Create `content/blog/<slug>.md`:

    ```yaml
    ---
    title: "Post title"
    slug: "post-title"
    excerpt: "One or two sentences shown in listings and social cards."
    tags: ["typescript", "engineering"]
    publishedAt: "2026-01-15"
    ---
    ```

2. Run `bun run content:check`.
3. Preview with `bun run dev`. The server generates content at startup, so restart it after editing Markdown.

## Publishing a Practice Problem

1. `bun run new:problem <leetcode-url-or-slug>` creates `solutions/<slug>/` with the solution, test, metadata, and a draft.
2. Solve it and run `bun test solutions/<slug>/solution.test.ts`.
3. Fill in complexity and tags in `metadata.json`.
4. `bun run publish:problem <slug>` writes `content/problems/<slug>.md`. On later runs it refreshes only the frontmatter and implementation block; `--force` rebuilds the whole post.
5. Delete the draft `solutions/<slug>/problem.md`, then run `bun run content:check`.

A problem post needs a `# Problem` heading: the page layout splits on it.

## Markdown Features

- GitHub Flavored Markdown.
- Highlighted code fences: `bash`, `http`, `javascript`, `json`, and `typescript`, plus `ts`, `js`, `sh`, and `text`. Other languages fail the content check.
- Copy buttons on code blocks and anchor links on `h2` to `h4` headings. `h2` headings form the table of contents.
- Callouts with `> [!NOTE]`, `TIP`, `IMPORTANT`, `WARNING`, or `CAUTION`.
- A standalone italic line directly after a table becomes its legend.
- Raw HTML is dropped. Links may use `http`, `https`, `mailto`, or a relative URL, and images `http`, `https`, or a relative one. Other URLs are removed, leaving the text.

## Compilation

| Step                  | Code                                |
| --------------------- | ----------------------------------- |
| Read and validate     | `lib/mdx.ts`, `lib/schemas.ts`      |
| Shape public data     | `lib/content/`                      |
| Compile and highlight | `src/server/markdown.ts`            |
| Write JSON and feeds  | `scripts/generate-static-assets.ts` |
| Load into routes      | `src/data/content.ts`               |

Highlighting uses Shiki's `vitesse-dark` and `vitesse-light` themes through CSS variables, with a few color overrides to meet contrast requirements. The browser receives finished HTML; `components/markdown/RichMarkdownContent.tsx` adds the copy behavior.

## Content Checks

Invalid frontmatter or duplicate slugs stop the build. `bun run content:check` also verifies that:

- filenames match slugs,
- code fence languages are supported,
- problem posts have a `# Problem` heading,
- every published problem has a solution folder with tests, and
- the post contains `solution.ts` verbatim.
