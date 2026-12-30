import { describe, expect, test } from "bun:test";
import { getDifficultyPresentation } from "@/components/problems/difficulty-filter";
import {
    getProblemTagPresentation,
    PROBLEM_TAG_LABELS,
} from "@/components/problems/problem-tags";
import { BLOG_TAGS, PROBLEM_TAGS } from "@/lib/schemas";
import { BLOG_TAG_LABELS, getBlogTagPresentation } from "./blog-tags";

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
        return srgb <= 0.04045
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
    surfaceOverlayHex8: "#ffffff0d",
    primary: "#8ecae6",
    secondary: "#95d5b2",
    violet: "#c4b5fd",
    rose: "#f5aecb",
    tertiary: "#ecc98e",
    danger: "#f29ca3",
    primarySolid: "#2e6a8e",
    secondarySolid: "#286e52",
    tertiarySolid: "#9a5b13",
    dangerSolid: "#9e3540",
} as const;

const LIGHT_THEME = {
    canvas: "#ffffff",
    surface: "#f7f8fb",
    heading: "#14171f",
    foreground: "#272c38",
    muted: "#525969",
    surfaceOverlayHex8: "#0f172a0a",
    primary: "#2e6a8e",
    secondary: "#286e52",
    violet: "#6d48b6",
    rose: "#98365f",
    tertiary: "#824c0f",
    danger: "#9e3540",
} as const;

