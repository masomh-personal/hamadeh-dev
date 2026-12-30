import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { assertNoHorizontalOverflow, expect, test } from "./fixtures";

async function waitForFiniteAnimations(page: Page): Promise<void> {
    await page.evaluate(async () => {
        // Scroll-driven animations never finish, so wait on time-based ones.
        const finite = document
            .getAnimations()
            .filter(
                (anim) =>
                    anim.timeline instanceof DocumentTimeline &&
                    anim.effect?.getTiming().iterations !==
                        Number.POSITIVE_INFINITY
            );
        await Promise.all(
            finite.map((anim) => anim.finished.catch(() => undefined))
        );
    });
}

/** Contrast of the focused element's ring against the light surface color. */
async function measureFocusRingContrast(page: Page): Promise<number> {
    return page.evaluate(() => {
        const element = document.activeElement;
        if (!element?.matches(":focus-visible")) {
            throw new Error("No element has keyboard focus");
        }
        const ring =
            getComputedStyle(element).getPropertyValue("--tw-ring-color");
        const surface = getComputedStyle(
            document.documentElement
        ).getPropertyValue("--color-surface");
        const context = document.createElement("canvas").getContext("2d");
        if (!context) {
            throw new Error("Canvas is unavailable");
        }

        // Painting one color over another also flattens any transparency.
        function paint(
            canvas: CanvasRenderingContext2D,
            color: string
        ): number {
            canvas.fillStyle = color;
            canvas.fillRect(0, 0, 1, 1);
            const [red = 0, green = 0, blue = 0] = canvas.getImageData(
                0,
                0,
                1,
                1
            ).data;
            const [r = 0, g = 0, b = 0] = [red, green, blue].map((channel) => {
                const srgb = channel / 255;
                return srgb <= 0.04045
                    ? srgb / 12.92
                    : ((srgb + 0.055) / 1.055) ** 2.4;
            });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        }

        const surfaceLuminance = paint(context, surface);
        const ringLuminance = paint(context, ring);
        const lighter = Math.max(surfaceLuminance, ringLuminance);
        const darker = Math.min(surfaceLuminance, ringLuminance);
        return (lighter + 0.05) / (darker + 0.05);
    });
}

