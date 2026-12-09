---
title: "Building stellar-time: Date, Time, and Scheduling on TC39 Temporal"
slug: "building-stellar-time-temporal-typescript"
excerpt: "How I built stellar-time with 12 tree-shakeable ESM modules directly on TC39 Stage 4 Temporal, with zero wrapper classes, zero runtime dependencies, and DST-safe scheduling."
tags: ["typescript", "engineering", "api"]
publishedAt: "2026-12-09"
---

Every engineer who has shipped a calendar, a billing cycle, or an SLA tracker in JavaScript eventually gets burned by `Date`.

Mutable setters, zero-indexed months, silent date rollovers (`new Date(2026, 1, 30)` turning into March 2 without a peep), and timezone conversions that only work until the first Daylight Saving Time weekend. Most libraries fixed those warts by wrapping `Date` inside their own custom class. That worked for a decade, but it also meant every library boundary required converting back and forth between wrapper objects.

Now that TC39 Stage 4 `Temporal` is landing natively across modern runtimes, the core primitives (`PlainDate`, `PlainDateTime`, `ZonedDateTime`, `Instant`, `Duration`) are finally built into the language. What's still missing is the practical scheduling layer on top: token formatting, strict parsing, 2D calendar grids, DST wall-time classification, free-busy interval math, business-day SLAs, RFC 5545 recurrence rules, and cron schedules.

That's why I built [`stellar-time`](/projects/stellar-time).

## Zero Wrapper Classes, Zero Runtime Dependencies

Before writing the first helper, I locked in a few hard rules (the same engineering bar I used for [`stellar-ds`](/projects/stellar-ds)):

- **No wrapper classes.** Every function accepts and returns standard `Temporal` values directly. If your app already speaks `Temporal.PlainDate` or `Temporal.ZonedDateTime`, `stellar-time` plugs right in without owning your types.
- **Zero runtime dependencies.** `"dependencies": {}`. Nothing to audit downstream, and `"sideEffects": false` across all 12 ESM subpath exports (`stellar-time/format`, `stellar-time/timezone`, `stellar-time/interval`, `stellar-time/business`, `stellar-time/recurrence`, `stellar-time/cron`, and 6 more).
- **Fail fast on bad dates.** `parsePlainDate("2026-02-30", "YYYY-MM-DD")` throws a `RangeError` instead of silently guessing what you meant.
- **Pay for polyfills only when you actually need them.** `stellar-time/probe` checks for Stage 4 `Temporal` support so native runtimes (Bun 1.4+, Node 26+, Chrome 144+, Firefox 139+) pay zero polyfill cost, while older browsers can lazy-load `temporal-polyfill/global`.

## Why DST Edge Cases Deserve First-Class APIs

Most date bugs don't happen on a sunny Tuesday in June. They happen at 2:30 AM on Spring Forward Sunday (a wall-clock time that never existed) or 1:30 AM on Fall Back Sunday (a wall-clock time that happened twice).

Instead of hiding those transitions behind silent defaults, `stellar-time/timezone` makes them explicit. `classifyWallTime` tells you whether a `PlainDateTime` in a target IANA zone is `"unique"`, `"skipped"`, or `"ambiguous"`, and hands back both `"earlier"` and `"later"` resolutions so your app can decide what to do.

```typescript
import { classifyWallTime } from "stellar-time/timezone";
import {
    addBusinessHours,
    createBusinessCalendar,
} from "stellar-time/business";

const gap = Temporal.PlainDateTime.from("2026-03-08T02:30:00");
classifyWallTime(gap, "America/New_York").status; // "skipped"

const us = createBusinessCalendar({
    holidays: [
        { kind: "fixed", month: 7, day: 4, observance: "nearestWeekday" },
    ],
    workingHours: {
        start: Temporal.PlainTime.from("09:00"),
        end: Temporal.PlainTime.from("17:00"),
        timeZone: "America/New_York",
    },
});

// Thursday 4 PM before observed Friday July 3 holiday + 3 working hours
addBusinessHours(
    Temporal.ZonedDateTime.from("2026-07-02T16:00[America/New_York]"),
    { hours: 3 },
    us
); // Monday 2026-07-06T11:00:00-04:00[America/New_York]
```

The same discipline carries through `stellar-time/interval` (O(n log n) `subtractAll` and `intersectAll` for free-busy availability), `stellar-time/recurrence` (lazy RFC 5545 `RRULE` generators with `exdates`), and `stellar-time/cron` (5- and 6-field Vixie cron with fast field jumping and explicit DST disambiguation).

## Dogfooding It on This Site

I wanted `stellar-time@1.0.1` running in real code on `hamadeh.dev`, not just in unit tests:

1. **Build-time RSS and sitemap dates.** The static asset generator runs in Bun (which has native Stage 4 `Temporal`), using `stellar-time/parse` and `stellar-time/format` to emit `<pubDate>` in `rss.xml` and `<lastmod>` in `sitemap.xml` with zero client bundle cost.
2. **Chronological post sorting.** Homepage recency selection compares `publishedAt` dates through `stellar-time/compare` (`compareTemporal`) instead of raw string comparison.
3. **A live browser playground for all 12 subpaths.** Over on the [`stellar-time` project showcase](/projects/stellar-time), you can test token formatting, strict rollover rejection, `monthGrid` fiscal calendars, DST wall-clock classification, free-busy `subtractAll`, business-hour SLAs, `RRULE` expansion, and cron next runs directly in your browser. It checks `hasTemporalSupport()` first and only lazy-loads `temporal-polyfill` if your browser lacks native Stage 4 `Temporal`.

## Testing and Honest Tradeoffs

The 116 unit tests cover leap years, DST spring-forward and fall-back boundaries, weekend holiday observance shifts, and sparse cron schedules like February 29. Node smoke scripts run against both native `Temporal` and `temporal-polyfill/global`, and releases ship via npm OIDC Trusted Publishing with SLSA v1 provenance.

When should you _not_ use `stellar-time`? If you need CommonJS support, non-Gregorian calendar formatting quirks outside `Intl`, or you're maintaining a legacy codebase already standardized on `date-fns` or `luxon` with no plans to adopt `Temporal`, stick with what you have. Adding a second date paradigm to an existing app rarely pays for itself unless you're actively migrating toward `Temporal`.

## Wrap Up

Building `stellar-time` reinforced a few lessons about modern TypeScript libraries:

- Build directly on standard platform primitives (`Temporal`) instead of inventing yet another wrapper class.
- Split capabilities into small, tree-shakeable ESM subpaths with `"sideEffects": false` so a formatting import never pulls in a cron engine.
- Surface DST ambiguity and invalid calendar dates explicitly instead of silently rolling them over.
- Gate polyfills behind runtime capability probes so modern runtimes pay zero overhead.

You can try all 12 modules live in the [interactive `stellar-time` showcase](/projects/stellar-time) or read the full API reference at [stellar-time.hamadeh.dev](https://stellar-time.hamadeh.dev).
