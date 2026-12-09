import { assertNoHorizontalOverflow, expect, test } from "./fixtures";

test.describe("Homepage", () => {
    test("renders hero, recent writing, recent problems, and has no horizontal overflow", async ({
        page,
    }) => {
        await page.goto("/");

        await expect(
            page.getByRole("heading", { level: 1, name: /Hi! I'm Masom/i })
        ).toBeVisible();
        await expect(
            page.getByRole("heading", { level: 2, name: "Featured Projects" })
        ).toBeVisible();
        await expect(
            page.getByRole("heading", {
                level: 3,
                name: "stellar-ds",
                exact: true,
            })
        ).toBeVisible();
        await expect(
            page.getByRole("heading", {
                level: 3,
                name: "stellar-time",
                exact: true,
            })
        ).toBeVisible();
        await expect(
            page.getByRole("heading", { level: 2, name: "Recent Writing" })
        ).toBeVisible();
        await expect(
            page.getByRole("heading", {
                level: 2,
                name: "Recent Coding Practice",
            })
        ).toBeVisible();

        const blogCards = page.locator('a[href^="/blog/"]');
        const practiceCards = page.locator('a[href^="/practice/"]');
        expect(await blogCards.count()).toBeGreaterThan(0);
        expect(await practiceCards.count()).toBeGreaterThan(0);

        await assertNoHorizontalOverflow(page);
    });

    test("primary CTA links navigate cleanly to blog, practice, and about", async ({
        page,
    }) => {
        await page.goto("/");

        await page.getByRole("link", { name: "Read the blog" }).click();
        await expect(page).toHaveURL(/\/blog$/);
        await expect(
            page.getByRole("heading", { level: 1, name: "Blog" })
        ).toBeVisible();

        await page.goto("/");
        await page
            .locator("main")
            .getByRole("link", { name: "Coding Practice" })
            .click();
        await expect(page).toHaveURL(/\/practice$/);
        await expect(
            page.getByRole("heading", { level: 1, name: "Coding Practice" })
        ).toBeVisible();

        await page.goto("/");
        await page.getByRole("link", { name: "Learn more about me" }).click();
        await expect(page).toHaveURL(/\/about$/);
        await expect(
            page.getByRole("heading", { level: 1, name: "About Me" })
        ).toBeVisible();
    });

    test("highlights active desktop header nav link across routes", async ({
        page,
        isMobile,
    }) => {
        test.skip(isMobile, "Desktop header nav check");

        const nav = page.locator("header nav");
        for (const [route, label] of [
            ["/projects", "Projects"],
            ["/projects/stellar-ds", "Projects"],
            ["/projects/stellar-time", "Projects"],
            ["/blog", "Blog"],
            ["/practice", "Coding Practice"],
            ["/components", "Components"],
            ["/about", "About"],
        ] as const) {
            await page.goto(route);
            await expect(
                nav.getByRole("link", { name: label, exact: true })
            ).toHaveAttribute("aria-current", "page");
        }
    });
});