const PROSE_FONT_SIZE_PX = 17;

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

    test("passes axe with the search panel open and a row highlighted, in both themes", async ({
        page,
    }) => {
        await page.goto("/blog");
        for (const theme of ["dark", "light"]) {
            await page.evaluate(
                (value) => localStorage.setItem("hamadeh-theme", value),
                theme
            );
            await page.reload();
            // Dark is the default and sets no attribute.
            await expect(page.locator('html[data-theme="light"]')).toHaveCount(
                theme === "light" ? 1 : 0
            );
            const search = page.getByRole("combobox", {
                name: "Search all blog posts",
            });
            await search.fill("typescript");

            // The first row is the topic, the second a post title.
            for (const row of [1, 2]) {
                await search.press("ArrowDown");
                await expect(
                    page.getByRole("option").nth(row - 1)
                ).toHaveAttribute("aria-selected", "true");
                await waitForFiniteAnimations(page);
                // Axe cannot resolve the background behind this floating
                // panel, so check the matched text takes the row's color.
                const active = page.locator(
                    '[role="option"][aria-selected="true"]'
                );
                await expect(active.getByText(/^typescript$/i)).toHaveCSS(
                    "color",
                    await active.evaluate(
                        (element) => getComputedStyle(element).color
                    )
                );

                const results = await new AxeBuilder({ page })
                    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
                    .analyze();

                expect(
                    results.violations,
                    `Axe violations in ${theme} with row ${row} active:\n${JSON.stringify(results.violations, null, 2)}`
                ).toEqual([]);
            }
        }
    });

    test("prevents font-family/size drift and enforces single h1 across routes", async ({
        page,
    }) => {
        for (const { path, hasProse } of ROUTE_OUTLINE_CASES) {
            await page.goto(path);

            const metrics = await page.evaluate((checkProse) => {
                const h1Count = document.querySelectorAll("h1").length;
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
                        PROSE_FONT_SIZE_PX
                    );
                }
                if (metrics.proseParagraphMaxSize !== null) {
                    expect(metrics.proseParagraphMaxSize).toBe(
                        PROSE_FONT_SIZE_PX
                    );
                }
                if (metrics.proseListMaxSize !== null) {
                    expect(metrics.proseListMaxSize).toBe(PROSE_FONT_SIZE_PX);
                }
            }
        }

        await page.goto("/components");
        await page.getByRole("tab", { name: /Blog/i }).click();
        expect(await page.locator("h1").count()).toBe(1);
    });

    test("drops the top margin of the first block in an article", async ({
        page,
    }) => {
        for (const path of [
            "/practice/three-integer-sum",
            "/projects/hamadeh-dev/case-study",
        ]) {
            await page.goto(path);
            const firstBlock = page
                .locator(".prose-content > :first-child")
                .first();

            await expect(firstBlock).toHaveCSS("margin-top", "0px");
        }
    });

    test("keeps the table of contents focus ring at 3:1 or more in light mode", async ({
        page,
        isMobile,
    }) => {
        await page.addInitScript(() =>
            localStorage.setItem("hamadeh-theme", "light")
        );

        for (const path of [
            "/blog/parse-dont-validate-illegal-states",
            "/practice/three-integer-sum",
        ]) {
            await page.goto(path);
            // Arrive by keyboard, so that :focus-visible applies.
            if (isMobile) {
                await page.locator("summary").focus();
                await page.keyboard.press("Enter");
            } else {
                await page
                    .getByRole("navigation", { name: "On this page" })
                    .getByRole("link")
                    .first()
                    .focus();
            }
            await page.keyboard.press("Tab");

            const ratio = await measureFocusRingContrast(page);

            expect(ratio, `Focus ring on ${path}`).toBeGreaterThanOrEqual(3);

            if (!isMobile) {
                await page.keyboard.press("Shift+Tab");
                await expect(page.locator(":focus")).toHaveAttribute(
                    "aria-current",
                    "location"
                );
                const activeRatio = await measureFocusRingContrast(page);

                expect(activeRatio).toBeGreaterThanOrEqual(3);
            }
        }
    });

    test("keeps the topic filter focus ring at 3:1 or more in light mode", async ({
        page,
    }) => {
        await page.addInitScript(() =>
            localStorage.setItem("hamadeh-theme", "light")
        );

        for (const path of ["/blog", "/practice"]) {
            await page.goto(path);
            await page
                .getByRole("navigation", { name: "Filter by topic" })
                .getByRole("link")
                .first()
                .focus();
            await page.keyboard.press("Tab");

            const ratio = await measureFocusRingContrast(page);

            expect(ratio, `Focus ring on ${path}`).toBeGreaterThanOrEqual(3);
        }
    });

    test("highlights the current section without moving the other items", async ({
        page,
        isMobile,
    }) => {
        test.skip(isMobile, "The sidebar is desktop only");

        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto("/blog/parse-dont-validate-illegal-states");
        const links = page
            .getByRole("navigation", { name: "On this page" })
            .getByRole("link");
        const target = links.nth(3);
        await expect(target).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
        await expect(target).toHaveCSS("transition-property", "none");
        const heightsBefore = await links.evaluateAll((elements) =>
            elements.map((element) => element.getBoundingClientRect().height)
        );

        await target.click();

        await expect(target).toHaveAttribute("aria-current", "location");
        await expect(target).not.toHaveCSS(
            "background-color",
            "rgba(0, 0, 0, 0)"
        );
        const heightsAfter = await links.evaluateAll((elements) =>
            elements.map((element) => element.getBoundingClientRect().height)
        );
        expect(heightsAfter).toEqual(heightsBefore);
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
