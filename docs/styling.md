# hamadeh.dev - Styling Guide

## Official Design System & Implementation Reference

This document is the single source of truth for styling decisions in **hamadeh.dev** (dual-theme **Soft Graphite + Clean Light** on **Tailwind CSS v4** + **TanStack Start**).

---

## Visual Ideology & Design Philosophy

- **Solid elevated surfaces:** Opaque surfaces with crisp hairline borders and `1px` top specular rims (`0.06` dark / `0.7` light).
- **Site background:** `body::after` paints three fixed colour washes on every page, and `html::after` adds a faint grain. No animation or blur; hidden in print and forced colors.
- **Section glow:** `PageHeader` sets `data-page-accent`, and `body:has(...)::before` paints one faint top light in that color (8% dark / 5% light, 22rem, no dot grid). Blog posts and practice write-ups get no section glow.
- **Luminous Studio hero:** `body:has(.hero-luminous-text)::before` masks a 22px dot grid and a single top-right Sky light over the site background. The layer scrolls away with the homepage hero. `.portrait-bezel` frames portraits in a 1px Sky-to-Violet gradient.
- **Section colors:** `components/layout/sections.ts` pairs Projects with Sky, Components with Rose, Blog with Violet, Practice with Emerald and About with Amber. Use `.section-tone` and `data-accent` to color icons, active navigation and row markers. Sky remains the global primary action color. Topic pills stay neutral.
- **Dual-theme by default:** Dark default with zero-FOUC theme initialization (`lib/theme.ts` + `ThemeToggle.tsx` in the header) and full WCAG 2.1 AA contrast in both dark and light modes.
- **Zero-JS prose & smooth TOC navigation:** Build-time dual-theme Shiki (`vitesse-dark` + `vitesse-light` via CSS variables) in `src/server/markdown.ts`, double-bezel code frames, rounded table frames with docked legends, accent-tinted Markdown callouts, and a unified `1.5px` vertical TOC guide rail with eased `requestAnimationFrame` smooth scrolling. The current section has a section-color bar on the rail over a soft tint (`--active-strength`: 12% dark / 8% light).

---

## Hybrid Tailwind v4 Architecture (`src/styles/globals.css`)

1. **`@theme`:** Design tokens exposed as Tailwind utilities (`--color-primary`, `--color-secondary`, `--color-tertiary`, `--color-violet`, `--color-rose`, `--color-danger`, `--color-surface`, `--color-surface-bar`, `--color-surface-elevated`, `--font-heading`, `--font-body`, `--font-baloo`, `--font-mono`).
2. **`@layer base`:** `:root` (dark default) and `:root[data-theme="light"]` semantic variables (`--background`, `--heading`, `--foreground`, `--muted-foreground`, `--border`, `--border-subtle`, `--border-strong`, `--specular-top`, `--surface-overlay`, `--shadow-card`, `--shadow-elevated`), subtle ambient canvas, `::selection`, and heading/body font defaults.
3. **`@utility`:** Composable surface (`surface-card`, `surface-stage`), `hairline-divider`, and quiet clickable `.card-hover` utilities.
4. **Component JSX:** Local layout, spacing, and composition via `cn()`.

### Semantic Utilities & Primitives

| Category | Utility / Component  | Purpose                                                                                              |
| -------- | -------------------- | ---------------------------------------------------------------------------------------------------- |
| Text     | `text-heading`       | High-contrast titles (`#f4f4f5` dark / `#14171f` light)                                              |
| Text     | `text-content`       | Primary readable body text (`#e4e4e7` dark / `#272c38` light)                                        |
| Text     | `text-content-muted` | Secondary supporting copy, neutral tags, and metadata (`#a6a8b3` dark / `#525969` light)             |
| Surface  | `surface-card`       | Solid opaque card shell with hairline border and top specular bevel                                  |
| Surface  | `card-top-rim`       | 1px accent gradient for project, contact, and About cards                                            |
| Hover    | `card-hover`         | Accent border, 2px lift, elevated shadow and fine-pointer spotlight                                  |
| Action   | `ActionChip`         | Baloo 2 semibold (`14px`, `0.015em` tracking) with a `2px` right-sliding arrow on hover              |
| Aside    | `Callout`            | Solid accent-tinted callout (`10%` dark / `7%` light), `30%` border, `3px` bar, uppercase mono title |

---

## Typography System

Nunito uses 900 for the homepage display, 800 for main page and section headings, and 700 for card titles. Page titles scale from 1.75rem to 2.125rem and section headings from 1.1875rem to 1.5rem. The homepage display scales from 2.125rem through 2.75rem to 3.125rem. `.section-kicker` uses the section accent.

