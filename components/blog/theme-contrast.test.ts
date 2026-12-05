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

const DARK_THEME = {
    canvas: "#1f2024",
    surface: "#282a30",
    heading: "#f4f4f5",
    foreground: "#e4e4e7",
    muted: "#a6a8b3",
    primary: "#8ecae6",
    secondary: "#95d5b2",
    violet: "#c4b5fd",
    tertiary: "#ecc98e",
    primarySolid: "#2e6a8e",
    secondarySolid: "#286e52",
    violetSolid: "#6d48b6",
    tertiarySolid: "#9a5b13",
    dangerSolid: "#9e3540",
} as const;

const LIGHT_THEME = {
    canvas: "#ffffff",
    surface: "#f7f8fb",
    heading: "#14171f",
    foreground: "#272c38",
    muted: "#525969",
    primary: "#2e6a8e",
    secondary: "#286e52",
    violet: "#6d48b6",
    tertiary: "#824c0f",
    danger: "#9e3540",
} as const;

describe("Dual-Theme WCAG contrast & tag palette", () => {
    test("covers every registered blog tag with unique dark and light colors", () => {
        expect(() =>
            assertUniqueBlogTagColors(BLOG_TAG_COLOR_MAP)
        ).not.toThrow();
        for (const tag of BLOG_TAGS) {
            expect(Object.hasOwn(BLOG_TAG_COLOR_MAP, tag)).toBe(true);
        }
    });

    test("all 23 blog tags pass WCAG AA (>= 4.5:1) in dark and light modes", () => {
        for (const tag of BLOG_TAGS) {
            const { color, bgColor, lightColor, lightBgColor } =
                getBlogTagPresentation(tag);

            const darkOnCard = compositeHex8OverBackground(
                bgColor,
                DARK_THEME.surface
            );
            const darkOnCanvas = compositeHex8OverBackground(
                bgColor,
                DARK_THEME.canvas
            );
            expect(contrastRatio(color, darkOnCard)).toBeGreaterThanOrEqual(
                4.5
            );
            expect(contrastRatio(color, darkOnCanvas)).toBeGreaterThanOrEqual(
                4.5
            );

            const lightOnCard = compositeHex8OverBackground(
                lightBgColor,
                LIGHT_THEME.surface
            );
            const lightOnCanvas = compositeHex8OverBackground(
                lightBgColor,
                LIGHT_THEME.canvas
            );
            expect(
                contrastRatio(lightColor, lightOnCard)
            ).toBeGreaterThanOrEqual(4.5);
            expect(
                contrastRatio(lightColor, lightOnCanvas)
            ).toBeGreaterThanOrEqual(4.5);
        }
    });

    test("all problem difficulties pass WCAG AA (>= 4.5:1) in dark and light modes", () => {
        for (const difficulty of ["easy", "medium", "hard"] as const) {
            const { color, bgColor, lightColor, lightBgColor } =
                getDifficultyPresentation(difficulty);
            const darkOnCard = compositeHex8OverBackground(
                bgColor,
                DARK_THEME.surface
            );
            const lightOnCard = compositeHex8OverBackground(
                lightBgColor,
                LIGHT_THEME.surface
            );
            expect(contrastRatio(color, darkOnCard)).toBeGreaterThanOrEqual(
                4.5
            );
            expect(
                contrastRatio(lightColor, lightOnCard)
            ).toBeGreaterThanOrEqual(4.5);
        }
    });

    test("covers every registered problem tag with unique WCAG AA+ dark and light colors", () => {
        expect(() =>
            assertUniqueProblemTagColors(PROBLEM_TAG_MAP)
        ).not.toThrow();
        for (const tag of PROBLEM_TAGS) {
            expect(Object.hasOwn(PROBLEM_TAG_MAP, tag)).toBe(true);
            const { color, bgColor, lightColor, lightBgColor } =
                getProblemTagPresentation(tag);

            const darkOnCard = compositeHex8OverBackground(
                bgColor,
                DARK_THEME.surface
            );
            const darkOnCanvas = compositeHex8OverBackground(
                bgColor,
                DARK_THEME.canvas
            );
            expect(contrastRatio(color, darkOnCard)).toBeGreaterThanOrEqual(
                4.5
            );
            expect(contrastRatio(color, darkOnCanvas)).toBeGreaterThanOrEqual(
                4.5
            );

            const lightOnCard = compositeHex8OverBackground(
                lightBgColor,
                LIGHT_THEME.surface
            );
            const lightOnCanvas = compositeHex8OverBackground(
                lightBgColor,
                LIGHT_THEME.canvas
            );
            expect(
                contrastRatio(lightColor, lightOnCard)
            ).toBeGreaterThanOrEqual(4.5);
            expect(
                contrastRatio(lightColor, lightOnCanvas)
            ).toBeGreaterThanOrEqual(4.5);
        }
    });

    test("dark and light surfaces, text tokens, 4-accent palette, and solid CTAs pass WCAG AA", () => {
        for (const bg of [DARK_THEME.canvas, DARK_THEME.surface]) {
            expect(
                contrastRatio(DARK_THEME.heading, bg)
            ).toBeGreaterThanOrEqual(7.0);
            expect(
                contrastRatio(DARK_THEME.foreground, bg)
            ).toBeGreaterThanOrEqual(7.0);
            expect(contrastRatio(DARK_THEME.muted, bg)).toBeGreaterThanOrEqual(
                4.5
            );
            expect(
                contrastRatio(DARK_THEME.primary, bg)
            ).toBeGreaterThanOrEqual(4.5);
            expect(
                contrastRatio(DARK_THEME.secondary, bg)
            ).toBeGreaterThanOrEqual(4.5);
            expect(contrastRatio(DARK_THEME.violet, bg)).toBeGreaterThanOrEqual(
                4.5
            );
            expect(
                contrastRatio(DARK_THEME.tertiary, bg)
            ).toBeGreaterThanOrEqual(4.5);
        }

        for (const bg of [LIGHT_THEME.canvas, LIGHT_THEME.surface]) {
            expect(
                contrastRatio(LIGHT_THEME.heading, bg)
            ).toBeGreaterThanOrEqual(7.0);
            expect(
                contrastRatio(LIGHT_THEME.foreground, bg)
            ).toBeGreaterThanOrEqual(7.0);
            expect(contrastRatio(LIGHT_THEME.muted, bg)).toBeGreaterThanOrEqual(
                4.5
            );
            expect(
                contrastRatio(LIGHT_THEME.primary, bg)
            ).toBeGreaterThanOrEqual(4.5);
            expect(
                contrastRatio(LIGHT_THEME.secondary, bg)
            ).toBeGreaterThanOrEqual(4.5);
            expect(
                contrastRatio(LIGHT_THEME.violet, bg)
            ).toBeGreaterThanOrEqual(4.5);
            expect(
                contrastRatio(LIGHT_THEME.tertiary, bg)
            ).toBeGreaterThanOrEqual(4.5);
            expect(
                contrastRatio(LIGHT_THEME.danger, bg)
            ).toBeGreaterThanOrEqual(4.5);
        }

        for (const solidFill of [
            DARK_THEME.primarySolid,
            DARK_THEME.secondarySolid,
            DARK_THEME.violetSolid,
            DARK_THEME.tertiarySolid,
            DARK_THEME.dangerSolid,
        ]) {
            expect(contrastRatio("#ffffff", solidFill)).toBeGreaterThanOrEqual(
                4.5
            );
        }
    });
});
