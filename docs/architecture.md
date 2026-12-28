# Architecture

How hamadeh.dev is put together and why. Details that have their own document are linked rather than repeated.

## Principles

- Build what is needed now, and prefer the simplest design that works.
- Do work at build time whenever the result does not depend on the visitor.
- Keep domain logic in plain TypeScript, separate from the framework and the UI.
- Introduce an interface or abstraction only for variation that actually exists.

## Stack

| Choice                       | Reason                                                                        |
| ---------------------------- | ----------------------------------------------------------------------------- |
| TanStack Start on Vite       | Type-safe file routing and static prerendering, without a server runtime      |
| React with Radix primitives  | Accessible behavior from Radix, with styling owned by this project            |
| TypeScript, strict           | Explicit contracts, checked by the native compiler                            |
| Tailwind CSS v4              | CSS-first design tokens, compiled by the Vite plugin                          |
| Markdown in Git              | Reviewable, portable content with no database or CMS                          |
| Valibot                      | Small, tree-shakeable validation for frontmatter and search params            |
| `stellar-ds`, `stellar-time` | The author's own libraries, used for command palette search and date handling |
| Bun                          | One tool for installs, scripts, and tests                                     |
| Oxlint and Oxfmt             | Fast linting and formatting without a large plugin tree                       |
| Vercel                       | Static hosting configured entirely by [`vercel.json`](../vercel.json)         |

Versions are defined by `package.json` and `bun.lock`. `engines.bun` sets the supported Bun range and `packageManager` pins the version CI installs; `scripts/ensure-bun.ts` enforces both, except on Vercel, which provides its own Bun.

## Build Pipeline

`bun run build` runs two steps:

1. `scripts/generate-static-assets.ts` reads and validates `content/`, compiles Markdown to highlighted HTML, and writes:
    - `src/generated/`: listing data, per-page JSON, and highlighted library examples
    - `public/`: RSS, sitemap, `robots.txt`, search and command palette indexes, social images, and the touch icon
2. Vite and TanStack Start prerender every route to `dist/client/`.

The pages to prerender are listed in [`vite.config.ts`](../vite.config.ts). A new static route must be added there; blog posts, problems, and project pages are derived automatically. Link crawling is off, and a prerender error fails the build.

See [Content pipeline](content-pipeline.md) for the content side.

## Boundaries

| Location      | Responsibility                                 | Must not                                             |
| ------------- | ---------------------------------------------- | ---------------------------------------------------- |
| `src/routes/` | Route definitions, metadata, and page assembly | Parse Markdown or read the filesystem                |
| `src/data/`   | Loaders for the generated JSON                 | Call a server at runtime                             |
| `src/server/` | Build-time Markdown compiler                   | Be imported by routes or components (types are fine) |
| `components/` | Presentation and interaction                   | Own domain rules                                     |
| `lib/`        | Domain logic, schemas, and helpers             | Depend on route or framework adapters                |

`components/ui/` holds project-owned primitives, exported from its `index.ts`. `components/showcase/` demonstrates them on `/components`.

## Routing and Data

- Routes are files in `src/routes/`, including `$.tsx` for unknown URLs.
- Loaders import generated JSON. Per-page payloads are split with `import.meta.glob`, so a visitor downloads only the post being read.
- Dynamic routes check the slug in `beforeLoad` and throw `notFound()` for unknown ones.
- Listing state (query, topic, page) lives in the URL and is validated with Valibot in `validateSearch`.
- Invalid content throws during the build. The root route provides the 404 and error views.

## Client Behavior

The prerendered HTML is readable on its own; JavaScript adds navigation and interaction.

- A small inline script in the document head applies the saved theme before first paint.
- The command palette index and listing search indexes are fetched only when needed.
- `useSyncExternalStore` reads browser-only values without hydration mismatches.
- Page transitions use the View Transitions API where supported and respect reduced motion.

## Performance

- Keep initial JavaScript under 200 KB, and measure the Vite build output before and after changes.
- Ship no Markdown parser or syntax highlighter to the browser.
- Serve pre-sized WebP images, with high fetch priority for above-the-fold portraits.
- Self-host all fonts. See [Styling](styling.md) for subsetting and fallback metrics.
- Hashed files under `/assets/` are cached as immutable; feeds, indexes, and images have shorter lifetimes.

## Security

- `vercel.json` sends a Content Security Policy that loads everything from `'self'`, plus HSTS, `nosniff`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy`. `scripts/serve-static.ts` mirrors these locally.
- `script-src` allows `'unsafe-inline'` for the theme script and TanStack Start's bootstrap scripts.
- There are no third-party scripts, fonts, or embeds. Adding one means widening the policy on purpose.
- Vercel Web Analytics counts page views without cookies. It loads from the site's own domain, so the policy needs no exception, and only Vercel production builds include it (`VITE_TRACKS_VISITS` in `vite.config.ts`).
- Raw HTML in Markdown is dropped. Links keep only `http`, `https`, `mailto`, and relative URLs; images keep only `http`, `https`, and relative ones.
- `VITE_` variables are public. Never put a secret in one.
- Problem scaffolding validates fetched data and slugs before writing files.

## Testing and Delivery

- Unit tests sit beside the code they cover, including each `solutions/<slug>/`, and import from `bun:test`.
- Playwright tests in `e2e/` run against the built site on desktop and mobile viewports, with axe-core audits.
- The pre-push hook runs `bun run verify`. CI then verifies, audits, builds, and runs end-to-end tests.

See [Releases](release.md) for deployment and CI policy.
