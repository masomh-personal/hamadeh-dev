# Changelog

Notable changes to hamadeh.dev are documented here by release.

## [4.19.2] - 2026-12-30

### Maintenance

- Upgrade the Nunito and Baloo 2 font packages to version 6. Share images now read the WOFF2 files, since version 6 drops WOFF.
- Upgrade Oxfmt to 0.85. No files needed reformatting.

[Full Changelog](https://github.com/masomh-personal/hamadeh-dev/compare/v4.19.1...v4.19.2)

## [4.19.1] - 2026-12-29

### Maintenance

- Turn off Dependabot version updates. Dependencies are reviewed by hand, and CI still runs `bun audit`.
- Update Vite, Shiki, Oxlint, Satori and the Radix slot and tabs packages to their latest compatible releases.

[Full Changelog](https://github.com/masomh-personal/hamadeh-dev/compare/v4.19.0...v4.19.1)

## [4.19.0] - 2026-12-29

### Added

- Highlight the current section in the table of contents on blog posts and practice write-ups.
- Show a code sample beside each library card on `/projects`.
- Show each section's icon and color in search results.

### Changed

- Make articles easier to read with larger text, a narrower column and more space between sections.
- Color pagination, the table of contents and the reading progress bar by section.
- Left-align page headers and drop "Back to Home" from top-level pages.
- Write Big O exponents as superscripts.

### Fixed

- Make the topic filter and table of contents focus rings visible enough in light mode.
- Line up the logo with page content, and tidy the spacing above the footer and on article pages.

[Full Changelog](https://github.com/masomh-personal/hamadeh-dev/compare/v4.18.1...v4.19.0)

## [4.18.1] - 2026-12-29

### Maintenance

- Replace nested ternaries with early returns, and add lint rules that keep conditionals flat.

[Full Changelog](https://github.com/masomh-personal/hamadeh-dev/compare/v4.18.0...v4.18.1)

## [4.18.0] - 2026-12-28

### Added

- Count page views with Vercel Web Analytics, without cookies and on the live site only.

[Full Changelog](https://github.com/masomh-personal/hamadeh-dev/compare/v4.17.0...v4.18.0)

## [4.17.0] - 2026-12-27

### Added

- Show each use on the `stellar-ds` and `stellar-time` pages as a scenario: the structure or function, what you'd do without it, and a tested example.
- Add examples for prefix search, overlapping bookings, recurring schedules, and the repeated hour when clocks change.

### Changed

- Redesign both library pages with a summary of what each package guarantees, a longer story, and a closing link to the docs.
- State on the `stellar-time` page that it needs `Temporal`, built in or polyfilled.

[Full Changelog](https://github.com/masomh-personal/hamadeh-dev/compare/v4.16.1...v4.17.0)

## [4.16.1] - 2026-12-27

### Security

- Remove unsafe link and image URLs, such as `javascript:`, from compiled Markdown.

### Added

- License the code under MIT. Writing, photos, and branding stay all rights reserved.
- Include the SIL Open Font License text with the Hasklig font files.

### Documentation

- Bring the README and project docs up to date with the current site.

[Full Changelog](https://github.com/masomh-personal/hamadeh-dev/compare/v4.16.0...v4.16.1)

## [4.16.0] - 2026-12-25

### Added

- Show each library's own logo on its cards, pages, case studies and the blog sidebar.

### Changed

- Replace the library demos and API catalogs with short pages that say why each library exists and what it's for, with tested examples and links to the docs.
- Explain each library on the home and Projects cards.
- Use one content width on every page, with the back button beside the title.
- Upgrade `stellar-ds` and `stellar-time` to 2.3.0.

### Removed

- Remove the `temporal-polyfill` dependency, which only the demos used.

[Full Changelog](https://github.com/masomh-personal/hamadeh-dev/compare/v4.15.1...v4.16.0)

## [4.15.1] - 2026-12-25

### Maintenance

- GitHub releases now include the reviewed changelog entry and a link to compare versions.

[Full Changelog](https://github.com/masomh-personal/hamadeh-dev/compare/v4.15.0...v4.15.1)

## 4.15.0 - 2026-12-24

### Added

- Crossfade between pages and carry a clicked listing title into its article, in supporting browsers without reduced motion.

## 4.14.1 - 2026-12-24

### Changed

- Document that branches are checked locally because Vercel builds no previews, and complete the 4.14.0 notes.

## 4.14.0 - 2026-12-24

### Added

- Add a site-wide background of soft colour washes and grain, hidden in print and forced colors.
- Feature the latest blog post and fold single-post topics behind "More topics".
- Add a faint section-colored glow and scroll reveals that respect reduced motion.

### Changed

- Make the whole project card open its showcase.
- Stop the Email card on About from looking clickable.
- Move listing search to a full-width accessible combobox; results change on Enter or a chosen suggestion, without the artificial delay.
- Give section headings and spacing a clearer hierarchy, and let card titles wrap to two lines.

## 4.13.7 - 2026-12-23

### Changed

- Share command names, the pre-push hook, and release flow with the other site; replace Husky with Git's built-in hooks.
- Keep production on the previous version until checks, build, and browser tests pass.

## 4.13.6 - 2026-12-23

### Changed

- Push straight to `main` and let CI publish the tag and GitHub release once all checks pass.

## 4.13.5 - 2026-12-23

### Changed

- Move the Bun pin used by CI to 1.5.0.

### Fixed

- Make the command palette shortcut test wait for hydration so it no longer fails intermittently.

## 4.13.4 - 2026-12-23

### Changed

- Center standalone buttons and demo controls on small screens across About, Projects, case studies, and library showcases.
- Shorten homepage section labels on small screens so each link stays beside its heading.

## 4.13.3 - 2026-12-23

### Changed

- Cut font downloads by about 137 KB per page by subsetting Hasklig, with no change to typefaces or weights.

### Fixed

- Stop text from reflowing when the body font loads, most visibly on About and Two Sum.

## 4.13.2 - 2026-12-23

### Fixed

- Prevent an intermittent hydration error on missing pages when route code loads slowly.

## 4.13.1 - 2026-12-23

### Changed

- Refresh runtime and development dependencies, including TypeScript 7.1.2, Vite 8.4.5, and Valibot 1.6.0, and move the Bun pin to 1.4.5.
- Move Playwright and its CI container to 1.66.1 together.
- Remove the `fflate` override now that Satori pins a patched version itself.

## 4.13.0 - 2026-12-18

### Added

- Read engineering case studies for stellar-ds, stellar-time, and hamadeh.dev.
- Find collaboration opportunities on Projects and a link to the site case study in the footer.

### Changed

- Feature selected writing and compact project cards on the homepage while keeping the blog chronological.
- Expand the About page with leadership experience and a clearer career timeline.
- Distinguish inline topics from interactive controls and align section colors across navigation, cards, and articles.
- Refine button typography, showcase navigation, link hover states, and modal backdrops.

### Fixed

- Open the mobile navigation menu on missing pages.
- Wrap long inline code on narrow screens without changing code blocks.
- Keep project actions aligned and group Docs and GitHub together on small cards.

## 4.12.0 - 2026-12-18

### Added

- Search pages, projects, posts, and practice entries from the command palette with Cmd/Ctrl+K or the header search button.
- Preview project stats and copy install commands directly from the homepage.

### Changed

- Put featured projects first on the homepage, followed by recent writing, coding practice, and a short profile.
- Pair Nunito headings with Baloo 2 body text and give each navigation section its own icon and accent color.
- Keep topic tags neutral and highlight active filters in the section color.
- Refresh the About timeline, education, technical strengths, and contact cards.

### Fixed

- Keep navigation accessible on narrow screens and disable card lift and pointer spotlights when reduced motion is enabled.
- Improve syntax highlighting contrast in light mode and correct the blue coefficient in WCAG contrast tests.

## 4.11.4 - 2026-12-14

### Changed

- Shortened the `stellar-time` project card tagline in `lib/projects.ts` to match `stellar-ds`'s single-line length so side-by-side Featured Projects cards align cleanly.

## 4.11.3 - 2026-12-14

### Changed

- Removed static version badges and hardcoded `v2.0.0` strings from `stellar-ds` and `stellar-time` project cards (`lib/projects.ts`, `components/projects/ProjectCard.tsx`) and interactive showcase headers (`components/projects/ProjectShowcaseHeader.tsx`, `src/routes/projects/stellar-ds.tsx`, `src/routes/projects/stellar-time.tsx`) so library cards do not go stale between package releases.

## 4.11.2 - 2026-12-12

### Changed

- Upgraded `/blog` and `/practice` prefix search autocomplete (`lib/search-suggestions.ts`) from `TrieMap` (`stellar-ds/trie`) to path-compressed `RadixTree` (`stellar-ds/radix-tree`), collapsing long title chains into compact edges and sharing the `0.98 kB` gzipped chunk across listings and `/projects/stellar-ds`.
- Switched build-time ISO date parsing in `lib/recent-content.ts` and `scripts/generate-static-assets.ts` to `parseIsoDate` (`stellar-time/parse`), added `<lastmod>` to `/practice/*` entries in `sitemap.xml`, and emitted `datePublished` in `BlogPosting` and `TechArticle` JSON-LD.

### Fixed

- Enforced strict calendar date validation for frontmatter `publishedAt` in `lib/schemas.ts` via `stellar-time/parse` (`parseIsoDate`) with unit test coverage in `lib/schemas.test.ts`, rejecting impossible dates such as `2026-02-29` and `2026-02-30` at build time.

## 4.11.1 - 2026-12-12

### Fixed

- Eliminated Cumulative Layout Shift (CLS `0.181` to `0.001` on mobile, `0` on desktop) on `/projects/stellar-time` by rendering the playground tab bar immediately and reserving matching card height while `Temporal` initializes, bringing Lighthouse Performance to 100 across mobile and desktop.

## 4.11.0 - 2026-12-12

### Added

- Added a shared slim showcase header (`components/projects/ProjectShowcaseHeader.tsx`) with a 4-way package manager switcher (`bun`, `npm`, `pnpm`, `yarn`) that shifts the card's semantic accent color and updates the copyable install command.
- Added a shared searchable, filterable, and expandable `LibraryCatalog` component (`components/projects/LibraryCatalog.tsx`) featuring a concise TL;DR, "When to use it" guidance, build-time Shiki syntax-highlighted code examples with copy buttons, `Try demo` links, and direct `stellar-*.hamadeh.dev/examples/<id>/` documentation links.

### Changed

- Upgraded `stellar-ds` and `stellar-time` to `^2.0.0` in `package.json` and `bun.lock`, updating project metadata and sidebar promos across `/projects` and content pages.
- Redesigned `/projects/stellar-ds` around 5 flagship live demos (Caches, Graph v2 with A\* and Kruskal MST, Prefix Routing, Interval Tree, and CountMinSketch/BloomFilter) with consistent plain-English callouts and a 27-structure API catalog.
- Redesigned `/projects/stellar-time` around 5 flagship live Temporal demos (DST Traps, Free-Busy & non-drifting month-end splits, bidirectional Business SLA, RRULE & Vixie Cron, and Strict Parse/Format/Calendar) with consistent plain-English callouts and a 12-subpath API catalog.
- Updated `scripts/generate-static-assets.ts` to precompile Shiki HTML for both flagship demos and all 39 API catalog examples, and updated unit and Playwright E2E tests for the v2 showcases.

## 4.10.0 - 2026-12-09

### Added

- Added the `/projects` hub (`src/routes/projects/index.tsx`, `lib/projects.ts`) and navigation links in the header and footer showcasing `stellar-ds@1.0.1` and `stellar-time@1.0.1` (both published GA with SLSA v1 provenance).
- Added the interactive `/projects/stellar-ds` showcase with live browser workbenches for all 18 data structures and build-time Shiki syntax-highlighted usage snippets.
- Added the interactive `/projects/stellar-time` showcase with live browser workbenches covering all 12 `Temporal` subpath exports, build-time Shiki snippets, and lazy `temporal-polyfill` loading gated by `stellar-time/probe`.
- Added `TrieMap` prefix search autocomplete (`lib/search-suggestions.ts`) and bounded `LRUCache` search index caching (`components/ui/use-listing-search.ts`) on `/blog` and `/practice` powered by `stellar-ds`.
- Added a dual-library `SidebarProjectPromo` tabbed CTA (`stellar-ds` | `stellar-time`) beneath `On This Page` on blog posts and coding practice entries.
- Added launch blog posts for `stellar-ds` (`content/blog/building-stellar-ds-typescript-data-structures.md`) and `stellar-time` (`content/blog/building-stellar-time-temporal-typescript.md`).
- Added unit tests for the projects registry and library catalogs (`lib/projects.test.ts`, `lib/stellar-catalogs.test.ts`) and extended Playwright E2E and WCAG 2.1 AA axe-core coverage across `/projects`, `/projects/stellar-ds`, and `/projects/stellar-time`.

### Changed

- Updated the homepage (`src/routes/index.tsx`) with a side-by-side **Featured Projects** spotlight for `stellar-ds` and `stellar-time`, and linked both libraries in the About page **Current Focus** section.
- Updated `/blog` and homepage recency sorting (`lib/recent-content.ts`, `lib/mdx.ts`) to sort newest-first using `stellar-time/parse` and `stellar-time/compare`, and updated `scripts/generate-static-assets.ts` to emit `<pubDate>` in `rss.xml` and `<lastmod>` in `sitemap.xml` via `stellar-time/format`.

## 4.9.8 - 2026-12-07

### Added

- Added `docs/todo.md` as a lightweight repository task tracker with `P0`–`P3` priority guidelines and `Active`, `Waiting / Blocked`, and `Completed` sections.

## 4.9.7 - 2026-12-06

### Changed

- Removed local AI agent configuration (`.cursor/`, `.cursorignore`, `docs/agent-setup.md`, and `scripts/hooks/require-env-bun.*`) from version control and added `.cursor` and `.claude` to `.gitignore`.

## 4.9.6 - 2026-12-06

### Changed

- Updated the `/components` **Foundations** showcase (`components/showcase/FoundationsShowcase.tsx`) to live dual-theme CSS variable swatches with dark/light hex readouts and added a **Visual Ideology** stage documenting solid surfaces, the fixed atmospheric dot-grid canvas, 4-accent restraint, and clickable-only lift.
- Expanded `docs/styling.md` and `docs/color-system.md` with the finalized visual ideology, fixed `body::before` canvas calibration, and eased TOC navigation notes.

## 4.9.5 - 2026-12-06

### Changed

- Increased light-mode atmospheric radial wash luminance and architectural dot-grid contrast in `src/styles/globals.css` (`:root[data-theme="light"] body::before`) so the background glow and dot texture read clearly against white surfaces while preserving full WCAG AA+ text contrast.

## 4.9.4 - 2026-12-06

### Fixed

- Removed an accidental local `/tmp/stellar-ds-0.1.0-alpha.1.tgz` tarball entry from `package.json` and `bun.lock` that broke `bun install` on Vercel builds.

## 4.9.3 - 2026-12-06

### Changed

- Upgraded the site canvas to a fixed `body::before` atmospheric layer (`src/styles/globals.css`) pairing a 4-accent radial wash (Sky, Violet, Emerald, Amber) with a crisp `24px` architectural dot-grid and subtle Sky/Emerald intersection nodes tuned for both dark and light themes.

## 4.9.2 - 2026-12-06

### Changed

- Rewrote `README.md` to reflect the current TanStack Start + Vite 8 static architecture, v4.9 dual-theme design system, scripts, project tree, Playwright E2E/axe-core quality gates, and `VITE_*` environment variables, removing stale Next.js and dark-only references.
- Audited and updated `docs/architecture.md`, `docs/layout-system.md`, `docs/typescript-conventions.md`, `docs/release.md`, `docs/mdx-explanation.md`, and `docs/agent-setup.md` so all repository documentation matches the current codebase.

## 4.9.1 - 2026-12-05

### Changed

- Centered the split GitHub build badge directly above the copyright line beneath the footer hairline divider so the bottom bar aligns cleanly under the 4-column top grid (`components/layout/Footer.tsx`).
- Toned down homepage section accents by keeping section headings neutral (`text-heading`), replacing the solid buttons inside `About Me` with quieter `ActionChip` links, and adding `actionVariant="chip"` on `Card` so the `What's On This Site` cards use accent-matched `ActionChip` links (`src/routes/index.tsx`, `components/ui/Card.tsx`).

## 4.9.0 - 2026-12-05

### Added

- Added full dark and light theme support (`lib/theme.ts`, `components/layout/ThemeToggle.tsx`, `src/routes/__root.tsx`) defaulting to dark with zero-FOUC theme initialization, an accessible header toggle on desktop and mobile, and dual-theme WCAG 2.1 AA contrast verification across all 40 blog and practice tags (`components/blog/theme-contrast.test.ts`, `e2e/quality-guards.e2e.ts`).
- Added the fourth semantic accent (`violet`) alongside `sky`, `emerald`, and `amber`, plus reusable `ActionChip` (`components/ui/ActionChip.tsx`) and `Callout` (`components/ui/Callout.tsx`) primitives showcased on `/components`.
- Added build-time dual-theme Shiki highlighting (`vitesse-dark` and `vitesse-light` via CSS variables), double-bezel code frames, rounded Markdown table frames with docked legend support, and accent-tinted Markdown callout rendering (`src/server/markdown.ts`, `src/server/markdown.test.ts`).

### Changed

- Replaced frosted glass (`backdrop-blur`) chrome with solid elevated opaque surfaces, crisp hairline borders, subtle top specular highlights, and a zero-JS architectural dot-grid plus multi-accent radial wash canvas (`src/styles/globals.css`).
- Evolved the typography stack to `DM Sans Variable` paired with `Baloo 2 Digits` for headings, `Baloo 2` (weight `500` body, `600` uppercase buttons, `size-adjust: 105%`) for body and UI copy, and `Hasklig` for monospace eyebrows, chips, and code (`package.json`, `src/styles/globals.css`).
- Applied crisp `3px` left accent bars and color-matched 4-accent section headings across `/`, `/about`, `/blog/$slug`, `/practice/$slug`, and `/components`, restricting `-1px` hover lift strictly to clickable elements.
- Evolved `Footer` (`components/layout/Footer.tsx`) into a compact color-coded multi-column layout with subtle stack pills, crisp icons, and a hairline bottom bar retaining the dual-theme split GitHub build badge.
- Refactored `TableOfContents` (`components/markdown/TableOfContents.tsx`) into a unified `1.5px` vertical guide rail with a centered glowing active orb, accent-matched focus rings, and eased `requestAnimationFrame` smooth scrolling with arrival-synced heading spotlights.
- Updated `docs/color-system.md` and `docs/styling.md` to match the dual-theme design system, 4-accent palette, and typography stack.

### Fixed

- Fixed TOC click scrolling snapping rigidly under TanStack Router's `scrollRestoration` by gliding with cubic-out easing and deferring `history.replaceState` until arrival (`components/markdown/TableOfContents.tsx`).
- Fixed light-mode contrast across `BackButton` hover states, `Button` `outline`/`danger-soft` variants, `FilterList` sidebar markers and active pills, and difficulty badges.

## 4.8.0 - 2026-12-04

### Added

- Added a **Get in Touch** contact section on `/about` (`src/routes/about.tsx`) with direct Email (`mailto:` plus one-click Copy with polite `aria-live` feedback), LinkedIn, and GitHub cards, added `email` to the `ProfilePage` JSON-LD `mainEntity`, and covered it in `e2e/static-routes.e2e.ts`.

## 4.7.2 - 2026-12-04

### Fixed

- Pinned the `Back to Blog` header and `Series` overview card inside the desktop `TableOfContents` rail while scoping vertical scrolling to the `On this page` list so the series card is no longer clipped on `800px`-tall viewports (`components/markdown/TableOfContents.tsx`).
- Formatted sidebar series `Prev`/`Next` links to display `Part N: <subtitle>` with a full-title `title` tooltip instead of repeating the series name before truncation (`src/routes/blog/$slug.tsx`).

## 4.7.1 - 2026-12-04

### Changed

- Pinned every CI job to `ubuntu-24.04` instead of `ubuntu-latest` and moved the E2E job into the official `mcr.microsoft.com/playwright:v1.65.1-noble` container (Bun installed via npm, 10-minute timeout), removing the run-time `playwright install-deps` apt step that stalled during the 4.7.0 release (`.github/workflows/ci.yml`).
- Documented the CI runner policy (pinned LTS runner, Playwright image tag kept in lockstep with `@playwright/test`, no run-time apt or browser installs, fail fast, diagnose before re-running) in `docs/release.md` and `.cursor/rules/core-standards.mdc`.

## 4.7.0 - 2026-12-03

### Added

- Added build-time `h2` heading extraction (`src/server/markdown.ts`, `scripts/generate-static-assets.ts`) and a sticky right-rail `TableOfContents` (`components/markdown/TableOfContents.tsx`) with deterministic `rAF` scroll-spy, glowing active indicator, smooth-scroll arrival highlight, and mobile `<details>` navigation on blog and coding practice pages (plus a compact Series overview card on series posts).
- Added a top `ReadingProgressBar` (`components/layout/ReadingProgressBar.tsx`) driven by passive scroll events and GPU `scaleX` transforms.
- Added `ShowcaseStage` and `FoundationsShowcase` (`components/showcase/`) introducing an interactive Soft Graphite design-system **Foundations** lab tab alongside interactive `ButtonShowcase` and `BadgeShowcase` playgrounds on `/components`.
- Added build-time + live-hydrated tenure duration calculation (`lib/experience-duration.ts`, `lib/experience-duration.test.ts`, `VITE_BUILD_YEAR` / `VITE_BUILD_MONTH` in `vite.config.ts` and `src/vite-env.d.ts`).

### Changed

- Applied a full-site **Machined Soft Graphite** visual polish (`src/styles/globals.css`), adding `--color-surface-stage`, `--divider`, `--specular-top`, unified motion tokens, top specular card rims, hover-capable pointer spotlights, custom `::selection` / scrollbars, recessed complexity stat tiles, and staggered hero reveal.
- Updated header active navigation indicators to a flush `2px` bottom bar (`components/layout/Header.tsx`, `components/ui/NavLink.tsx`).
- Updated career timeline entries on `src/routes/about.tsx` with right-aligned borderless full-month date ranges, live tenure durations, a `Current` indicator badge, and updated the M.S. Software Engineering expected graduation date to `December 2028`.
- Upgraded blog series navigation (`src/routes/blog/$slug.tsx`) with progress pips and full-width single-card endcap layouts on first and final parts.
- Moved desktop `BackButton` controls above the sticky `TableOfContents` on `/blog/$slug` and `/practice/$slug` (`components/layout/BackButton.tsx`, `components/blog/BlogPostHeader.tsx`) with a mint `accent="secondary"` variant for Coding Practice (`src/routes/practice/$slug.tsx`).
- Styled LeetCode difficulty badges as recessed monospace capsules with 3.5px 3-pillar signal meters (`components/ui/Badge.tsx`) and replaced the Coding Practice reading-time icon with a mint `HiCode` icon (`src/routes/practice/$slug.tsx`).
- Unified the 10-tab `/components` studio layout (`src/routes/components.tsx`) and synced `docs/styling.md` and `docs/color-system.md`.

### Fixed

- Removed a stray underscore link-underline artifact beside markdown heading `#` anchors (`src/styles/globals.css`).

## 4.6.1 - 2026-12-02

### Changed

- Added a code icon (`HiCode`) to the homepage secondary hero CTA button and shortened its label from **View Coding Practice** to **Coding Practice** (`src/routes/index.tsx`) for balanced button widths.

## 4.6.0 - 2026-12-02

### Changed

- Renamed the Code Problems / LeetCode section to **Coding Practice** site-wide (`components/layout/Header.tsx`, `src/routes/index.tsx`, `src/routes/__root.tsx`, `components/problems/`, and showcase copy) and removed the `(LeetCode)` suffix from card titles.
- Migrated routes and static assets from `/problems` to `/practice` (`src/routes/practice/`, `vite.config.ts`, `scripts/generate-static-assets.ts`, sitemap, search index, OG images, internal content cross-links, docs, skills, and E2E specs), with permanent 308 redirects from `/problems` and `/problems/:slug*` in `vercel.json`.
- Replaced the flat difficulty-only sidebar with a blog-style multi-tag topic filter (`?tag=`) backed by 17 registered `PROBLEM_TAGS` (`lib/schemas.ts`, `components/problems/problem-tags.ts`, `lib/problem-listing.ts`), including `DSA`, `Hash Map`, `Arrays`, `Strings`, `Two Pointers`, `Trees`, `Heap`, `Stack`, `Linked List`, `Binary Search`, `Sorting`, `Math`, `Bit Manipulation`, `Graphs`, `Dynamic Programming`, `Sliding Window`, and `System Design`, and backfilled tags across all 25 entries.

## 4.5.0 - 2026-12-02

### Changed

- Updated the homepage (`src/routes/index.tsx`, `scripts/generate-static-assets.ts`) to automatically surface the 3 most recent blog posts (**Recent Writing**) and 3 most recent code problems (**Recent Code Problems**) instead of manually pinned featured items.
- Added internal `publishedAt` (`YYYY-MM-DD`) metadata support in `lib/schemas.ts`, `lib/content/blog.ts`, `lib/content/problems.ts`, and `lib/problem-markdown.ts`, backfilled all existing blog posts and code problems from git history, and added deterministic recency sorting (`lib/recent-content.ts`, `lib/recent-content.test.ts`).

## 4.4.0 - 2026-12-02

### Added

- Added the blog post **Doc Slop in the Age of AI** (`content/blog/doc-slop-in-the-age-of-ai.md`), covering AI verbosity across docs, PR descriptions, TDDs, and Slack, the habit of reading everything you send, a four-part framework (Problem/Why, What, How, Business Value), and a before/after rewrite.
- Added a generic, comparator-driven **Binary Heap (Min / Max)** implementation (`solutions/binary-heap/`) with O(n) Floyd bottom-up heapify, single-pass `replace`, full `bun:test` suite, and published write-up (`content/problems/binary-heap.md`).
- Added a generic, iterative **Binary Search Tree** implementation (`solutions/binary-search-tree/`) with encapsulated nodes, lazy generator traversals, full `bun:test` suite, and published write-up (`content/problems/binary-search-tree.md`).

## 4.3.0 - 2026-11-30

### Changed

- Redesigned hamadeh.io into a **Soft Graphite** dark mode theme (`#1f2024` canvas, `#2a2b30` cards, `#24252a` header/footer/inputs, `#15161a` recessed code blocks with `vitesse-dark` highlighting, muted pastel accents `#8ecae6` Blue / `#95d5b2` Green / `#f2c57c` Amber / `#f29ca3` Coral, crisp white labels on deep muted solid buttons with tactile hover lift & ambient glow, and an upgraded pastel-accented GitHub footer badge).
- Unified `/blog` and `/problems` listings onto a shared `ContentListing` component (`components/ui/ContentListing.tsx`), extracted `JsonLd` (`components/seo/JsonLd.tsx`), removed residual Next.js config/directives/fallbacks, and converted listing JSON imports to dynamic imports (`src/data/content.ts`).
- Inverted `BackButton` styling (`components/layout/BackButton.tsx`) to pastel blue by default with white hover, moved `PageHeader`'s `Back to Home` button (`components/layout/PageHeader.tsx`) into the top-right header row site-wide, and enabled the header divider on `/components` (`src/routes/components.tsx`).
- Updated client listing search (`lib/blog-search-scheduler.ts`, `components/ui/use-listing-search.ts`, `components/ui/SearchInput.tsx`, `components/ui/ContentListing.tsx`) to use a `400ms` debounce and `650ms` minimum searching floor synced with the lazy search-index fetch, paired with a frosted-glass `SearchEqualizer` pill over blurred & dimmed results.
- Added `Cache-Control` headers for images, branding assets, OG PNGs, sitemap, and `robots.txt` in `vercel.json`.

### Fixed

- Added the missing `--color-surface-outline` (`#9499aa`) and `--border` tokens in `src/styles/globals.css`, standardized divider contrast (`components/ui/PostCard.tsx`), and converted `.text-heading`/`.text-content*` classes to Tailwind v4 `@utility` directives.
- Fixed font weight and body-size drift across cards, prose `<p>`/`<li>` elements (`0.9375rem` `Lexend`), and About sections; boosted four low-contrast Shiki `vitesse-dark` tokens and added keyboard `tabIndex={0}` focus styling to scrollable code blocks (`src/server/markdown.ts`).
- Fixed WCAG contrast on problem intro metadata (`src/routes/problems/$slug.tsx`) and active `/components` tab subtitles, removed the `package.json` client bundle leak in favor of build-time `VITE_APP_VERSION` (`vite.config.ts`), fixed `404` `noindex, nofollow` (`src/routes/$.tsx`), `robots.txt`, `ProfilePage`/`author` JSON-LD, `180x180` `apple-touch-icon.png` generation, and the mobile search hydration cancel race.

### Added

- Added automated WCAG contrast unit tests (`components/blog/theme-contrast.test.ts`), markdown/Shiki unit tests (`src/server/markdown.test.ts`), component-utils unit tests (`components/ui/component-utils.test.ts`), `@axe-core/playwright` WCAG 2.1 AA + typography/SEO/reduced-motion E2E regression guards (`e2e/quality-guards.e2e.ts`), and `oxlint --deny-warnings`.

## 4.2.0 - 2026-11-29

### Changed

- Redesigned hamadeh.io into a **Crisp Editorial Light** theme (`#f3f4f6` soft-gray canvas, elevated `#ffffff` cards with layered drop shadows, `#09090b` headings, `#27272a` body text, and pure white header/footer) paired with dark `#0b0b0e` Shiki `catppuccin-mocha` code blocks.
- Updated the semantic accent hierarchy to Cobalt Blue (`#2563eb`) primary, Emerald Green (`#047857`) secondary, and Burnt Orange (`#c2410c`) tertiary with crisp white text (`font-body font-bold`) on solid buttons and consistent `font-baloo font-semibold` weight across badges and filter pills, maintaining 100/100/100/100 Lighthouse scores across `/`, `/about`, `/blog`, and `/problems`.
- Added a subtle hairline divider between card titles and excerpts in `components/ui/PostCard.tsx` across Featured Writing, Blog, and Code Problems cards.
- Upgraded the footer GitHub badge (`components/layout/Footer.tsx`) to a split GitHub repository badge with a dark `#24292f` Octocat cap and monospace version/branch/SHA metadata segment.
- Updated all 23 blog tag colors (`components/blog/blog-tags.ts`), problem difficulty filters (`components/problems/difficulty-filter.ts`), `Badge` tones, `Tabs`, `SearchInput`, `BackButton`, `public/branding/favicon.svg`, `theme-color`, and Open Graph cards (`lib/og.tsx`) for WCAG AA+ light-mode contrast.

## 4.1.0 - 2026-11-28

### Changed

- Redesigned the site-wide dark theme to **Carbon Mocha** (`#111114` canvas, `#16161a` flat hairline cards, `#0b0b0e` recessed code blocks) paired with solid Catppuccin Mocha pastel buttons (`Blue #89b4fa`, `Teal #94e2d5`, `Peach #fab387`, `Red #f38ba8` with `#11111b` uppercase labels) delivering WCAG AAA contrast without glossy button glare.
- Switched Shiki syntax highlighting in `src/server/markdown.ts` to the built-in `catppuccin-mocha` theme so code blocks harmonize directly with page surfaces and accents.
- Updated `src/routes/components.tsx` sidebar tabs, `components/layout/BackButton.tsx`, `public/branding/favicon.svg`, `src/routes/__root.tsx` `theme-color`, and Open Graph cards (`lib/og.tsx`) to match the Carbon Mocha palette.

### Fixed

- Updated the `security` blog tag color in `components/blog/blog-tags.ts` to Catppuccin Red (`#F38BA8`) so all tag badges pass WCAG AA contrast on Carbon Mocha card surfaces.

## 4.0.2 - 2026-11-28

### Changed

- Updated the site-wide semantic color palette in `src/styles/globals.css` and `components/ui/Button.tsx` to a Cobalt / Teal / Indigo cool triad with crisp white text on solid buttons while maintaining 100 Lighthouse Accessibility (WCAG AA+).
- Consolidated `BackToHomeLink`, `Back to Blog`, and `Back to Problems` into a single shared `BackButton` component (`components/layout/BackButton.tsx`) used across page headers and detail views.
- Upgraded the homepage "View all posts" and "View all problems" links (`src/routes/index.tsx`) to `sm` buttons with bold count badges and trailing arrows.
- Replaced floating code-block copy overlays with a slim top header bar (`src/server/markdown.ts`, `components/markdown/RichMarkdownContent.tsx`, `src/styles/globals.css`) displaying the language label (or `CODE` for plain monospace blocks) and a compact Copy/Copied button, removing the extra top blank line.

### Fixed

- Fixed Shiki `data-language` attribute lookup in `src/server/markdown.ts` so fenced language labels (`TYPESCRIPT`, `BASH`, `HTTP`, `JSON`, `JAVASCRIPT`) render consistently in code-block headers.

## 4.0.1 - 2026-11-28

### Fixed

- Improved button text contrast on filled `primary`, `secondary`, `tertiary`, and `danger` variants in `components/ui/Button.tsx` by switching foreground text to `text-slate-950` (WCAG AAA on accent fills) and raised filter count badge opacity in `components/ui/FilterList.tsx` to `opacity-90`, bringing Lighthouse Accessibility to 100 across `/`, `/blog`, and `/problems`.
- Resolved the Lighthouse `label-content-name-mismatch` warning on the footer GitHub badge (`components/layout/Footer.tsx`) by replacing `aria-label` with visually hidden `sr-only` prefix text so the accessible name includes the visible version and branch label.

### Changed

- Preloaded the homepage hero WebP avatar (`/images/avatar_prof.webp`) in `src/routes/index.tsx` and narrowed `@fontsource/baloo-2` imports in `src/styles/globals.css` to Latin subsets to trim render-blocking CSS and improve mobile LCP.

## 4.0.0 - 2026-11-28

### Changed

- Migrated the site from Next.js 16 (App Router) to TanStack Start 1.0 and Vite 8 with static prerendering to `dist/client/` deployed on Vercel via `vercel.json`, reducing client JS transfer size by ~20–25% (162–164 KB gzipped) and bringing mobile TBT to 0ms across audited routes.
- Replaced `react-markdown`, `rehype-highlight`, and `highlight.js` with a build-time `unified` and Shiki (`@shikijs/rehype`, `github-dark-default`) compilation pipeline (`src/server/markdown.ts` and `scripts/generate-static-assets.ts`), shipping zero Markdown parser or syntax highlighter JavaScript to the browser while preserving heading anchors and delegated copy-code buttons.
- Replaced `@tailwindcss/postcss` and `postcss` with `@tailwindcss/vite`, switched Google Fonts from `next/font` to self-hosted `@fontsource` packages, and replaced `next/og` with build-time Satori + Resvg PNG generation (`lib/og.tsx`).
- Moved `/blog` and `/problems` URL filters, search queries, and pagination onto TanStack Router file-based routes with Valibot `validateSearch` schemas and static `import.meta.glob` per-slug data loaders (`src/data/content.ts`).
- Converted homepage and about avatars to retina-sized WebP assets (`public/images/avatar_prof.webp` and `public/images/about.webp`), reducing image payload by over 90%.
- Updated CI workflows (`.github/workflows/ci.yml`), Playwright static preview serving (`scripts/serve-static.ts`), architecture documentation, README, rules, and skills to reflect the TanStack Start + Vite stack.

### Security

- Preserved strict Content-Security-Policy, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy, and `nosniff` response headers in `vercel.json` (mirrored locally by `scripts/serve-static.ts`) and pinned `fflate` (`^0.7.5`) alongside `postcss-selector-parser` (`^7.1.6`) to keep `bun audit` at zero vulnerabilities.

## 3.14.1 - 2026-11-28

### Added

- Added a Playwright end-to-end test suite (`e2e/*.e2e.ts`) covering Desktop (`1280x800`) and Mobile (`390x844`) viewports against the production build, including runtime/hydration error guards, reduced-motion checks, 404/SEO/OpenGraph/security-header verification, and a GitHub Actions `e2e` job with Chromium caching and failure artifact uploads.

### Fixed

- Fixed 404 prefetch errors in `app/components/sections/BlogShowcase.tsx` by using real published blog post slugs in the showcase examples.
- Fixed horizontal overflow on narrow mobile viewports in `components/ui/PaginationNav.tsx` by allowing large pagination ranges to wrap cleanly.

### Changed

- Updated testing rules, release workflow docs, and component skills to include Playwright E2E verification before pull requests to `main`.

## 3.14.0 - 2026-11-28

### Added

- Added a branded searching state (`LoadingIndicator` with skeleton shimmer) in the main results area of `/blog` and `/problems` while searches are in flight, paired with a 1000ms search beat after the 400ms typing debounce.
- Added a pure-CSS, `prefers-reduced-motion`-safe motion system (`app/globals.css`) covering progressive cross-page View Transitions, staggered card reveals on search/filter/page changes, tab panel fades, card hover lift, and subtle icon/label micro-interactions.

### Fixed

- Fixed a horizontal scrollbar in the sticky desktop filter sidebar on `/blog` and `/problems` by moving the hover nudge onto the inner label and adding focus-ring breathing room inside `<aside>`.

## 3.13.1 - 2026-11-27

### Fixed

- Passed deterministic input IDs (`blog-search-input` and `problem-search-input`) to `SearchInput` across `<Suspense>` fallbacks and client listings to prevent React `useId()` hydration mismatches.
- Refactored remaining `.then()/.catch()` promise chains in `components/ui/use-listing-search.ts` and `lib/mdx.ts` to `async`/`await` with `try`/`catch`, ensuring non-OK search index responses are retried instead of cached as empty.

### Changed

- Updated `.cursor/rules/typescript-react-next.mdc` to codify preferring `async`/`await` with `try`/`catch` over `.then()/.catch()` chains.

## 3.13.0 - 2026-11-27

### Added

- New blog post, "Build for Users, Not for Your Diff", on deciding what to build and what to cut from the end user's seat rather than optimizing code in isolation.
- New blog post, "Timeouts, Rate Limits, and Circuit Breakers: Designing for Slow Failures", on preventing cascading failures when downstream dependencies slow down.
- Added static client-side search across titles, metadata, and body copy for both `/blog` (`/blog/search-index.json`) and `/problems` (`/problems/search-index.json`), with a 400ms typing debounce, 600ms searching state, URL `?q=` sync, and unit tests.
- Added the reusable `SearchInput` UI component in `components/ui` with `equalizer` (default) and `terminal` inline searching indicators, keyboard shortcuts (`Enter` and `Escape`), and a new Search section in `/components`.

### Changed

- Updated `/problems` to match the `/blog` left-sidebar layout with `SearchInput` above the difficulty filter list and an empty-state reset action.

## 3.12.1 - 2026-11-22

### Changed

- Moved Oxlint plugin configuration (`react`, `unicorn`, `typescript`, `oxc`, `jsx-a11y`, `nextjs`) into `.oxlintrc.json` and removed the duplicated CLI flags from `package.json` and `scripts/check-staged.ts`.

## 3.12.0 - 2026-11-22

### Added

- Homepage now surfaces curated Featured Writing and Featured Code Problems sections driven by optional `featured` frontmatter, alongside `WebSite` and `Person` JSON-LD metadata.
- Blog posts in multi-part series now render Previous/Next series navigation (`series` and `seriesOrder` frontmatter), applied across the 5-part SOLID in the AI Era and 4-part Grokking the System Design Interview series.
- Markdown headings now generate build-time `#` anchor links with collision-safe IDs and sticky-header scroll offset.
- Blog posts now display up to three tag-matched Related Posts below the article.

### Changed

- Converted `Header` and `Button` to Server Components with focused `NavLink` and `MobileMenu` client islands, and updated `CopyCodeButton` to read code from the DOM on click instead of duplicating raw code in RSC payloads.
- Switched Google Fonts to variable fonts with deferred preloading for `Baloo 2` and `Fira Code`, enabled AVIF/WebP image optimization, and added `preload` to the About page portrait.
- Re-enabled static route prefetching on blog and problem cards (removing per-card `NavigationOverlay` mounts) and disabled redundant prefetches on client-filtered tag and pagination links.
- Parallelized Markdown corpus reads in `lib/mdx.ts`, stripped `filePath` at the `lib/content/*` boundary, shared problem-section parsing in `lib/problem-markdown.ts`, validated blog tags against a single `BLOG_TAGS` registry, and synced `docs/architecture.md` and `docs/mdx-explanation.md`.

### Fixed

- Fixed homepage hero avatar layout shift by matching `avatar_prof.jpg`'s intrinsic portrait dimensions (`874x983`).
- Narrowed dynamic route error handling to `ContentNotFoundError` so corrupt frontmatter fails builds loudly instead of rendering a 404, and cleared rejected promises in the production corpus cache.
- Fixed active-route prefix matching, mobile menu dismissal on Back/Forward navigation and outside clicks, card heading hierarchy (`h3` under section `h2`s), `FilterList` `aria-current="page"`, disabled pagination links, `LoadingIndicator` live status role, and floating copy-button overlap on code blocks.
- Awaited async rejection assertions in `lib/mdx.test.ts` and added unit tests for series navigation, related posts, heading ID allocation, problem section splitting, and active nav matching.

### Security

- Removed the unlinked `public/resume.pdf` asset from public serving.
- Added `poweredByHeader: false`, production `Strict-Transport-Security`, dev-safe CSP (`upgrade-insecure-requests` in production only), `http:`/`https:` origin validation for `NEXT_PUBLIC_SITE_URL`, XML-escaped URLs and control-char stripping in `/blog/rss.xml`, and automatic `rel="noopener noreferrer"` on external `Button` links.
- Hardened `scripts/new-problem.ts` and `scripts/publish-problem.ts` with strict slug validation, path-containment checks, Valibot validation and timeouts on LeetCode GraphQL responses, and safe comment/string escaping.
- Pinned GitHub Actions in `.github/workflows/ci.yml` to commit SHAs with `persist-credentials: false` and job timeouts.

## 3.11.0 - 2026-11-21

### Added

- New blog post, "Why System Architecture Matters More in the Age of AI", on why locally clean AI-generated code can still create globally broken systems and how the 10,000-foot view protects boundaries, failure domains, and business fit.
- New problem, First Missing Positive, solved with in-place cyclic index swaps in O(n) time and O(1) auxiliary space, with a tested solution and write-up.
- Added the `linkedin-post` Cursor skill for drafting standalone LinkedIn posts without site links or self-promotion.

## 3.10.1 - 2026-11-13

### Changed

- Refreshed Next.js to 16.4.6, Oxlint to 1.93, Oxfmt to 0.78, Tailwind CSS and `@tailwindcss/postcss` to 4.3.5, PostCSS to 8.5.33, and `@types/node` to 26.6.6. Oxfmt reflowed one union type in `docs/architecture.md`.
- Removed pinned library versions from the README so it no longer goes stale on every dependency update. Exact versions live in `package.json` and `bun.lock`.
- Renamed the workspace in `bun.lock` from the old `thoughtfulcode-app` to `hamadeh-io` to match `package.json`.

## 3.10.0 - 2026-11-13

### Added

- New blog post, "Why Math Makes Better Programmers", on how invariants, induction, boolean logic, and precise definitions carry over from math into everyday code.
- New problem, Count Primes, solved with the Sieve of Eratosthenes in O(n log log n) time, with a tested solution and a write-up that contrasts it with trial division.

## 3.9.1 - 2026-10-25

### Changed

- Documented that every merge to `main` ends with a `vX.Y.Z` tag on the merge commit and a GitHub release marked Latest, with the exact commands in the `release` skill and a matching step and checklist item in `docs/release.md`.

## 3.9.0 - 2026-10-25

### Added

- Posts and problems now show a calculated reading time, estimated from the Markdown body with code blocks weighted separately from prose, so nothing has to be written by hand.

### Changed

- Removed post dates everywhere: the frontmatter fields, the cards and headers, the RSS feed, the sitemap, and the structured data. Blog and problem lists now sort alphabetically by title.
- Redesigned the blog list with a sticky topic sidebar that shows a count per tag, collapsing into a scrolling row of pills on small screens, and paginated it 12 posts per page with the existing pagination component. The selected topic and page live in the URL, so filtered views are shareable and `/blog` stays statically generated.
- Refreshed React to 19.3.1, the Radix slot and tabs primitives, Oxlint to 1.89, PostCSS to 8.5.31, and the Bun and Node type packages.
- Gave Code Problems the same treatment: difficulty pills tinted with the LeetCode colors and a count per level, 12 problems per page with the existing pagination component, and the selection kept in the URL so `/problems` stays statically generated.
- Renamed the Engage team to Commerce on the home and About pages.
- Simplified the post and problem cards by dropping the divider lines and call-to-action row and clamping excerpts to three lines.
- Replaced the Markdown reading time regex with a single-pass line scanner that also handles indented and unclosed code fences.

### Fixed

- Open Graph chips on problem cards no longer share a React key when time and space complexity match, and card actions no longer key on their list position.

### Security

- Upgraded Next.js to 16.4.3, which resolves the advisories open against 16.3.6, including two critical remote code execution issues in image optimization and `use cache`, a denial of service in Server Actions, and several cache poisoning and information disclosure issues.
- Updated `source-map-js` to 1.2.2 for an event-loop denial of service advisory.
- Added a temporary `postcss-selector-parser` override to `^7.1.6`. `@tailwindcss/typography` 0.5.20, already the latest release, pins the vulnerable 6.0.10 exactly. The compiled CSS is byte-for-byte identical with the override. Remove it once typography ships a patched range.

## 3.8.0 - 2026-09-28

### Added

- Added Validate Binary Search Tree as a Medium problem solved two ways, a bottom-up recursive range check and a top-down iterative DFS with an explicit stack of bounds, with every test run against both.
- Published a post on recursion versus iteration on trees and what the call stack is really holding for you.

### Changed

- Refreshed Next.js to 16.3.6, React to 19.3.0, Valibot to 1.5.0, Tailwind Merge to 3.7.0, Oxlint to 1.85, Oxfmt to 0.70, and the type packages, and moved the Bun pin to 1.4.2.
- Enabled typed routes, so links are checked against real routes during CI type-checking.
- Brought the architecture, styling, and color docs back in line with the code.
- Turned off the `AGENTS.md` and `CLAUDE.md` files `next dev` now generates for AI agents, since agent guidance already lives in the Cursor rules and `docs/agent-setup.md`.

### Fixed

- The About, Blog, and Code Problems pages now share their own title, description, and URL on social cards instead of the homepage's.
- The 404 page renders on the server with its own title and no longer points its canonical tag at the homepage, and unknown post and problem slugs return 404 at routing.
- Resolved two React warnings raised by the new Oxlint release, including a ref written during render on the blog list.

### Security

- Added a same-origin Content Security Policy header to every response.
- Removed the PostCSS and Sharp overrides now that upstream ranges resolve versions with no known advisories.

## 3.7.1 - 2026-09-24

### Changed

- Reorganized the Cursor agent setup around current Cursor features: two always-on rules, file-scoped rules that point to the detailed docs, on-demand skills for problem, blog, UI component, dependency, and release workflows, and readonly reviewer and security subagents.
- Replaced the persona playbook with `docs/agent-setup.md`, a map of which rule, skill, subagent, or hook handles each kind of request.

### Added

- Added a Cursor `beforeShellExecution` hook that denies agent commands running bare `bun`, preventing the editor from corrupting Bun's shared shims.

### Fixed

- `publish:problem` now refreshes an existing post's frontmatter and code block in place instead of refusing, and builds new posts from an unpublished `solutions/<slug>/problem.md` draft. Scaffolding no longer creates a stub post that fails `content:check`.
- Fixed the writing rule that banned hyphens instead of em dashes, and retargeted PR guidance from a nonexistent `develop` branch to release branches merged into `main`.

## 3.7.0 - 2026-09-05

### Added

- Published the final SOLID part on when applying the principles makes code worse and how to tell earned abstraction from abstraction tax.
- Added a constant-time LRU cache built on a map and a sentinel-bounded doubly linked list, with eviction-order tests and a Medium problem post.

### Changed

- Refreshed Next.js, Oxlint, PostCSS, and type packages, moved Oxfmt to 0.66, and realigned the PostCSS override pin with its dependency range.
- Updated the CI workflow to `actions/checkout` v7 and `actions/cache` v6.

## 3.6.0 - 2026-08-30

### Added

- Published a practical guide to choosing classes for objects with identity, evolving state, and protected invariants.
- Added a from-scratch `AllOne` frequency tracker with average `O(1)` operations, comprehensive tests, and a Hard problem post.

## 3.5.1 - 2026-08-30

### Security

- Upgraded Next.js to 16.3.3 to patch two critical unauthenticated remote code execution vulnerabilities affecting AVIF image optimization and Windows-hosted servers.

### Changed

- Updated Node and React DOM types, Oxfmt, Oxlint, Sharp, and browser compatibility data to their current stable releases.

## 3.5.0 - 2026-08-22

### Added

- Published a practical dependency-security article covering advisory audits, transitive risk, lifecycle scripts, and residual risk.
- Added a tested `O(n)` solution and problem post for Product of Array Except Self.
- Added distinct presentation colors for every blog tag currently in use.

### Changed

- Upgraded Bun to 1.4.0 and refreshed all direct dependencies to their current stable releases.
- Consolidated local checks and Next.js production builds on TypeScript 7.
- Increased blog-tag background opacity and derived backgrounds from each tag color for consistent contrast.
- Updated runtime, TypeScript, and release documentation for the current toolchain.

### Security

- Removed the high-severity `js-yaml` and `nanoid` advisories from the locked dependency graph.
- Verified the lockfile with Bun's advisory audit and blocked dependency-script report.
