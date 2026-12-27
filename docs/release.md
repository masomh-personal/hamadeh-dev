# Release Workflow

`main` is live: every push to it deploys on Vercel.

## Branch Flow

- **Small change:** bump the version, commit, and push to `main`.
- **Big or risky change:** push a feature branch, check it locally (`bun run build`, then `bun run start`), then merge into `main` and push. No pull request needed. Vercel builds no branch previews: the project's Ignored Build Step skips everything except production.

Each push to `main` bumps `version` in `package.json` and adds a `CHANGELOG.md` entry. CI creates the
`vX.Y.Z` tag and GitHub release once checks, build, and E2E pass; never create them by hand.
Review the local git-cliff draft under `## [X.Y.Z] - YYYY-MM-DD` and keep the comparison link.
CI publishes that section verbatim and stops if the entry is missing or has no bullets.

Vercel Deployment Checks keep the live domain on the old version until the `Check`, `Build`, and `E2E`
jobs pass (renaming a job means updating the check in Vercel). **Force Promote** skips them in an emergency.

## Checks

The pre-push hook runs `bun run verify`. For big or risky changes, also run
`bun audit` and `bun run e2e` before merging.

## CI Runner Policy

CI was flaky and rigid in the 4.7.0 release (PR #101): `ubuntu-latest` silently moved to the brand-new
`ubuntu-26.04` image, and the E2E job's `playwright install-deps` apt step stalled on a throttled
mirror until the 15-minute job timeout. Nothing in the repo had changed. Rules that came out of it:

- **Pin the runner.** Use `runs-on: ubuntu-24.04` (an LTS), never `ubuntu-latest`. `-latest` is an alias
  GitHub moves on its own schedule, so CI can break with no commit. Bump the pin deliberately, in its own
  PR, once a new LTS has been out for a few months and Playwright supports it.
- **No apt or browser downloads at run time.** The E2E job runs in the official
  `mcr.microsoft.com/playwright:vX.Y.Z-noble` container (browsers and OS libraries are preinstalled).
  Keep that tag in lockstep with the `@playwright/test` version in `package.json`; update both in the same PR
  whenever Playwright is bumped. Alpine will not work (Playwright's Chromium has no musl build).
- **Container quirk.** The Playwright image has Node but no `unzip`, which `oven-sh/setup-bun` needs, so the
  E2E job installs Bun with `npm install -g bun@<packageManager version>`.
- **Fail fast.** Prefer short job and step timeouts so a stalled network step fails in minutes, not 15.
- **Diagnose before re-running.** If a job fails, read the failing step first (`gh run view <id> --log-failed`).
  A hang in a package or download step is infrastructure; fix the workflow rather than merging past it.

## Dependency Notes

Keep dependency updates small and easy to review. If an override is needed for a transitive
security advisory, document why it exists and remove it once upstream dependencies no longer need
it.

Current exceptions:

- **`postcss-selector-parser` override:** `@tailwindcss/typography` pins a vulnerable version
  exactly. Remove the override once the plugin depends on a fixed release.
- **TanStack hold:** `@tanstack/react-router` stays at 1.171.0 and `@tanstack/react-start` at
  1.170.1, so do not run a plain `bun update`. Newer releases cause React error #418 on unknown URLs
  ([TanStack/router#9112](https://github.com/TanStack/router/issues/9112)); the 404 tests in
  `e2e/static-routes.e2e.ts` catch it. Lift the hold once a release fixes it.

The current quality gate intentionally avoids extra permanent tooling unless it pays for itself.
Use one-off checks like `bunx knip` for cleanup investigations before adding new dev dependencies.
