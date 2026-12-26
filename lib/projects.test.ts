import { describe, expect, test } from "bun:test";
import {
    getActiveProjects,
    getProjectBySlug,
    getProjectRoutes,
    getUpcomingProjects,
    PROJECTS,
} from "./projects";

describe("projects registry", () => {
    describe("Basics", () => {
        test("separates active and upcoming projects without losing entries", () => {
            const active = getActiveProjects();
            const upcoming = getUpcomingProjects();

            const expectedTotal = PROJECTS.length;
            const resultTotal = active.length + upcoming.length;

            expect(resultTotal).toBe(expectedTotal);
            expect(active.some((p) => p.slug === "stellar-ds")).toBe(true);
            expect(active.some((p) => p.slug === "stellar-time")).toBe(true);
            expect(upcoming).toEqual([]);
        });

        test("includes the hub, library pages and case studies in project routes", () => {
            const expected = [
                "/projects",
                "/projects/stellar-ds",
                "/projects/stellar-ds/case-study",
                "/projects/stellar-time",
                "/projects/stellar-time/case-study",
                "/projects/hamadeh-dev/case-study",
            ];
            const result = getProjectRoutes();

            expect(result).toEqual(expected);
        });
    });

    describe("Edge Cases", () => {
        test("resolves known project slugs and returns undefined for unknown slugs", () => {
            const known = getProjectBySlug("stellar-ds");
            const unknown = getProjectBySlug("does-not-exist");

            const expectedKnownName = "stellar-ds";
            const resultKnownName = known?.name;

            expect(resultKnownName).toBe(expectedKnownName);
            expect(unknown).toBeUndefined();
        });
    });
});
