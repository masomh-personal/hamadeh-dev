# hamadeh.dev - Styling Guide

## Official Design System & Implementation Reference

This document is the single source of truth for styling decisions in **hamadeh.dev** (**Machined Soft Graphite** aesthetic on **Tailwind CSS v4** + **TanStack Start**).

---

## Design Philosophy

- **Linear-minimal engineering precision:** Crisp `1px` top specular rims, recessed preview stages, subtle hairline dividers, and restrained glow.
- **Dark-only Soft Graphite palette:** Comfortable `#1f2024` canvas with `#2a2b30` surfaces and muted pastel accents (`#8ecae6`, `#95d5b2`, `#f2c57c`, `#f29ca3`).
- **Accessibility first:** Strict WCAG 2.1 AA contrast (`>= 4.5:1`), visible `:focus-visible` rings, semantic landmarks, and full `prefers-reduced-motion: reduce` support.
- **Zero-JS prose & GPU scroll polish:** Shiki highlights code at build/prerender time (`src/server/markdown.ts`), and `ReadingProgressBar` (`components/layout/ReadingProgressBar.tsx`) updates `scaleX` via passive scroll listeners + `requestAnimationFrame`.

---

## Hybrid Tailwind v4 Architecture (`src/styles/globals.css`)

1. **`@theme`:** Design tokens exposed as Tailwind utilities (`--color-primary`, `--color-surface`, `--color-surface-bar`, `--color-surface-stage`, `--font-heading`, `--font-body`, `--font-baloo`, `--font-mono`).
2. **`@layer base`:** `:root` surface/motion CSS variables (`--divider`, `--specular-top`, `--ease-out-expo`, `--duration-fast`, `--duration-base`, `--duration-slow`), ambient radial body wash, `::selection`, and heading/body font defaults.
3. **`@layer utilities`:** Composable semantic surface & divider utilities.
4. **Component JSX:** Local layout, spacing, and composition via `cn()`.

### Semantic Utilities

| Category  | Utility               | Purpose                                                                                                                   |
| --------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Text      | `text-heading`        | High-contrast titles (`#f4f4f5`)                                                                                          |
| Text      | `text-content`        | Primary readable body text (`#e4e4e7`)                                                                                    |
| Text      | `text-content-muted`  | Secondary supporting copy (`#a6a8b3`)                                                                                     |
| Text      | `text-content-subtle` | Low-emphasis metadata (`#a6a8b3`)                                                                                         |
| Surface   | `surface-card`        | Card shell with border, `#2a2b30` fill, and `1px` top specular bevel                                                      |
| Surface   | `surface-stage`       | Recessed `#18191d` dot-grid preview stage for `/components`                                                               |
| Divider   | `hairline-divider`    | Subtle fading `1px` horizontal hairline (`rgba(255, 255, 255, 0.14)` → transparent)                                       |
| Shape     | `radius-card`         | Standard card corner radius (`0.75rem`)                                                                                   |
| Elevation | `shadow-elevated`     | Elevated shadow with top specular highlight                                                                               |
| Motion    | `card-hover`          | GPU lift, accent border/glow, and `@media (hover: hover)` radial spotlight (`data-accent="primary\|secondary\|tertiary"`) |

---

## Typography System

Loaded locally via `@fontsource` / `@fontsource-variable`:

| Role                   | Font               | Token                             |
| ---------------------- | ------------------ | --------------------------------- |
| **Headings & Buttons** | Quicksand Variable | `--font-heading` (`font-heading`) |
| **Body & Prose**       | Lexend Variable    | `--font-body` (`font-body`)       |
| **Brand & Tag Pills**  | Baloo 2            | `--font-baloo` (`font-baloo`)     |
| **Code & Telemetry**   | Fira Code Variable | `--font-mono` (`font-mono`)       |

> **Guardrail:** `e2e/quality-guards.e2e.ts` enforces that `.prose.prose-content p` and `li` match `body` font-size (`0.9375rem`) and use `Lexend`, and that card excerpts (`a p.font-body`) render in `Lexend`.

---

## Motion & Micro-Interactions

- **Standard curve:** `--ease-out-expo: cubic-bezier(0.22, 1, 0.36, 1)` with `--duration-fast: 150ms`, `--duration-base: 220ms`, `--duration-slow: 320ms`.
- **GPU-only:** Animate `transform` and `opacity` (never layout properties).
- **Links (`components/ui/Link.tsx`):** Animated underline (`decoration-transparent` → `decoration-current`) + directional icon glide (`FiArrowRight` / `HiExternalLink`) instead of text scaling.
- **Buttons (`components/ui/Button.tsx`):** `1px` top inner bevel, restrained resting shadow, hover glow bloom, and tactile `active:scale-[0.98]`.
- **Reading progress:** `ReadingProgressBar` (`components/layout/ReadingProgressBar.tsx`) updates `.reading-progress-bar` `transform: scaleX(...)` via passive scroll listeners and `requestAnimationFrame` on `/blog/$slug` and `/practice/$slug`.
- **Reduced motion:** All animations, spotlights, transforms, view transitions, and reading progress bars disable cleanly inside `@media (prefers-reduced-motion: reduce)` and `motion-reduce:*` utilities (verified by `e2e/reduced-motion.e2e.ts`).

---

## Component Showcase Lab (`/components`)

- Built with shared `ShowcaseHeader` and `ShowcaseStage` (`components/showcase/ShowcaseStage.tsx`).
- Includes interactive playgrounds for `Button` and `Badge`, a `Foundations` tab (clickable color swatches with WCAG badges, typography scale, accent hovers, and motion tokens), and an `Accessibility QA` tab documenting automated and manual guardrails.

---

## Verification Checklist

1. `bun run healthcheck` — `oxfmt`, `tsc --noEmit` (app + tests), `oxlint --deny-warnings`, `content:check`, and `bun test` (including WCAG contrast checks).
2. `bun run build` — generates static assets + full TanStack Start prerender.
3. `bun run test:e2e` — Playwright desktop & mobile suites including `axe-core` WCAG 2.1 AA audits across all routes and `/components` tabs, typography/SEO guards, and `prefers-reduced-motion`.
