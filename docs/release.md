# Release Workflow

Use this checklist when moving a release branch to `main`.

## Branch Flow

1. Create a short-lived feature or release branch from `main`.
2. Push the release branch after local verification.
3. Open a pull request from the release branch to `main`.
4. Merge only after local checks and GitHub Actions are green.
5. Let Vercel promote the merged `main` commit to production.
6. Tag the merge commit `vX.Y.Z` and publish a GitHub release marked Latest, with notes drawn from that
   version's `CHANGELOG.md` entry. `gh release create vX.Y.Z --target <merge commit sha> --title vX.Y.Z --notes-file <file> --latest`
   does both in one step. Every merge to `main` gets one.

## Local Pre-PR Checklist

Run these before opening or updating the PR:

```bash
bun audit
bun run healthcheck
bun run build
bun run test:e2e
```

The checks cover:

- `bun audit`: verifies the lockfile has no known dependency advisories.
- `bun run healthcheck`: runs Oxfmt, application and test type checks, Oxlint, content validation, and tests.
- `bun run build`: verifies the production TanStack Start / Vite build and static prerendering to `dist/client/`.
- `bun run test:e2e`: runs the Playwright E2E suite against the built app on Desktop and Mobile viewports.

## PR Checklist

Use this as the pull request checklist:

- [ ] Scope is clear and limited to the intended change.
- [ ] `CHANGELOG.md` describes the release and any required follow-up.
- [ ] `bun audit` passes with no vulnerabilities.
- [ ] `bun run healthcheck` passes locally.
- [ ] `bun run build` passes locally.
- [ ] `bun run test:e2e` passes locally.
- [ ] GitHub Actions are green.
- [ ] Content changes were previewed in the browser when they affect pages, blog posts, or problem posts.
- [ ] Dependency overrides are explained and treated as temporary security pins.
- [ ] No generated build artifacts are committed.
- [ ] After merge: the `vX.Y.Z` tag and GitHub release are published and marked Latest.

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

The current quality gate intentionally avoids extra permanent tooling unless it pays for itself.
Use one-off checks like `bunx knip` for cleanup investigations before adding new dev dependencies.
