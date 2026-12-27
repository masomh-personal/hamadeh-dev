import { describe, expect, test } from "bun:test";
import { getLibraryProjects } from "../projects";
import { firstSlot, slots } from "./available-slots";
import { replyBy } from "./business-hours";
import { hasAda, hasAlan } from "./lru-cache";
import { backToBack, clashes } from "./overlapping-bookings";
import { matches } from "./prefix-search";
import { nextJob } from "./priority-queue";
import { meetings, nextRun } from "./recurring-schedules";
import { offsets, status } from "./repeated-hour";

describe("library page examples", () => {
    describe("Basics", () => {
        test("evicts the least recently used cache entry", () => {
            const expected = { hasAlan: false, hasAda: true };
            const result = { hasAlan, hasAda };

            expect(result).toEqual(expected);
        });

        test("dequeues the most urgent job first", () => {
            const expected = "charge card";
            const result = nextJob;

            expect(result).toBe(expected);
        });

        test("finds only the keys that start with the typed text", () => {
            const expected = ["Browse catalog", "Open cart"];
            const result = matches.toSorted();

            expect(result).toEqual(expected);
        });

        test("flags an overlap but not a back-to-back booking", () => {
            const expected = { clashes: true, backToBack: false };
            const result = { clashes, backToBack };

            expect(result).toEqual(expected);
        });

        test("finds the first slot when both offices are open", () => {
            const expected = "2026-06-15T09:00:00-04:00[America/New_York]";
            const result = firstSlot;

            expect(result).toBe(expected);
        });

        test("offers 30-minute slots", () => {
            const expected = "2026-06-15T09:30:00-04:00[America/New_York]";
            const result = slots[0]?.end.toString();

            expect(result).toBe(expected);
        });

        test("offers no slot past London's closing time", () => {
            const londonClose = Temporal.ZonedDateTime.from(
                "2026-06-15T17:00[Europe/London]"
            ).toInstant();

            const expected: string[] = [];
            const result = slots
                .filter(
                    (slot) =>
                        Temporal.Instant.compare(
                            slot.end.toInstant(),
                            londonClose
                        ) > 0
                )
                .map((slot) => slot.end.toString());

            expect(result).toEqual(expected);
        });

        test("counts four business hours across a holiday weekend", () => {
            const expected = "2026-07-06T12:00:00-04:00[America/New_York]";
            const result = replyBy;

            expect(result).toBe(expected);
        });
    });

    describe("Edge Cases", () => {
        test("reports both readings of the repeated hour", () => {
            const expected = {
                status: "ambiguous" as const,
                offsets: ["-04:00", "-05:00"],
            };
            const result = { status, offsets };

            expect(result).toEqual(expected);
        });

        test("skips the cancelled meeting and the weekend", () => {
            const expected = {
                meetings: ["2026-01-06", "2026-02-03", "2026-02-17"],
                nextRun: "2026-06-15T09:00:00-04:00[America/New_York]",
            };
            const result = { meetings, nextRun };

            expect(result).toEqual(expected);
        });

        test("imports the structure or function each scenario names", async () => {
            const imports = getLibraryProjects()
                .flatMap((project) => project.scenarios)
                .flatMap(({ apis, example }) =>
                    apis.map((api) => ({ api, example }))
                );
            const expected = imports.map(() => true);
            const result = await Promise.all(
                imports.map(async ({ api, example }) => {
                    const source = await Bun.file(
                        `${import.meta.dir}/${example}.ts`
                    ).text();
                    return new RegExp(`import \\{[^}]*\\b${api}\\b`).test(
                        source
                    );
                })
            );

            expect(result).toEqual(expected);
        });

        test("has a source file for every example a library page lists", async () => {
            const names = getLibraryProjects().flatMap(
                (project) => project.examples
            );
            const expected = names.map(() => true);
            const result = await Promise.all(
                names.map((name) =>
                    Bun.file(`${import.meta.dir}/${name}.ts`).exists()
                )
            );

            expect(result).toEqual(expected);
        });
    });
});
