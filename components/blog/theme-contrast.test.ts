import { describe, expect, test } from "bun:test";
import { getDifficultyPresentation } from "@/components/problems/difficulty-filter";
import {
    assertUniqueProblemTagColors,
    getProblemTagPresentation,
    PROBLEM_TAG_MAP,
} from "@/components/problems/problem-tags";
import { BLOG_TAGS, PROBLEM_TAGS } from "@/lib/schemas";
import {
    assertUniqueBlogTagColors,
    BLOG_TAG_COLOR_MAP,
    getBlogTagPresentation,
} from "./blog-tags";

function parseHexRgb(hex: string): [number, number, number] {
    const clean = hex.replace("#", "");
    const r = Number.parseInt(clean.slice(0, 2), 16);
    const g = Number.parseInt(clean.slice(2, 4), 16);
    const b = Number.parseInt(clean.slice(4, 6), 16);
    return [r, g, b];
}

function relativeLuminance(hex: string): number {
    const [r, g, b] = parseHexRgb(hex).map((channel) => {
        const srgb = channel / 255;
        return srgb <= 0.03928
            ? srgb / 12.92
            : Math.pow((srgb + 0.055) / 1.055, 2.4);
    }) as [number, number, number];

    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA: string, hexB: string): number {
    const lumA = relativeLuminance(hexA);
    const lumB = relativeLuminance(hexB);
    const lighter = Math.max(lumA, lumB);
    const darker = Math.min(lumA, lumB);
    return (lighter + 0.05) / (darker + 0.05);
}

function compositeHex8OverBackground(hex8: string, bgHex: string): string {
    const clean = hex8.replace("#", "");
    const fgRgb = parseHexRgb(clean.slice(0, 6));
    const alpha = Number.parseInt(clean.slice(6, 8) || "ff", 16) / 255;
    const bgRgb = parseHexRgb(bgHex);

    const channels = [0, 1, 2].map((i) =>
        Math.round((fgRgb[i] ?? 0) * alpha + (bgRgb[i] ?? 0) * (1 - alpha))
            .toString(16)
            .padStart(2, "0")
    );

    return `#${channels.join("")}`;
}

const SOFT_GRAPHITE = {
    canvas: "#1f2024",
    surface: "#2a2b30",
    heading: "#f4f4f5",
    foreground: "#e4e4e7",
    muted: "#a6a8b3",
    primary: "#8ecae6",
    secondary: "#95d5b2",
    tertiary: "#f2c57c",
    primarySolid: "#2e6a8e",
    secondarySolid: "#286e52",
    tertiarySolid: "#9a5b13",
    dangerSolid: "#9e3540",
} as const;

describe("Soft Graphite WCAG contrast & tag palette", () => {
    test("covers every registered blog tag with a unique color", () => {
        expect(() =>
            assertUniqueBlogTagColors(BLOG_TAG_COLOR_MAP)
        ).not.toThrow();
        for (const tag of BLOG_TAGS) {
            expect(Object.hasOwn(BLOG_TAG_COLOR_MAP, tag)).toBe(true);
        }
    });

    test("all 23 blog tags pass WCAG AA (>= 4.5:1) on card and canvas pills", () => {
        for (const tag of BLOG_TAGS) {
            const { color, bgColor } = getBlogTagPresentation(tag);
            const pillOnCard = compositeHex8OverBackground(
                bgColor,
                SOFT_GRAPHITE.surface
            );
            const pillOnCanvas = compositeHex8OverBackground(
                bgColor,
                SOFT_GRAPHITE.canvas
            );

            expect(contrastRatio(color, pillOnCard)).toBeGreaterThanOrEqual(
                4.5
            );
            expect(contrastRatio(color, pillOnCanvas)).toBeGreaterThanOrEqual(
                4.5
            );
        }
    });

    test("all problem difficulties pass WCAG AA (>= 4.5:1) on card pills", () => {
        for (const difficulty of ["easy", "medium", "hard"] as const) {
            const { color, bgColor } = getDifficultyPresentation(difficulty);
            const pillOnCard = compositeHex8OverBackground(
                bgColor,
                SOFT_GRAPHITE.surface
            );
            expect(contrastRatio(color, pillOnCard)).toBeGreaterThanOrEqual(
                4.5
            );
        }
    });

    test("covers every registered problem tag with a unique WCAG AA+ color", () => {
        expect(() =>
            assertUniqueProblemTagColors(PROBLEM_TAG_MAP)
        ).not.toThrow();
        for (const tag of PROBLEM_TAGS) {
            expect(Object.hasOwn(PROBLEM_TAG_MAP, tag)).toBe(true);
            const { color, bgColor } = getProblemTagPresentation(tag);
            const pillOnCard = compositeHex8OverBackground(
                bgColor,
                SOFT_GRAPHITE.surface
            );
            const pillOnCanvas = compositeHex8OverBackground(
                bgColor,
                SOFT_GRAPHITE.canvas
            );

            expect(contrastRatio(color, pillOnCard)).toBeGreaterThanOrEqual(
                4.5
            );
            expect(contrastRatio(color, pillOnCanvas)).toBeGreaterThanOrEqual(
                4.5
            );
        }
    });

    test("core surfaces, text tokens, and white-text buttons pass WCAG AA", () => {
        for (const bg of [SOFT_GRAPHITE.canvas, SOFT_GRAPHITE.surface]) {
            expect(
                contrastRatio(SOFT_GRAPHITE.heading, bg)
            ).toBeGreaterThanOrEqual(7.0);
            expect(
                contrastRatio(SOFT_GRAPHITE.foreground, bg)
            ).toBeGreaterThanOrEqual(7.0);
            expect(
                contrastRatio(SOFT_GRAPHITE.muted, bg)
            ).toBeGreaterThanOrEqual(4.5);
            expect(
                contrastRatio(SOFT_GRAPHITE.primary, bg)
            ).toBeGreaterThanOrEqual(4.5);
            expect(
                contrastRatio(SOFT_GRAPHITE.secondary, bg)
            ).toBeGreaterThanOrEqual(4.5);
            expect(
                contrastRatio(SOFT_GRAPHITE.tertiary, bg)
            ).toBeGreaterThanOrEqual(4.5);
        }

        for (const solidFill of [
            SOFT_GRAPHITE.primarySolid,
            SOFT_GRAPHITE.secondarySolid,
            SOFT_GRAPHITE.tertiarySolid,
            SOFT_GRAPHITE.dangerSolid,
        ]) {
            expect(contrastRatio("#ffffff", solidFill)).toBeGreaterThanOrEqual(
                4.5
            );
        }
    });
});
