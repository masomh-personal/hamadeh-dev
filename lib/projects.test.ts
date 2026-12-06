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
            expect(
                upcoming.some((p) => p.slug === "temporal-date-library")
            ).toBe(true);
        });

        test("returns prerenderable project routes including hub and active showcase", () => {
            const expected = ["/projects", "/projects/stellar-ds"];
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
