# Color System - Dual-Theme Soft Graphite & Clean Light

This document explains hamadeh.dev's **Soft Graphite (Dark Default) + Clean Light** dual-theme color system, its **five section accents**, and how contrast, solid elevation, and neutral tags stay consistent across all components.

## Philosophy: Calm Canvas, Solid Elevated Surfaces & Dual-Theme WCAG AA+

- **Single source of truth:** Define color and surface tokens in `src/styles/globals.css` (`@theme`, `:root` for dark default, and `:root[data-theme="light"]` for light mode).
- **Solid opaque surfaces:** Use solid elevated surfaces with crisp hairline borders and subtle top specular highlights (`inset 0 1px 0 rgba(255, 255, 255, 0.06)` in dark mode / `0.7` in light mode).
- **Site background:** A fixed layer on every page holds Sky, Violet and Emerald washes (14%, 14%, 10% dark / 11%, 11%, 8% light) and a 5% grain. It is hidden in print and forced colors.
- **Homepage atmosphere (`body::before`):** A masked 22px dot grid and one upper-right Sky light (14% dark / 9% light) fade out below the hero.
- **Section glow:** Pages with a section header get one top light in the section color (`--glow-strength`: 8% dark / 5% light). `theme-contrast.test.ts` checks muted text over it.
- **Unified neutral tags:** All blog and coding practice topic tags render as calm neutral pills (`border-(--border)`, `bg-(--surface-overlay)`, `text-content-muted`) and highlight with the section accent when active in `FilterList`.
- **Automated contrast gate:** `components/blog/theme-contrast.test.ts` enforces WCAG AA (`>= 4.5:1`) in **both dark and light modes** for neutral tag pills, active filter pills, difficulty levels, section colors, solid CTAs, and muted metadata, plus `>= 7.0:1` (AAA) for core heading and body copy.

---

## Surface Elevation Ladder

| Token               | Dark Hex  | Light Hex | Utility / CSS Var                     | Usage                                                  |
| ------------------- | --------- | --------- | ------------------------------------- | ------------------------------------------------------ |
| **Canvas**          | `#1f2024` | `#ffffff` | `--background`                        | Page canvas behind the site washes and grain           |
| **Bar**             | `#24252a` | `#f7f8fb` | `bg-surface-bar`                      | Sticky header, footer, inputs, tab lists               |
| **Surface**         | `#282a30` | `#f7f8fb` | `bg-surface` / `.surface-card`        | Cards and elevated containers (`1px` top specular rim) |
| **Elevated**        | `#30323a` | `#eef1f6` | `bg-surface-elevated`                 | Elevated controls and stat tiles                       |
| **Stage**           | `#18191d` | `#eef1f6` | `bg-surface-stage` / `.surface-stage` | Recessed dot-grid preview stage in `/components`       |
| **Code Header**     | `#1c1d22` | `#e9edf4` | `bg-code-header`                      | Code block header chrome                               |
| **Code Background** | `#15161a` | `#f4f6fa` | `bg-code-bg`                          | Dual-theme Shiki (`vitesse-dark` / `vitesse-light`)    |

## Text Hierarchy

| Token       | Dark Hex  | Light Hex | Utility              | Usage                                        |
| ----------- | --------- | --------- | -------------------- | -------------------------------------------- |
| **Heading** | `#f4f4f5` | `#14171f` | `text-heading`       | `h1`–`h6`, card titles, high-emphasis values |
| **Content** | `#e4e4e7` | `#272c38` | `text-content`       | Primary body copy and prose                  |
| **Muted**   | `#a6a8b3` | `#525969` | `text-content-muted` | Metadata, timestamps, neutral tag pills      |

## Section & Semantic Palette

Section icons, navigation, listing spotlights, active topic filters, the current pagination page, command palette page icons, and the table of contents, heading spotlight and reading progress bar on articles follow their section. Previous and Next stay neutral outline buttons. Case study links use their library's accent. Global actions stay Sky and difficulty badges keep their semantic colors.

| Role                    | Dark Accent                  | Light Accent                 | Solid CTA Fill (White Text)                | Usage                                                     |
| ----------------------- | ---------------------------- | ---------------------------- | ------------------------------------------ | --------------------------------------------------------- |
| **Primary (Sky)**       | `#8ecae6` (`text-primary`)   | `#2e6a8e` (`text-primary`)   | `#2e6a8e` (`bg-primary-solid`, `5.89:1`)   | Projects, primary CTAs, links                             |
| **Secondary (Emerald)** | `#95d5b2` (`text-secondary`) | `#286e52` (`text-secondary`) | `#286e52` (`bg-secondary-solid`, `6.10:1`) | Practice, live status, copy confirmation, `easy`          |
| **Rose**                | `#f5aecb` (`text-rose`)      | `#98365f` (`text-rose`)      | —                                          | Components showcase                                       |
| **Violet**              | `#c4b5fd` (`text-violet`)    | `#6d48b6` (`text-violet`)    | `#6d48b6` (`bg-violet-solid`)              | Blog, stellar-time                                        |
| **Tertiary (Amber)**    | `#ecc98e` (`text-tertiary`)  | `#824c0f` (`text-tertiary`)  | `#9a5b13` (`bg-tertiary-solid`, `5.41:1`)  | About, inline code, warning callouts, `medium` difficulty |
| **Danger (Coral)**      | `#f29ca3` (`text-danger`)    | `#9e3540` (`text-danger`)    | `#9e3540` (`bg-danger-solid`, `6.91:1`)    | Destructive actions, errors, `hard` difficulty            |

---

## Card Interaction & Callout Accents

- **Project signatures:** Sky identifies stellar-ds; Violet (`#c4b5fd` dark / `#6d48b6` light) identifies stellar-time. `.card-top-rim` draws a 1px accent highlight inset 16px from either side. Topic tags stay neutral.
- **Interactive cards (`.card-hover`):** A 44% accent border and elevated shadow frame a 2px lift. Fine pointers add a radial spotlight (7% dark / 5.5% light). Reduced motion disables both lift and spotlight.
- **Markdown callouts (`.callout-surface`):** Retain the crisp `3px` left-edge semantic bar strictly for prose callouts and asides.

---

## Implementation Rules

- Prefer semantic `@theme` and `:root` tokens (`bg-surface`, `border-(--border)`, `bg-(--surface-overlay)`, `text-primary`) over raw hexes or `border-white/*` so light mode always stays crisp.
- Run `bun test` (`theme-contrast.test.ts`) and `bun run e2e` (dark + light `axe-core` WCAG 2.1 AA) after adjusting any color or surface token.
