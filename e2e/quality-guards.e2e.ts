import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { assertNoHorizontalOverflow, expect, test } from "./fixtures";

async function waitForFiniteAnimations(page: Page): Promise<void> {
    await page.evaluate(async () => {
        const finite = document
            .getAnimations()
            .filter(
                (anim) =>
                    anim.effect?.getTiming().iterations !==
                    Number.POSITIVE_INFINITY
            );
        await Promise.all(
            finite.map((anim) => anim.finished.catch(() => undefined))
        );
    });
}

const ROUTE_OUTLINE_CASES = [
    { path: "/", hasProse: false },
    { path: "/projects", hasProse: false },
    { path: "/projects/stellar-ds", hasProse: false },
    { path: "/projects/stellar-time", hasProse: false },
    { path: "/about", hasProse: false },
    { path: "/blog", hasProse: false },
    { path: "/practice", hasProse: false },
    { path: "/blog/parse-dont-validate-illegal-states", hasProse: true },
    { path: "/practice/lru-cache", hasProse: true },
] as const;

test.describe("Quality, Accessibility, Typography & SEO Guards", () => {
    test("passes WCAG 2.1 AA axe-core audit across core routes and all showcase tabs", async ({
        page,
    }) => {
        for (const { path } of ROUTE_OUTLINE_CASES) {
            await page.goto(path);
            await waitForFiniteAnimations(page);
            const results = await new AxeBuilder({ page })
                .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
                .analyze();

            expect(
                results.violations,
                `Axe violations on ${path}:\n${JSON.stringify(results.violations, null, 2)}`
            ).toEqual([]);
        }

        await page.goto("/components");
        const tabs = page.getByRole("tab");
        const tabCount = await tabs.count();

        for (let i = 0; i < tabCount; i++) {
            await tabs.nth(i).click();
            await expect(page.getByRole("tabpanel")).toBeVisible();
            await waitForFiniteAnimations(page);
            const results = await new AxeBuilder({ page })
                .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
                .analyze();

            expect(
                results.violations,
                `Axe violations on /components tab #${i}:\n${JSON.stringify(results.violations, null, 2)}`
            ).toEqual([]);
        }
    });

    test("passes WCAG 2.1 AA axe-core audit and zero horizontal overflow in light mode", async ({
        page,
    }) => {
        await page.goto("/");
        const toggle = page.getByRole("button", {
            name: "Switch to light theme",
        });
        await toggle.click();
        await expect(
            page.getByRole("button", { name: "Switch to dark theme" })
        ).toBeVisible();

        for (const path of [
            "/",
            "/about",
            "/blog",
            "/practice",
            "/blog/parse-dont-validate-illegal-states",
            "/practice/roman-to-integer",
        ]) {
            await page.goto(path);
            await waitForFiniteAnimations(page);
            await expect(page.locator("html")).toHaveAttribute(
                "data-theme",
                "light"
            );
            await assertNoHorizontalOverflow(page);

            const results = await new AxeBuilder({ page })
                .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
                .analyze();

            expect(
                results.violations,
                `Light-mode Axe violations on ${path}:\n${JSON.stringify(results.violations, null, 2)}`
            ).toEqual([]);
        }
    });

    test("prevents font-family/size drift and enforces single h1 across routes", async ({
        page,
    }) => {
        for (const { path, hasProse } of ROUTE_OUTLINE_CASES) {
            await page.goto(path);

            const metrics = await page.evaluate((checkProse) => {
                const h1Count = document.querySelectorAll("h1").length;
                const bodyFontSize = Number.parseFloat(
                    window.getComputedStyle(document.body).fontSize
                );
                const cardExcerpts = Array.from(
                    document.querySelectorAll("a p.font-body")
                ).map((el) => window.getComputedStyle(el).fontFamily);

                let proseParagraphFonts: string[] = [];
                let proseParagraphMinSize: number | null = null;
                let proseParagraphMaxSize: number | null = null;
                let proseListMaxSize: number | null = null;

                if (checkProse) {
                    const prosePs = Array.from(
                        document.querySelectorAll(".prose.prose-content p")
                    );
                    const proseLis = Array.from(
                        document.querySelectorAll(".prose.prose-content li")
                    );
                    proseParagraphFonts = prosePs.map(
                        (el) => window.getComputedStyle(el).fontFamily
                    );
                    if (prosePs.length > 0) {
                        const prosePSizes = prosePs.map((el) =>
                            Number.parseFloat(
                                window.getComputedStyle(el).fontSize
                            )
                        );
                        proseParagraphMinSize = Math.min(...prosePSizes);
                        proseParagraphMaxSize = Math.max(...prosePSizes);
                    }
                    if (proseLis.length > 0) {
                        proseListMaxSize = Math.max(
                            ...proseLis.map((el) =>
                                Number.parseFloat(
                                    window.getComputedStyle(el).fontSize
                                )
                            )
                        );
                    }
                }

                return {
                    h1Count,
                    headingFont: getComputedStyle(document.querySelector("h1")!)
                        .fontFamily,
                    bodyFontSize,
                    cardExcerpts,
                    proseParagraphFonts,
                    proseParagraphMinSize,
                    proseParagraphMaxSize,
                    proseListMaxSize,
                };
            }, hasProse);

            expect(metrics.h1Count, `Expected 1 <h1> on ${path}`).toBe(1);
            expect(metrics.headingFont).toContain("Nunito Variable");

            for (const font of metrics.cardExcerpts) {
                expect(font).toContain("Baloo 2");
                expect(font).not.toContain("Nunito");
            }

            if (hasProse) {
                for (const font of metrics.proseParagraphFonts) {
                    expect(font).toContain("Baloo 2");
                }
                if (metrics.proseParagraphMinSize !== null) {
                    expect(metrics.proseParagraphMinSize).toBe(
                        metrics.bodyFontSize
                    );
                }
                if (metrics.proseParagraphMaxSize !== null) {
                    expect(metrics.proseParagraphMaxSize).toBe(
                        metrics.bodyFontSize
                    );
                }
                if (metrics.proseListMaxSize !== null) {
                    expect(metrics.proseListMaxSize).toBe(metrics.bodyFontSize);
                }
            }
        }

        await page.goto("/components");
        await page.getByRole("tab", { name: /Blog/i }).click();
        expect(await page.locator("h1").count()).toBe(1);
    });

    test("ships complete SEO metadata, JSON-LD, noindex on /components & /404, and single avatar preload", async ({
        page,
        request,
    }) => {
        for (const path of [
            "/",
            "/about",
            "/blog/parse-dont-validate-illegal-states",
            "/practice/lru-cache",
        ]) {
            await page.goto(path);
            const seo = await page.evaluate(() => {
                const title = document.title;
                const description = document
                    .querySelector('meta[name="description"]')
                    ?.getAttribute("content");
                const canonical = document
                    .querySelector('link[rel="canonical"]')
                    ?.getAttribute("href");
                const jsonLdScripts = Array.from(
                    document.querySelectorAll(
                        'script[type="application/ld+json"]'
                    )
                ).map((s) => JSON.parse(s.textContent || "{}") as unknown);
                const avatarPreloads = document.querySelectorAll(
                    'link[rel="preload"][href="/images/avatar_prof.webp"]'
                ).length;

                return {
                    title,
                    description,
                    canonical,
                    jsonLdScripts,
                    avatarPreloads,
                };
            });

            expect(seo.title.length).toBeGreaterThan(0);
            expect(seo.description?.length ?? 0).toBeGreaterThan(10);
            expect(seo.canonical).toContain("https://hamadeh.dev");
            expect(seo.jsonLdScripts.length).toBeGreaterThan(0);
            if (path === "/") {
                expect(seo.avatarPreloads).toBe(1);
            }
        }

        const componentsHtml = await (await request.get("/components")).text();
        expect(componentsHtml).toContain('content="noindex, nofollow"');

        const notFoundRes = await request.get("/does-not-exist-check-404");
        expect(notFoundRes.status()).toBe(404);
        const notFoundHtml = await notFoundRes.text();
        expect(notFoundHtml).toContain("404");
        expect(notFoundHtml).toContain('content="noindex, nofollow"');

        const ogRes = await request.get("/opengraph-image.png");
        expect(ogRes.headers()["cache-control"]).toContain("max-age=");
        const homeRes = await request.get("/");
        expect(homeRes.headers()["strict-transport-security"]).toContain(
            "max-age="
        );
    });

    test("skip link moves focus to #main-content and reduced motion stops showcase spinners", async ({
        page,
        isMobile,
    }) => {
        test.skip(isMobile, "Desktop keyboard skip-link check");

        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto("/components");

        await page.keyboard.press("Tab");
        const skipLink = page.getByRole("link", {
            name: "Skip to main content",
        });
        await expect(skipLink).toBeFocused();
        await skipLink.press("Enter");
        await expect(page.locator("#main-content")).toBeFocused();

        const buttonSpinnerAnimations = await page
            .locator("button svg.animate-\\[spin_1\\.6s_linear_infinite\\]")
            .evaluateAll((els) =>
                els.map((el) => window.getComputedStyle(el).animationName)
            );
        expect(buttonSpinnerAnimations.length).toBeGreaterThan(0);
        for (const anim of buttonSpinnerAnimations) {
            expect(anim).toBe("none");
        }
    });
});
