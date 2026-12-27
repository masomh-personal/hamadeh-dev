# hamadeh.dev

The portfolio, engineering blog, and coding practice archive of Masom Hamadeh, live at **[hamadeh.dev](https://hamadeh.dev)**.

[![Live Site](https://img.shields.io/badge/live-hamadeh.dev-2e6a8e?style=flat-square)](https://hamadeh.dev)
[![Release](https://img.shields.io/github/v/release/masomh-personal/hamadeh-dev?style=flat-square&color=286e52)](https://github.com/masomh-personal/hamadeh-dev/releases/latest)
[![CI](https://img.shields.io/github/actions/workflow/status/masomh-personal/hamadeh-dev/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/masomh-personal/hamadeh-dev/actions/workflows/ci.yml)

The site is fully prerendered and needs no application server. Markdown is compiled and code is highlighted at build time, so neither a parser nor a highlighter reaches the browser. It is built to be fast, accessible, and easy to maintain.

## The Site

| Section                                      | What you will find                                                                               |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| [Projects](https://hamadeh.dev/projects)     | Open-source libraries (`stellar-ds`, `stellar-time`) and case studies, including this site's own |
| [Blog](https://hamadeh.dev/blog)             | Engineering articles and series, with search, topic filters, and an [RSS feed][rss]              |
| [Practice](https://hamadeh.dev/practice)     | Data structure and algorithm problems, each with tested TypeScript and complexity analysis       |
| [Components](https://hamadeh.dev/components) | A live showcase of the project's UI components, color tokens, typography, and motion             |
| [About](https://hamadeh.dev/about)           | Career timeline, education, strengths, and contact details                                       |

Site-wide search opens with <kbd>Cmd</kbd>/<kbd>Ctrl</kbd> + <kbd>K</kbd>, and every page supports dark and light themes.

[rss]: https://hamadeh.dev/blog/rss.xml

## Engineering Highlights

- **Published code is tested code.** A content check fails the build unless each practice write-up contains its `solution.ts` verbatim.
- **Accessibility is enforced.** Automated WCAG 2.1 AA audits run in both themes, and unit tests check color contrast.
- **Content fails loudly.** Frontmatter is validated by schema, so a bad post stops the build instead of shipping.
- **Gated releases.** The live domain moves to a new version only after verification, build, and end-to-end tests pass.

## Tech Stack

Exact versions live in [`package.json`](package.json) and `bun.lock`.

| Layer           | Technology                                               |
| --------------- | -------------------------------------------------------- |
| Framework       | TanStack Start (static prerendering) on Vite             |
| UI              | React, with project-owned components on Radix primitives |
| Language        | TypeScript (native compiler), strict mode                |
| Styling         | Tailwind CSS v4                                          |
| Content         | Markdown, `unified`, Shiki, Valibot                      |
| Social images   | Satori and resvg                                         |
| Quality         | Oxlint, Oxfmt, `bun:test`, Playwright, axe-core          |
| Toolchain, host | Bun and Vercel                                           |

## How It Works

```mermaid
flowchart LR
    content["content/*.md"] --> generate["generate-static-assets.ts"]
    generate --> data["src/generated/ (JSON)"]
    generate --> assets["public/ (RSS, sitemap, search indexes, OG images)"]
    data --> build["Vite + TanStack Start prerender"]
    assets --> build
    build --> output["dist/client/ (static)"]
```

See [Architecture](docs/architecture.md) for the decisions behind this.

## Getting Started

You need [Git](https://git-scm.com) and [Bun](https://bun.sh/docs/installation) in the range set by `engines.bun`.

```bash
git clone https://github.com/masomh-personal/hamadeh-dev.git
cd hamadeh-dev
bun install
bun run dev
```

The development server runs at [http://localhost:3000](http://localhost:3000).

To preview the production output:

```bash
bun run build
bun run start
```

`bun run start` serves `dist/client/` with the same clean URLs, custom 404, and security headers as production.

## Scripts

| Command                             | Purpose                                                                             |
| ----------------------------------- | ----------------------------------------------------------------------------------- |
| `bun run dev`                       | Generate static assets and start the development server                             |
| `bun run build`                     | Generate static assets and prerender to `dist/client/`                              |
| `bun run start`                     | Serve the built site locally                                                        |
| `bun run verify`                    | Full gate: toolchain, format, build, lint, types, content, and tests                |
| `bun run fix`                       | Fix lint issues and format                                                          |
| `bun run format` / `format:check`   | Write or check formatting                                                           |
| `bun run lint`                      | Lint with warnings treated as errors                                                |
| `bun run typecheck`                 | Type-check application and test code                                                |
| `bun run content:check`             | Validate frontmatter, slugs, headings, code fences, and solution parity             |
| `bun run test` / `test:coverage`    | Run unit, contrast, Markdown, and algorithm tests                                   |
| `bun run e2e:install`               | Download the Chromium build Playwright uses (once, before the first end-to-end run) |
| `bun run e2e`                       | Run end-to-end tests on desktop and mobile viewports (build first)                  |
| `bun run e2e:ui` / `e2e:headed`     | Run end-to-end tests interactively                                                  |
| `bun run generate:assets`           | Regenerate compiled content, feeds, indexes, and images                             |
| `bun run new:problem <url-or-slug>` | Scaffold a practice problem in `solutions/<slug>/`                                  |
| `bun run publish:problem <slug>`    | Publish or refresh a practice write-up                                              |
| `bun run clean`                     | Remove dependencies and build output, then reinstall                                |

## Project Structure

```text
hamadeh-dev/
├── content/             # Blog posts and practice write-ups (Markdown)
├── solutions/           # Tested problem implementations
├── src/
│   ├── routes/          # File-based routes
│   ├── data/            # Loaders for the generated JSON
│   ├── server/          # Build-time Markdown compiler
│   └── styles/          # Design tokens, themes, and fonts
├── components/          # UI, layout, Markdown, and feature components
├── lib/                 # Domain logic, schemas, and helpers
├── scripts/             # Asset generation, content checks, and problem tooling
├── e2e/                 # Playwright tests
├── public/              # Static images and generated feeds
└── docs/                # Project documentation
```

## Configuration

Every variable is optional. Copy `.env.local.example` to `.env.local` to override a default, or set it in the Vercel project settings.

| Variable            | Purpose                                             |
| ------------------- | --------------------------------------------------- |
| `VITE_SITE_URL`     | Canonical site URL (default `https://hamadeh.dev`)  |
| `VITE_SITE_NAME`    | Site name (default `hamadeh.dev`)                   |
| `VITE_AUTHOR_NAME`  | Author name used in metadata                        |
| `VITE_AUTHOR_EMAIL` | Contact email shown on the site                     |
| `VITE_GIT_BRANCH`   | Branch shown in the footer (detected automatically) |
| `VITE_GIT_SHA`      | Commit shown in the footer (detected automatically) |

## Documentation

| Document                                                 | Covers                                                  |
| -------------------------------------------------------- | ------------------------------------------------------- |
| [Architecture](docs/architecture.md)                     | Stack choices, build pipeline, boundaries, and security |
| [Content pipeline](docs/content-pipeline.md)             | Writing posts and problems, and how they are compiled   |
| [Styling](docs/styling.md)                               | Tailwind architecture, typography, and motion           |
| [Color system](docs/color-system.md)                     | Theme tokens, accents, and contrast rules               |
| [Layout system](docs/layout-system.md)                   | Page shell, spacing, and responsive behavior            |
| [TypeScript conventions](docs/typescript-conventions.md) | Typing rules used across the codebase                   |
| [Releases](docs/release.md)                              | Versioning, deployment, and CI policy                   |
| [Changelog](CHANGELOG.md)                                | What changed in each release                            |

## Contact

[hamadeh.dev/about](https://hamadeh.dev/about) · [LinkedIn](https://www.linkedin.com/in/masomh/) · [GitHub](https://github.com/masomh-personal)

## License

The code is released under the [MIT License](LICENSE). Articles, write-ups, photos, and branding are [not covered](content/LICENSE.md) and remain all rights reserved. Bundled fonts keep their own licenses; Hasklig is under the [SIL Open Font License](src/styles/fonts/Hasklig-OFL.txt).
