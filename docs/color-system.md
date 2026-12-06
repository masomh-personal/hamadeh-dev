# Color System - Dual-Theme Soft Graphite & Clean Light

This document explains hamadeh.dev's **Soft Graphite (Dark Default) + Clean Light** dual-theme color system, its **4-accent semantic palette**, and how contrast, solid elevation, and semantic tokens stay consistent across all components.

## Philosophy: Solid Elevated Surfaces, Atmospheric Canvas & Dual-Theme WCAG AA+

- **Single source of truth:** Define color and surface tokens in `src/styles/globals.css` (`@theme`, `:root` for dark default, and `:root[data-theme="light"]` for light mode).
- **Solid opaque surfaces (no frosted glass):** Avoid `backdrop-filter: blur(...)` or translucent cards floating over the background. Use solid elevated surfaces with crisp hairline borders and subtle top specular highlights (`inset 0 1px 0 rgba(255, 255, 255, 0.06)` in dark mode / `0.7` in light mode).
- **Calibrated atmospheric canvas (`body::before`):** A fixed viewport layer combines a 4-accent radial wash (`sky`, `violet`, `emerald`, `amber`) with a `24px` architectural dot-grid and subtle Sky/Emerald intersection nodes. Dark mode uses quiet washes (`7%–16%`) and `1.25px` (`0.13`) dots; light mode uses luminous pastel washes (`18%–34%`) and `1.5px` (`0.22`) dots so the texture stays crisp against `#ffffff`.
- **Automated contrast gate:** `components/blog/theme-contrast.test.ts` enforces WCAG AA (`>= 4.5:1`) in **both dark and light modes** for all 4 semantic accents, solid CTAs, all 23 blog tags, all 17 problem tags, 3 difficulty levels, and muted metadata, plus `>= 7.0:1` (AAA) for core heading and body copy.

---

## Surface Elevation Ladder

| Token               | Dark Hex  | Light Hex | Utility / CSS Var                     | Usage                                                  |
| ------------------- | --------- | --------- | ------------------------------------- | ------------------------------------------------------ |
| **Canvas**          | `#1f2024` | `#ffffff` | `--background`                        | Page canvas with architectural dot-grid + radial wash  |
| **Bar**             | `#24252a` | `#f7f8fb` | `bg-surface-bar`                      | Sticky header, footer, inputs, tab lists               |
| **Surface**         | `#282a30` | `#f7f8fb` | `bg-surface` / `.surface-card`        | Cards and elevated containers (`1px` top specular rim) |
| **Elevated**        | `#30323a` | `#eef1f6` | `bg-surface-elevated`                 | Interactive `.card-hover` hover surface & stat tiles   |
| **Stage**           | `#18191d` | `#eef1f6` | `bg-surface-stage` / `.surface-stage` | Recessed dot-grid preview stage in `/components`       |
| **Code Header**     | `#1c1d22` | `#e9edf4` | `bg-code-header`                      | Code block header chrome                               |
| **Code Background** | `#15161a` | `#f4f6fa` | `bg-code-bg`                          | Dual-theme Shiki (`vitesse-dark` / `vitesse-light`)    |

## Text Hierarchy

| Token       | Dark Hex  | Light Hex | Utility              | Usage                                        |
| ----------- | --------- | --------- | -------------------- | -------------------------------------------- |
| **Heading** | `#f4f4f5` | `#14171f` | `text-heading`       | `h1`–`h6`, card titles, high-emphasis values |
| **Content** | `#e4e4e7` | `#272c38` | `text-content`       | Primary body copy and prose                  |
| **Muted**   | `#a6a8b3` | `#525969` | `text-content-muted` | Metadata, timestamps, secondary descriptions |

## 4-Accent Semantic Palette

Never repeat blue across 4-item groups; assign each group a distinct semantic role:

| Role                    | Dark Accent                  | Light Accent                 | Solid CTA Fill (White Text)                | Usage                                           |
| ----------------------- | ---------------------------- | ---------------------------- | ------------------------------------------ | ----------------------------------------------- |
| **Primary (Sky)**       | `#8ecae6` (`text-primary`)   | `#2e6a8e` (`text-primary`)   | `#2e6a8e` (`bg-primary-solid`, `5.89:1`)   | Primary CTAs, links, active nav, blog accents   |
| **Secondary (Emerald)** | `#95d5b2` (`text-secondary`) | `#286e52` (`text-secondary`) | `#286e52` (`bg-secondary-solid`, `6.10:1`) | Coding practice, live status, project resources |
| **Violet**              | `#c4b5fd` (`text-violet`)    | `#6d48b6` (`text-violet`)    | `#6d48b6` (`bg-violet-solid`, `6.32:1`)    | Architecture, systems depth, About/Connect      |
| **Tertiary (Amber)**    | `#ecc98e` (`text-tertiary`)  | `#824c0f` (`text-tertiary`)  | `#9a5b13` (`bg-tertiary-solid`, `5.41:1`)  | Inline code, highlights, callouts, date/version |
| **Danger (Coral)**      | `#f29ca3` (`text-danger`)    | `#9e3540` (`text-danger`)    | `#9e3540` (`bg-danger-solid`, `6.91:1`)    | Destructive actions, errors, `hard` badges      |

---

## 3px Left Accent Bars & Card Interaction

- **Static cards (`.accent-bar-static`):** Always-visible crisp `3px` left-edge bar; **no hover lift**.
- **Clickable tiles (`.accent-bar-hover` + `.card-hover`):** Hover-revealed `3px` left-edge bar with `-1px` GPU lift and radial pointer spotlight (`data-accent="primary|secondary|violet|tertiary"`).
- **Hero / pitch cards (`.accent-bar-hero`):** Subtle resting bar intensified on hover.

---

## Implementation Rules

- Prefer semantic `@theme` and `:root` tokens (`bg-surface`, `border-(--border)`, `bg-(--surface-overlay)`, `text-primary`) over raw hexes or `border-white/*` so light mode always stays crisp.
- Run `env bun test` (`theme-contrast.test.ts`) and `env bun run test:e2e` (dark + light `axe-core` WCAG 2.1 AA) after adjusting any color or surface token.
