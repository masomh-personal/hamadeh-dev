import { describe, expect, test } from "bun:test";
import { getLibraryProjects } from "../projects";
import { firstSlot, slots } from "./available-slots";
import { replyBy } from "./business-hours";
import { hasAda, hasAlan } from "./lru-cache";
import { nextJob } from "./priority-queue";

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
