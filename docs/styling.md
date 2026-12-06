# hamadeh.dev - Styling Guide

## Official Design System & Implementation Reference

This document is the single source of truth for styling decisions in **hamadeh.dev** (dual-theme **Soft Graphite + Clean Light** on **Tailwind CSS v4** + **TanStack Start**).

---

## Design Philosophy

- **Solid elevated surfaces:** Opaque surfaces with crisp hairline borders and `1px` top specular rims (`0.06` dark / `0.7` light), zero `backdrop-filter` glassmorphism.
- **Architectural canvas texture:** Zero-JS `24px` dot-grid layered with a subtle 3-accent radial wash (`sky`, `emerald`, `violet`) tuned for both dark and light modes.
- **Dual-theme by default:** Dark default with zero-FOUC theme initialization (`lib/theme.ts` + `ThemeToggle.tsx` in the header) and full WCAG 2.1 AA contrast in both dark and light modes.
- **Zero-JS prose & GPU scroll polish:** Build-time dual-theme Shiki (`vitesse-dark` + `vitesse-light` via CSS variables) in `src/server/markdown.ts`, double-bezel code frames, rounded table frames, accent-tinted Markdown callouts, and a unified `1.5px` vertical TOC guide rail with a centered glowing active orb.

---

## Hybrid Tailwind v4 Architecture (`src/styles/globals.css`)

1. **`@theme`:** Design tokens exposed as Tailwind utilities (`--color-primary`, `--color-secondary`, `--color-violet`, `--color-tertiary`, `--color-surface`, `--color-surface-bar`, `--color-surface-elevated`, `--font-heading`, `--font-body`, `--font-baloo`, `--font-mono`).
2. **`@layer base`:** `:root` (dark default) and `:root[data-theme="light"]` semantic variables (`--background`, `--heading`, `--foreground`, `--muted-foreground`, `--border`, `--border-subtle`, `--border-strong`, `--specular-top`, `--surface-overlay`, `--shadow-card`, `--shadow-elevated`), architectural dot-grid + radial wash canvas, `::selection`, and heading/body font defaults.
3. **`@utility`:** Composable surface, divider, `3px` left accent bar (`.accent-bar-static`, `.accent-bar-hover`, `.accent-bar-hero`), and clickable `.card-hover` utilities.
4. **Component JSX:** Local layout, spacing, and composition via `cn()`.

### Semantic Utilities & Primitives

| Category   | Utility / Component  | Purpose                                                                                              |
| ---------- | -------------------- | ---------------------------------------------------------------------------------------------------- |
| Text       | `text-heading`       | High-contrast titles (`#f4f4f5` dark / `#14171f` light)                                              |
| Text       | `text-content`       | Primary readable body text (`#e4e4e7` dark / `#272c38` light)                                        |
| Text       | `text-content-muted` | Secondary supporting copy and metadata (`#a6a8b3` dark / `#525969` light)                            |
| Surface    | `surface-card`       | Solid opaque card shell with hairline border and top specular bevel                                  |
| Accent Bar | `accent-bar-static`  | Always-visible `3px` left accent bar for static informational cards (no hover lift)                  |
| Accent Bar | `accent-bar-hover`   | Hover-revealed `3px` left accent bar for clickable tiles (`PostCard`, nav tiles)                     |
| Action     | `ActionChip`         | Accent-tinted bold `Hasklig` mono chip with `2px` right-sliding arrow on hover                       |
| Aside      | `Callout`            | Solid accent-tinted callout (`10%` dark / `7%` light), `30%` border, `3px` bar, uppercase mono title |

---

## Typography System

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
- **Clickable-only lift:** Apply `-1px` hover lift (`hover:-translate-y-px`) strictly to clickable elements (`Button`, `ActionChip`, `PostCard`, clickable nav tiles)—never static informational cards.
- **Reduced motion:** All animations, spotlights, hover lifts, arrow slides, view transitions, and reading progress bars disable cleanly inside `@media (prefers-reduced-motion: reduce)` and `motion-reduce:*` utilities (verified by `e2e/reduced-motion.e2e.ts`).

---

## Verification Checklist

1. `env bun run healthcheck` — `oxfmt`, `tsc --noEmit` (app + tests), `oxlint --deny-warnings`, `content:check`, and `bun test` (including dual-theme WCAG contrast checks).
2. `env bun run build` — generates static assets + full TanStack Start prerender.
3. `env bun run test:e2e` — Playwright desktop & mobile (`390x844`) suites including `axe-core` WCAG 2.1 AA audits in **both dark and light modes**, typography/SEO guards, and `prefers-reduced-motion`.
