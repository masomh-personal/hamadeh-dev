# Color System - Machined Soft Graphite

This document explains hamadeh.dev's **Soft Graphite + Muted Pastel** color system and how to keep contrast, elevation, and semantic tokens consistent across all components.

## Philosophy: Semantic Tokens + WCAG AA+ Verification

- **Single source of truth:** Define color and surface tokens in `src/styles/globals.css` (`@theme` and `:root`).
- **Automated contrast gate:** `components/blog/theme-contrast.test.ts` enforces WCAG AA (`>= 4.5:1`) for all accents, solid CTAs, tag pills, and muted metadata, plus `>= 7.0:1` (AAA) for core heading and body copy.
- **Dark-only theme:** Soft Graphite dark surfaces reduce glare and keep long-form prose and Shiki code blocks comfortable to read.

---

## Soft Graphite Palette

### Surface Elevation Ladder

| Token               | Hex       | Utility / CSS Var                     | Usage                                                  |
| ------------------- | --------- | ------------------------------------- | ------------------------------------------------------ |
| **Canvas**          | `#1f2024` | `--background`                        | Page canvas with subtle top radial wash                |
| **Bar**             | `#24252a` | `bg-surface-bar`                      | Sticky header, footer, inputs, tab lists               |
| **Surface**         | `#2a2b30` | `bg-surface` / `.surface-card`        | Cards and elevated containers (`1px` top specular rim) |
| **Elevated**        | `#303238` | `bg-surface-elevated`                 | Interactive `.card-hover` resting-to-hover lift        |
| **Stage**           | `#18191d` | `bg-surface-stage` / `.surface-stage` | Recessed dot-grid preview stage in `/components`       |
| **Code Header**     | `#1c1d22` | `bg-code-header`                      | Code block chrome header                               |
| **Code Background** | `#15161a` | `bg-code-bg`                          | Shiki code blocks and complexity stat tiles            |

### Text Hierarchy

| Token              | Hex       | Utility                                                     | Usage                                        |
| ------------------ | --------- | ----------------------------------------------------------- | -------------------------------------------- |
| **Heading**        | `#f4f4f5` | `text-heading`                                              | `h1`–`h6`, card titles, high-emphasis values |
| **Content**        | `#e4e4e7` | `text-content`                                              | Primary body copy and prose                  |
| **Muted / Subtle** | `#a6a8b3` | `text-content-muted` / `text-content-subtle` / `text-muted` | Metadata, timestamps, secondary descriptions |

### Semantic Accents & Solid CTA Fills

| Role                 | Pastel Accent                | Solid CTA Fill (White Text)                | Usage                                          |
| -------------------- | ---------------------------- | ------------------------------------------ | ---------------------------------------------- |
| **Primary (Sky)**    | `#8ecae6` (`text-primary`)   | `#2e6a8e` (`bg-primary-solid`, `5.89:1`)   | Primary CTAs, links, active nav, blog accents  |
| **Secondary (Mint)** | `#95d5b2` (`text-secondary`) | `#286e52` (`bg-secondary-solid`, `6.10:1`) | Coding practice accents, success/copied states |
| **Tertiary (Amber)** | `#f2c57c` (`text-tertiary`)  | `#9a5b13` (`bg-tertiary-solid`, `5.41:1`)  | Inline code, showcase highlights, warm accents |
| **Danger (Coral)**   | `#f29ca3` (`text-danger`)    | `#9e3540` (`bg-danger-solid`, `6.91:1`)    | Destructive actions, errors, `hard` badges     |

---

## Card Accent Hovers

`.card-hover` reads `--card-accent-rgb` (default `142, 202, 230` for `primary`) and supports semantic `data-accent` values:

- `data-accent="primary"` — Sky (`#8ecae6`) for blog cards & primary UI
- `data-accent="secondary"` — Mint (`#95d5b2`) for coding practice cards
- `data-accent="tertiary"` — Amber (`#f2c57c`) for showcase & highlight cards

On pointer hover devices (`@media (hover: hover) and (pointer: fine)`), `handleCardSpotlightMove` updates `--spot-x` / `--spot-y` on the card element with zero React re-renders.

---

## Implementation Rules

- Prefer semantic `@theme` tokens (`bg-surface`, `bg-surface-bar`, `text-primary`, `border-primary/45`) over raw hex classes in JSX.
- Always run `bun test` (`theme-contrast.test.ts`) and `bun run test:e2e` (`axe-core` WCAG 2.1 AA) after adjusting any color or surface token.
