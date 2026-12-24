import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

/** Records how many card titles carry the shared name as each transition starts. */
async function recordTransitions(page: Page): Promise<() => Promise<number[]>> {
    await page.addInitScript(() => {
        const names: number[] = [];
        const start = document.startViewTransition.bind(document);
        document.startViewTransition = (options) => {
            names.push(document.querySelectorAll(".vt-post-title").length);
            return start(options);
        };
        Object.assign(window, { transitionNames: names });
    });

    return () =>
        page.evaluate(
            () =>
                (window as unknown as { transitionNames: number[] })
                    .transitionNames
        );
}

test.describe("Page transitions", () => {
    test("name only the clicked card title", async ({ page }) => {
        const expected = [1];
        const transitions = await recordTransitions(page);
        await page.goto("/blog");
        await page.locator('a[href^="/blog/"]').first().click();
        await expect(page.locator("h1.vt-post-title")).toBeVisible();

        const result = await transitions();
        expect(result).toEqual(expected);
    });

    test("survive quick navigations without page errors", async ({ page }) => {
        await page.goto("/blog");
        await page.locator('a[href^="/blog/"]').first().click();
        await page.goBack();
        await page.goForward();
        await page.goBack();
        await expect(page).toHaveURL(/\/blog$/);
        await expect(
            page.getByRole("heading", { level: 1, name: "Blog" })
        ).toBeVisible();
    });

    test("leave search changes alone", async ({ page }) => {
        const expected: number[] = [];
        const transitions = await recordTransitions(page);
        await page.goto("/blog");
        const search = page.getByRole("combobox");
        await search.fill("circuit");
        await search.press("Enter");
        await expect(page).toHaveURL(/q=circuit/);

        const result = await transitions();
        expect(result).toEqual(expected);
    });

    test("stay off under reduced motion", async ({ page }) => {
        const expected: number[] = [];
        await page.emulateMedia({ reducedMotion: "reduce" });
        const transitions = await recordTransitions(page);
        await page.goto("/blog");
        await page.locator('a[href^="/blog/"]').first().click();
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

        const result = await transitions();
        expect(result).toEqual(expected);
    });
});