Loaded locally via `@fontsource` / `@fontsource-variable` and `src/styles/fonts/`:

| Role                              | Font                                               | Token                             |
| --------------------------------- | -------------------------------------------------- | --------------------------------- |
| **Headings & Card Titles**        | Nunito Variable                                    | `--font-heading` (`font-heading`) |
| **Body & Prose**                  | Baloo 2 (`500`, `size-adjust: 105%`)               | `--font-body` (`font-body`)       |
| **Buttons**                       | Baloo 2 (`700`, uppercase, labels offset 1px down) | `--font-baloo` (`font-baloo`)     |
| **Brand wordmark & action chips** | Baloo 2 (`600`)                                    | `--font-baloo` (`font-baloo`)     |
| **Code, Eyebrows & Tags**         | Hasklig                                            | `--font-mono` (`font-mono`)       |

`Baloo 2 Fallback` is Arial scaled to Baloo 2's average width and line metrics, so text does not reflow when the web font swaps in. Recalculate its overrides if the body font or its `size-adjust` changes. Baloo 2 is not preloaded: on a slow connection the preload delayed FCP and LCP by about 100ms with no useful layout shift gain.

The Hasklig files are subsets (about 35 KB each, down from 80 KB) covering Latin-1, Greek, arrows, math operators, box drawing, and the symbols the site uses. Other characters fall back to the system monospace font. To add a range, restore the full files with `git show v4.13.2:src/styles/fonts/Hasklig-<weight>.woff2 > <in>` and rerun this for all four weights:

```bash
uvx --from "fonttools[woff]" pyftsubset <in> \
  --unicodes="U+0020-007E,U+00A0-00FF,U+0370-03FF,U+2010-2027,U+2030-203A,U+20AC,U+2190-2193,U+21B5,U+2200-22FF,U+2318,U+2500-257F,U+25A0-25FF,U+2713,U+2717,U+2764" \
  --layout-features='*' --flavor=woff2 --output-file=<out>
```

### Article Reading

Article prose (blog posts, practice write-ups and case studies) is `1.0625rem` (17px). Paragraphs, lists and blockquotes stop at `44rem`, left aligned, while code blocks, tables and callouts keep the full column. `h2` opens a section with `2.75rem` of space, and the first block of an article has no top margin.

> **Guardrail:** `e2e/quality-guards.e2e.ts` checks Nunito page titles, Baloo 2 card excerpts and 17px prose.

---

## Motion & Micro-Interactions

- **Standard curve:** `--ease-out-expo: cubic-bezier(0.22, 1, 0.36, 1)` with `--duration-fast: 150ms` and `--duration-base: 220ms`.
- **Card spotlight:** Pair `card-hover` with `onPointerMove={handleCardSpotlightMove}` to position the radial highlight using `--spot-x` and `--spot-y` without React state. The handler ignores touch and reduced motion.
- **Project cards:** The name link stretches over the whole card; only real controls sit above it. On `/projects`, the code sample wraps long lines instead of scrolling sideways. Library pages and articles still scroll.
- **Focus rings:** Rings that use the section color stay opaque, so they hold 3:1 in light mode.
- **Search:** Typing updates the suggestion combobox only; Enter or a chosen row changes the results. The searching status is revealed after 150ms, so fast loads never flash.
- **Listing cards:** Titles wrap to two lines and cards show no dates. On `/blog` without a query or topic, each page's first post spans both columns.
- **Scroll reveals:** `.scroll-reveal` moves a section up 16px with `animation-timeline: view()`, never changing opacity.
- **Editorial links:** `.editorial-row` reveals a 2px section-colored marker on hover or keyboard focus only.
- **Page transitions:** `src/router.tsx` crossfades path changes and morphs a clicked listing title (`vt-post-title`) into the article heading. Browsers without transition types get none, and an abort caused by navigating mid-transition is ignored (`e2e/transitions.e2e.ts`).
- **Reduced motion:** All animations, hover lifts, arrow slides, view transitions, and reading progress bars disable cleanly inside `@media (prefers-reduced-motion: reduce)` and `motion-reduce:*` utilities (verified by `e2e/reduced-motion.e2e.ts`).

---

## Verification Checklist

1. `bun run verify` — format check, production build, lint, type check, content check, and `bun test` (including dual-theme WCAG contrast checks).
2. `bun run e2e` — Playwright desktop & mobile (`390x844`) suites including `axe-core` WCAG 2.1 AA audits in **both dark and light modes**, command palette checks, typography/SEO guards, and `prefers-reduced-motion`.