describe("Dual-Theme WCAG contrast & neutral tag palette", () => {
    test("black and white have the WCAG maximum contrast of 21:1", () => {
        const ratio = contrastRatio("#000000", "#ffffff");
        expect(ratio).toBeCloseTo(21);
    });

    test("covers every registered blog tag with a normalized label", () => {
        for (const tag of BLOG_TAGS) {
            expect(Object.hasOwn(BLOG_TAG_LABELS, tag)).toBe(true);
            const { text } = getBlogTagPresentation(tag);
            expect(text.length).toBeGreaterThan(0);
        }
    });

    test("covers every registered problem tag with a formatted label", () => {
        for (const tag of PROBLEM_TAGS) {
            expect(Object.hasOwn(PROBLEM_TAG_LABELS, tag)).toBe(true);
            const { text } = getProblemTagPresentation(tag);
            expect(text.length).toBeGreaterThan(0);
        }
    });

    test("unified neutral tag pills pass WCAG AA (>= 4.5:1) in dark and light modes", () => {
        const darkPillOnCard = compositeHex8OverBackground(
            DARK_THEME.surfaceOverlayHex8,
            DARK_THEME.surface
        );
        const darkPillOnCanvas = compositeHex8OverBackground(
            DARK_THEME.surfaceOverlayHex8,
            DARK_THEME.canvas
        );

        expect(
            contrastRatio(DARK_THEME.muted, darkPillOnCard)
        ).toBeGreaterThanOrEqual(4.5);
        expect(
            contrastRatio(DARK_THEME.muted, darkPillOnCanvas)
        ).toBeGreaterThanOrEqual(4.5);
        expect(
            contrastRatio("#ffffff", DARK_THEME.primarySolid)
        ).toBeGreaterThanOrEqual(4.5);

        const lightPillOnCard = compositeHex8OverBackground(
            LIGHT_THEME.surfaceOverlayHex8,
            LIGHT_THEME.surface
        );
        const lightPillOnCanvas = compositeHex8OverBackground(
            LIGHT_THEME.surfaceOverlayHex8,
            LIGHT_THEME.canvas
        );

        expect(
            contrastRatio(LIGHT_THEME.muted, lightPillOnCard)
        ).toBeGreaterThanOrEqual(4.5);
        expect(
            contrastRatio(LIGHT_THEME.muted, lightPillOnCanvas)
        ).toBeGreaterThanOrEqual(4.5);
    });

    test("muted text over the strongest section glow passes AA in both themes", () => {
        // Alpha matches `--glow-strength` in globals.css: 8% dark, 5% light.
        for (const [theme, alpha] of [
            [DARK_THEME, "14"],
            [LIGHT_THEME, "0d"],
        ] as const) {
            for (const accent of [
                theme.primary,
                theme.secondary,
                theme.violet,
                theme.rose,
                theme.tertiary,
            ]) {
                const glow = compositeHex8OverBackground(
                    `${accent}${alpha}`,
                    theme.canvas
                );
                expect(contrastRatio(theme.muted, glow)).toBeGreaterThanOrEqual(
                    4.5
                );
            }
        }
    });

    test("muted text over the site background passes AA in both themes", () => {
        // Alphas match globals.css: the wash strengths, and a third of
        // `--glow-strength`, which is all that reaches the side washes' peaks
        // from a glow centred on the page.
        for (const [theme, side, emerald, glowAlpha] of [
            [DARK_THEME, "24", "1a", "07"],
            [LIGHT_THEME, "1c", "14", "04"],
        ] as const) {
            const backgrounds = [
                compositeHex8OverBackground(
                    `${theme.secondary}${emerald}`,
                    theme.canvas
                ),
            ];
            for (const wash of [theme.primary, theme.violet]) {
                const washed = compositeHex8OverBackground(
                    `${wash}${side}`,
                    theme.canvas
                );
                for (const accent of [
                    theme.primary,
                    theme.secondary,
                    theme.violet,
                    theme.rose,
                    theme.tertiary,
                ]) {
                    backgrounds.push(
                        compositeHex8OverBackground(
                            `${accent}${glowAlpha}`,
                            washed
                        )
                    );
                }
            }

            for (const background of backgrounds) {
                expect(
                    contrastRatio(theme.muted, background)
                ).toBeGreaterThanOrEqual(4.5);
            }
        }
    });

    test("the current table of contents item passes AA in both themes", () => {
        // Alphas match globals.css: `--active-strength` (12% dark, 8% light)
        // and the wash strengths behind the sidebar.
        for (const [theme, highlight, side, emerald] of [
            [DARK_THEME, "1f", "24", "1a"],
            [LIGHT_THEME, "14", "1c", "14"],
        ] as const) {
            const washes = [
                `${theme.primary}${side}`,
                `${theme.violet}${side}`,
                `${theme.secondary}${emerald}`,
            ];
            for (const accent of [
                theme.primary,
                theme.secondary,
                theme.violet,
                theme.rose,
                theme.tertiary,
            ]) {
                for (const wash of washes) {
                    const washed = compositeHex8OverBackground(
                        wash,
                        theme.canvas
                    );
                    const highlighted = compositeHex8OverBackground(
                        `${accent}${highlight}`,
                        washed
                    );

                    expect(
                        contrastRatio(accent, highlighted)
                    ).toBeGreaterThanOrEqual(4.5);
                }
            }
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

    test("Violet and Rose accents pass AA on both themes' canvases and cards", () => {
        for (const theme of [DARK_THEME, LIGHT_THEME]) {
            for (const background of [theme.canvas, theme.surface]) {
                for (const accent of [theme.violet, theme.rose]) {
                    const ratio = contrastRatio(accent, background);
                    expect(ratio).toBeGreaterThanOrEqual(4.5);
                }
            }
        }
    });

    test("dark and light surfaces, text tokens, dual-accent palette, and solid CTAs pass WCAG AA", () => {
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
            expect(
                contrastRatio(DARK_THEME.tertiary, bg)
            ).toBeGreaterThanOrEqual(4.5);
            expect(contrastRatio(DARK_THEME.danger, bg)).toBeGreaterThanOrEqual(
                4.5
            );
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
                contrastRatio(LIGHT_THEME.tertiary, bg)
            ).toBeGreaterThanOrEqual(4.5);
            expect(
                contrastRatio(LIGHT_THEME.danger, bg)
            ).toBeGreaterThanOrEqual(4.5);
        }

        for (const solidFill of [
            DARK_THEME.primarySolid,
            DARK_THEME.secondarySolid,
            DARK_THEME.tertiarySolid,
            DARK_THEME.dangerSolid,
        ]) {
            expect(contrastRatio("#ffffff", solidFill)).toBeGreaterThanOrEqual(
                4.5
            );
        }
    });
});
