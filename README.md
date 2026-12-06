# hamadeh.dev

Personal portfolio, engineering notebook, and coding practice archive for Masom Hamadeh, live at **[hamadeh.dev](https://hamadeh.dev)**.

Built as a fully static, prerendered site with zero runtime server RPCs and zero client-side Markdown or syntax-highlighting JavaScript. Every architectural choice favors clarity, accessibility, and long-term maintainability over cleverness.

[![Live Site](https://img.shields.io/badge/live-hamadeh.dev-2e6a8e?style=flat-square)](https://hamadeh.dev)
[![Release](https://img.shields.io/github/v/release/masomh-personal/hamadeh-dev?style=flat-square&color=286e52)](https://github.com/masomh-personal/hamadeh-dev/releases/latest)
[![CI](https://img.shields.io/github/actions/workflow/status/masomh-personal/hamadeh-dev/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/masomh-personal/hamadeh-dev/actions/workflows/ci.yml)

---

## What's Inside

- **Engineering Blog (`/blog`)**: Long-form technical posts and multi-part series on software design, systems tradeoffs, TypeScript, and tooling, with URL-driven search, topic filtering, RSS (`/blog/rss.xml`), and per-post OpenGraph images.
- **Coding Practice (`/practice`)**: Data structures, algorithms, and systems exercises implemented and tested locally in `solutions/<slug>/` with `bun:test`, paired with complexity breakdowns and tradeoff write-ups verified verbatim against the source code.
- **Component Lab (`/components`)**: Interactive showcase for project-owned UI wrappers (`Button`, `ActionChip`, `Callout`, `Card`, `Badge`, `Tabs`, `SearchInput`, `PaginationNav`) plus a Foundations tab for color tokens, typography, and motion.
- **About (`/about`)**: Career timeline with live tenure calculations, education, technical strengths, and direct contact options.

---

## Design System

The UI shares the visual language of `stellar-ds`, adapted for long-form engineering writing:

- **Dual Theme (Dark Default + Clean Light)**: Soft Graphite dark surfaces (`#1f2024` canvas, `#24252a` chrome, `#282a30` cards) and Clean Light surfaces (`#ffffff` canvas, `#f7f8fb` cards, `#eef1f6` hover) with zero-FOUC initialization (`lib/theme.ts`) and an accessible header toggle (`components/layout/ThemeToggle.tsx`).
- **Solid Surfaces & Subtle Depth**: Opaque elevated containers with crisp hairline borders, `1px` top specular rims, and a zero-JS architectural dot-grid plus multi-accent radial wash canvas (no `backdrop-blur` glassmorphism).
- **4-Accent Semantic Palette**: `sky`, `emerald`, `violet`, and `amber` tokens with automated WCAG 2.1 AA contrast verification (`>= 4.5:1` for accents and all 40 blog/practice tags, `>= 7.0:1` for core copy) in both dark and light modes.
- **Typography**: `DM Sans Variable` paired with `Baloo 2 Digits` for headings, `Baloo 2` (`500` body, `600` uppercase buttons, `size-adjust: 105%`) for body and UI copy, and local `Hasklig` for monospace eyebrows, chips, tables, and code.
- **Reading Experience**: Build-time dual-theme Shiki (`vitesse-dark` and `vitesse-light` via CSS variables) inside double-bezel code frames, rounded Markdown table frames with docked legends, accent-tinted callouts, and a unified `1.5px` vertical TOC guide rail with eased smooth scrolling and arrival spotlights.

See [`docs/color-system.md`](docs/color-system.md) and [`docs/styling.md`](docs/styling.md) for full token ladders and conventions.

---

## Tech Stack

Exact versions live in [`package.json`](package.json) and `bun.lock`.

| Layer                    | Technology                                          | Why It Was Chosen                                                                                  |
| ------------------------ | --------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| **Framework & Bundler**  | TanStack Start 1.0 + Vite 8                         | Type-safe file routing and full static prerendering to `dist/client/`                              |
| **UI Library**           | React 19 + Radix Primitives                         | Project-owned wrapper components in `components/ui/` with accessible behavior                      |
| **Language**             | TypeScript 7 (native compiler)                      | Strict typing with fast local and CI type checking                                                 |
| **Styling**              | Tailwind CSS v4 (`@tailwindcss/vite`)               | CSS-first `@theme` tokens compiled directly by Vite                                                |
| **Content & Code**       | `unified` + `@shikijs/rehype` + `@11ty/gray-matter` | Build-time Markdown compilation and dual-theme syntax highlighting (0 KB parser JS in browser)     |
| **Validation**           | Valibot                                             | Lightweight schema validation for frontmatter and route search params                              |
| **Social Images**        | Satori + `@resvg/resvg-js`                          | Build-time OpenGraph PNG generation for every route, blog post, and problem                        |
| **Linting & Formatting** | Oxlint + Oxfmt                                      | Fast Oxc-powered linting (with a11y/React rules) and formatting                                    |
| **Testing**              | `bun:test` + Playwright + `@axe-core/playwright`    | Fast unit/contrast/algorithm tests plus desktop and `390px` mobile E2E and WCAG 2.1 AA audits      |
| **Runtime & Hosting**    | Bun + Vercel (`dist/client/`)                       | Single toolchain for install, scripts, tests, and static CDN deployment with `vercel.json` headers |

---

## Getting Started

### Prerequisites

- **Bun** ([Install Bun](https://bun.sh/docs/installation)) matching `engines.bun` in `package.json`. Node.js is not required.
- **Git**

### Setup & Local Development

```bash
git clone https://github.com/masomh-personal/hamadeh-dev.git
cd hamadeh-dev
bun install
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production Build & Preview

```bash
bun run build
bun run start
```

`bun run start` serves `dist/client/` via `scripts/serve-static.ts`, mirroring Vercel clean URLs, custom `404.html` responses, and `vercel.json` security headers.

---

## Scripts

| Script                                    | Description                                                                                                 |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `bun run dev`                             | Generate static assets and start the Vite dev server                                                        |
| `bun run build`                           | Generate static assets and prerender `dist/client/`                                                         |
| `bun run start`                           | Serve `dist/client/` locally via `scripts/serve-static.ts`                                                  |
| `bun run generate:assets`                 | Precompile Markdown/Shiki HTML, OG PNGs, RSS, sitemap, robots, and search indexes                           |
| `bun run healthcheck`                     | Run toolchain guard, `format:check`, `type-check`, `type-check:tests`, `check`, `content:check`, and `test` |
| `bun run check`                           | Run Oxlint with `--deny-warnings`                                                                           |
| `bun run check:fix`                       | Auto-fix lint issues and format with Oxfmt                                                                  |
| `bun run format` / `format:check`         | Format or verify formatting with Oxfmt                                                                      |
| `bun run type-check` / `type-check:tests` | Run strict TypeScript checks across app code and test suites                                                |
| `bun run content:check`                   | Validate frontmatter schemas, slugs, headings, code fences, and solution/post parity                        |
| `bun run test` / `test:coverage`          | Run `bun:test` unit, WCAG contrast, Markdown, and algorithm test suites                                     |
| `bun run test:e2e`                        | Run Playwright E2E suite across desktop (`1280x800`) and mobile (`390x844`)                                 |
| `bun run new:problem <url-or-slug>`       | Scaffold a new coding problem workspace in `solutions/<slug>/`                                              |
| `bun run publish:problem <slug>`          | Publish or refresh `content/problems/<slug>.md` from a tested solution                                      |
| `bun run clean`                           | Remove generated artifacts and rebuild cleanly                                                              |

---

## Project Structure

```text
hamadeh-dev/
├── src/
│   ├── routes/          # TanStack Router file-based routes (/, /blog, /practice, /about, /components, 404)
│   ├── data/            # Static loaders backed by build-time generated JSON
│   ├── server/          # Build-time unified + dual-theme Shiki Markdown compiler
│   ├── styles/          # Tailwind CSS v4 tokens, dual-theme surfaces, fonts
│   └── generated/       # Build-time compiled blog/problem JSON payloads (gitignored)
├── components/
│   ├── ui/              # Project-owned primitives (Button, ActionChip, Callout, Card, Badge, Tabs, SearchInput)
│   ├── layout/          # Header, ThemeToggle, Footer, PageContainer, BackButton, ReadingProgressBar
│   ├── markdown/        # RichMarkdownContent, TableOfContents (desktop rail + mobile details)
│   ├── blog/            # Blog cards, headers, dual-theme tag palette, WCAG contrast tests
│   ├── problems/        # Problem cards, listings, difficulty and topic tag palettes
│   └── showcase/        # Interactive /components lab tabs
├── content/
│   ├── blog/            # Published engineering articles (.md)
│   └── problems/        # Published coding practice write-ups (.md)
├── solutions/           # Tested TypeScript problem implementations (solution.ts, solution.test.ts, metadata.json)
├── e2e/                 # Playwright E2E specs (dark + light axe-core, mobile nav, search, reduced motion, SEO)
├── lib/                 # Pure domain logic, Valibot schemas, theme helpers, Satori OG renderer
├── scripts/             # Static asset generator, static server, content validator, problem scaffolding
├── docs/                # Architecture, styling, color system, TypeScript conventions, release guide
├── public/              # Static images, branding, and generated feeds/sitemaps/OG PNGs
├── vite.config.ts       # Vite 8 + TanStack Start + Tailwind 4 prerender config
└── vercel.json          # Vercel static output and security headers
```

---

## Content Workflows

### Coding Practice Problems

1. **Scaffold:** `bun run new:problem <leetcode-url-or-slug>` creates `solutions/<slug>/` with `solution.ts`, `solution.test.ts`, `metadata.json`, and an optional draft `problem.md`.
2. **Solve & test:** Implement the solution and run `bun test solutions/<slug>/solution.test.ts`.
3. **Update metadata:** Set `timeComplexity`, `spaceComplexity`, and `tags` in `solutions/<slug>/metadata.json`.
4. **Publish:** `bun run publish:problem <slug>` writes `content/problems/<slug>.md` using the tested code verbatim.
5. **Verify:** `bun run content:check` enforces that every published problem's code block matches `solutions/<slug>/solution.ts` exactly.

### Blog Posts

Add a Markdown file in `content/blog/<slug>.md` with validated frontmatter (`title`, `slug`, `excerpt`, `tags`, optional `series` / `seriesOrder`, and `datePublished`), then verify with `bun run content:check`.

---

## Quality Gates & CI

- **Pre-commit (Husky):** Runs the Bun toolchain guard and `tsc --noEmit`.
- **Pre-push (Husky):** Runs the full `bun run healthcheck` and production `bun run build`.
- **GitHub Actions (`.github/workflows/ci.yml`):** Runs on pinned `ubuntu-24.04` runners, verifying `healthcheck`, `bun audit`, `bun run build`, and Playwright E2E inside the official Playwright container (keeping the container tag pinned to `@playwright/test`).
- **Accessibility & Performance:** Automated `axe-core` WCAG 2.1 AA audits run across core routes and `/components` tabs in both dark and light modes, alongside `prefers-reduced-motion` checks, font-drift guards, and zero horizontal overflow assertions at `390x844`.

---

## Environment Variables

Copy `.env.local.example` to `.env.local` for local overrides, or configure in **Vercel -> Project Settings -> Environment Variables**:

| Variable            | Required | Purpose                                                 |
| ------------------- | -------- | ------------------------------------------------------- |
| `VITE_SITE_URL`     | Optional | Canonical site URL (defaults to `https://hamadeh.dev`)  |
| `VITE_SITE_NAME`    | Optional | Site/brand name (defaults to `hamadeh.dev`)             |
| `VITE_AUTHOR_NAME`  | Optional | Author name used in metadata and JSON-LD                |
| `VITE_AUTHOR_EMAIL` | Optional | Contact email used on `/about` and footer               |
| `VITE_GIT_BRANCH`   | Optional | Override branch displayed in the footer build badge     |
| `VITE_GIT_SHA`      | Optional | Override commit SHA displayed in the footer build badge |

---

## Documentation

- [`docs/architecture.md`](docs/architecture.md): Static prerendering, build-time content pipeline, and module boundaries
- [`docs/color-system.md`](docs/color-system.md): Dual-theme Soft Graphite + Clean Light tokens and 4-accent palette
- [`docs/styling.md`](docs/styling.md): Tailwind v4 architecture, typography, motion, and UI primitives
- [`docs/layout-system.md`](docs/layout-system.md): Page shells, spacing rhythm, and responsive grid patterns
- [`docs/typescript-conventions.md`](docs/typescript-conventions.md): Strict TypeScript and React conventions
- [`docs/release.md`](docs/release.md): SemVer policy, CI runner policy, and release checklist

---

## License

Private project.
