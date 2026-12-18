# hamadeh.dev - Styling Guide

## Official Design System & Implementation Reference

This document is the single source of truth for styling decisions in **hamadeh.dev** (dual-theme **Soft Graphite + Clean Light** on **Tailwind CSS v4** + **TanStack Start**).

---

## Visual Ideology & Design Philosophy

- **Solid elevated surfaces:** Opaque surfaces with crisp hairline borders and `1px` top specular rims (`0.06` dark / `0.7` light).
- **Luminous Studio hero:** `body:has(.hero-luminous-text)::before` masks a 22px dot grid and a single top-right Sky light. The layer scrolls away with the homepage hero. `.portrait-bezel` frames portraits in a 1px Sky-to-Violet gradient.
- **Dual-accent restraint & neutral tags:** Sky (`primary`) carries interactive focus (CTAs, links, active nav/filters, reading progress), Emerald (`secondary`) is reserved for live/current status and success feedback, and all topic tags render as unified neutral pills. Left-edge `3px` bars are reserved strictly for Markdown callouts (`.callout-surface`).
- **Dual-theme by default:** Dark default with zero-FOUC theme initialization (`lib/theme.ts` + `ThemeToggle.tsx` in the header) and full WCAG 2.1 AA contrast in both dark and light modes.
- **Zero-JS prose & smooth TOC navigation:** Build-time dual-theme Shiki (`vitesse-dark` + `vitesse-light` via CSS variables) in `src/server/markdown.ts`, double-bezel code frames, rounded table frames with docked legends, accent-tinted Markdown callouts, and a unified `1.5px` vertical TOC guide rail with eased `requestAnimationFrame` smooth scrolling.

---

## Hybrid Tailwind v4 Architecture (`src/styles/globals.css`)

1. **`@theme`:** Design tokens exposed as Tailwind utilities (`--color-primary`, `--color-secondary`, `--color-tertiary`, `--color-danger`, `--color-surface`, `--color-surface-bar`, `--color-surface-elevated`, `--font-heading`, `--font-body`, `--font-baloo`, `--font-mono`).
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
| Action   | `ActionChip`         | Primary or neutral `Hasklig` mono chip with `2px` right-sliding arrow on hover                       |
| Aside    | `Callout`            | Solid accent-tinted callout (`10%` dark / `7%` light), `30%` border, `3px` bar, uppercase mono title |

---

## Typography System

Page titles scale from 1.75rem to 2.125rem with `-0.025em` tracking. The homepage display scales from 2.125rem through 2.75rem to 3.125rem. `.hero-luminous-text` falls back to solid heading text. `.section-kicker` sets uppercase Sky monospace labels.

Loaded locally via `@fontsource` / `@fontsource-variable` and `src/styles/fonts/`:

| Role                       | Font                                 | Token                             |
| -------------------------- | ------------------------------------ | --------------------------------- |
| **Headings & Card Titles** | DM Sans Variable + Baloo 2 Digits    | `--font-heading` (`font-heading`) |
| **Body & Prose**           | Baloo 2 (`500`, `size-adjust: 105%`) | `--font-body` (`font-body`)       |
| **Brand Wordmark & CTAs**  | Baloo 2 (`600` uppercase buttons)    | `--font-baloo` (`font-baloo`)     |
| **Code, Eyebrows & Chips** | Hasklig                              | `--font-mono` (`font-mono`)       |

> **Guardrail:** `e2e/quality-guards.e2e.ts` enforces that `.prose.prose-content p` and `li` match `body` font-size (`0.9375rem`) and use `Baloo 2`, and that card excerpts (`a p.font-body`) render in `Baloo 2` rather than `DM Sans`.

---

## Motion & Micro-Interactions

- **Standard curve:** `--ease-out-expo: cubic-bezier(0.22, 1, 0.36, 1)` with `--duration-fast: 150ms` and `--duration-base: 220ms`.
- **Card spotlight:** Pair `card-hover` with `onPointerMove={handleCardSpotlightMove}` to position the radial highlight using `--spot-x` and `--spot-y` without React state. The handler ignores touch and reduced motion.
- **Editorial links:** `.editorial-row` reveals a 2px Sky marker on hover or keyboard focus only.
- **Reduced motion:** All animations, hover lifts, arrow slides, view transitions, and reading progress bars disable cleanly inside `@media (prefers-reduced-motion: reduce)` and `motion-reduce:*` utilities (verified by `e2e/reduced-motion.e2e.ts`).

---

## Verification Checklist

1. `env bun run healthcheck` — `oxfmt`, `tsc --noEmit` (app + tests), `oxlint --deny-warnings`, `content:check`, and `bun test` (including dual-theme WCAG contrast checks).
2. `env bun run build` — generates static assets + full TanStack Start prerender.
3. `env bun run test:e2e` — Playwright desktop & mobile (`390x844`) suites including `axe-core` WCAG 2.1 AA audits in **both dark and light modes**, command palette checks, typography/SEO guards, and `prefers-reduced-motion`.
