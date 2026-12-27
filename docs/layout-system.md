# Layout System

## Overview

hamadeh.dev uses a consistent layout system with a fixed max-width content container, portfolio-first navigation shell, and edge-to-edge header/footer chrome.

## Layout Structure

```
┌─────────────────────────────────────────┐
│ Header (full-width background)          │
│  ┌─────────────────────────────────┐   │
│  │ Logo | 5 Links | Search ⌘K | UI │   │
│  └─────────────────────────────────┘   │
├─────────────────────────────────────────┤
│ Main (full-width background)            │
│  ┌─────────────────────────────────┐   │
│  │ Content (max-w-6xl, centered)   │   │
│  └─────────────────────────────────┘   │
├─────────────────────────────────────────┤
│ Footer (full-width background)          │
│  ┌─────────────────────────────────┐   │
│  │ Content (max-w-6xl, centered)   │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

## Content Container

### Standard Max Width

- **Desktop**: `max-w-6xl` (1152px) on every page, matching the header and footer. Do not override the width per page; long-form text stays readable by sharing the row with a sidebar
- **Padding**: `px-6` (24px horizontal padding)
- **Centering**: `mx-auto` (auto horizontal margins)

## Layout Components

### Header (`components/layout/Header.tsx`)

- **Layout**: Sticky, full-width, with theme border and background
- **Classes**: `sticky top-0 z-50 w-full border-b border-(--border) bg-surface-bar shadow-(--shadow-chrome)`
- **Content**: Constrained to `max-w-6xl px-6`, fixed height `h-16` (64px)
- **Primary links**: **Projects**, **Components**, **Blog**, **Practice**, **About**. Below 56rem the same five links move into the mobile menu.
- **Utility cluster**: `Search ⌘K` command palette trigger, GitHub + LinkedIn icons, and `ThemeToggle`

### Command Palette (`components/layout/CommandPalette.tsx`)

- Mounted at the root level in `src/routes/__root.tsx` so modal stacking sits cleanly above the sticky header
- Triggered globally via `Cmd/Ctrl+K` or the Header search button
- Lazy-fetches `/command-index.json` once on hover/focus/open and indexes via `stellar-ds/radix-tree` (`lib/command-palette.ts`)

### Footer (`components/layout/Footer.tsx`)

- **Layout**: Full-width monochrome 3-column directory (**Explore**, **Notebook**, **Connect**) plus a quiet single-tone repository/build link
- **Classes**: `w-full border-t border-(--border) bg-surface-bar`
- **Content**: Constrained to `max-w-6xl px-6 py-8`

### Main Content

- **Container**: Applied at page level via `PageContainer` and `PageSection`
- **Section spacing**: `PageSection` uses `mb-10 md:mb-14`
- **Listing pages**: Full-width search above the topic sidebar and result grid; topics with one post fold behind "More topics" when there are three or more
- **Editorial rhythm**: Prefer hairline-separated typographic sections and row lists over nested bordered cards

## Responsive Behavior

- **Header below `56rem`:** Compact search icon button, `ThemeToggle`, and `MobileMenu` replace the inline links
- **Small (`< 640px`):** Single-column layout
- **Medium (`640px – 1024px`):** 2-column grids where appropriate
- **Large (`≥ 1024px`):** Full `max-w-6xl` layout with sticky sidebar rails on listing and detail routes

## Related Files

- `src/routes/__root.tsx` - Root document shell with Header, Footer, CommandPalette, and zero-FOUC theme script
- `components/layout/Header.tsx` - Streamlined navigation shell
- `components/layout/CommandPalette.tsx` - Accessible `Cmd/Ctrl+K` command palette modal
- `components/layout/Footer.tsx` - Monochrome directory footer
