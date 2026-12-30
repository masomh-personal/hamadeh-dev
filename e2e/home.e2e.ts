import { assertNoHorizontalOverflow, expect, test } from "./fixtures";

test.describe("Homepage", () => {
    test("renders hero, featured projects, featured writing, recent practice, and has no horizontal overflow", async ({
        page,
    }) => {
        await page.goto("/");

        await expect(
            page.getByRole("heading", { level: 1, name: /Hi, I'm Masom/i })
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
            page.getByRole("heading", { level: 2, name: "Featured Writing" })
        ).toBeVisible();
        await expect(
            page.getByRole("heading", {
                level: 2,
                name: /^(Recent )?Coding Practice$/,
            })
        ).toBeVisible();

        const blogLinks = page.locator('main a[href^="/blog/"]');
        const practiceLinks = page.locator('a[href^="/practice/"]');
        await expect(blogLinks).toHaveCount(3);
        const featuredPaths = await blogLinks.evaluateAll((links) =>
            links.map((link) => link.getAttribute("href"))
        );
        expect(featuredPaths).toEqual([
            "/blog/system-architecture-in-the-age-of-ai",
            "/blog/parse-dont-validate-illegal-states",
            "/blog/engineers-are-problem-solvers-not-just-coders",
        ]);
        expect(await practiceLinks.count()).toBeGreaterThan(0);

        await assertNoHorizontalOverflow(page);
    });

    test("fits the narrowest phone and desktop navigation widths", async ({
        page,
        isMobile,
    }) => {
        await page.setViewportSize({
            width: isMobile ? 320 : 896,
            height: 800,
        });
        await page.goto("/");
        await page.evaluate(() => document.fonts.ready);
        await assertNoHorizontalOverflow(page);
    });

    test("opens the site case study from the footer", async ({ page }) => {
        await page.goto("/");
        await page
            .getByRole("contentinfo")
            .getByRole("link", { name: "How this site is built" })
            .click();
        await expect(page).toHaveURL(/\/projects\/hamadeh-dev\/case-study$/);
        await expect(
            page.getByRole("heading", {
                level: 1,
                name: "How I built hamadeh.dev",
            })
        ).toBeVisible();
    });

    test("featured projects copy the bare install command by keyboard", async ({
        page,
        context,
    }) => {
        await context.grantPermissions(["clipboard-read", "clipboard-write"]);
        await page.goto("/");
        for (const name of ["stellar-ds", "stellar-time"]) {
            const copy = page.getByRole("button", {
                name: `Copy install command for ${name}`,
            });
            await expect(
                page.getByText(`$ bun add ${name}`, { exact: true })
            ).toBeVisible();
            await copy.press("Enter");
            await expect(
                page.getByRole("button", { name: `Copied bun add ${name}` })
            ).toBeVisible();
            const command = await page.evaluate(() =>
                navigator.clipboard.readText()
            );
            expect(command).toBe(`bun add ${name}`);
        }
    });

    test("project cards say why each library exists and what it is for", async ({
        page,
    }) => {
        await page.goto("/");

        const card = page
            .getByRole("article")
            .filter({ has: page.getByRole("heading", { name: "stellar-ds" }) });
        await expect(card).toContainText("Java's Collections Framework");
        await expect(card).toContainText("Spotting overlapping bookings");
    });

    test("an empty part of a project card opens its page, but Copy does not", async ({
        page,
        context,
    }) => {
        await context.grantPermissions(["clipboard-read", "clipboard-write"]);
        await page.goto("/");

        await page
            .getByRole("button", {
                name: "Copy install command for stellar-ds",
            })
            .click();
        await expect(
            page.getByRole("button", { name: "Copied bun add stellar-ds" })
        ).toBeVisible();
        await expect(page).toHaveURL(/\/$/);

        const card = page
            .getByRole("article")
            .filter({ has: page.getByRole("heading", { name: "stellar-ds" }) });
        // The card's padding holds no content of its own.
        await card.click({ position: { x: 8, y: 8 } });
        await expect(page).toHaveURL(/\/projects\/stellar-ds$/);
    });

    test("primary CTA links navigate cleanly to projects and about", async ({
        page,
    }) => {
        await page.goto("/");

        await page.getByRole("link", { name: "Explore Projects" }).click();
        await expect(page).toHaveURL(/\/projects$/);
        await expect(
            page.getByRole("heading", { level: 1, name: "Projects" })
        ).toBeVisible();

        await page.goto("/");
        await page
            .locator("main")
            .getByRole("link", { name: "About Me", exact: true })
            .click();
        await expect(page).toHaveURL(/\/about$/);
        await expect(
            page.getByRole("heading", { level: 1, name: "About Me" })
        ).toBeVisible();

        await page.goto("/");
        // The section rises 16px as it scrolls in. Scroll first, so the click
        // is aimed at where the link comes to rest.
        const aboutLink = page.getByRole("link", { name: "More about me" });
        await aboutLink.scrollIntoViewIfNeeded();
        await aboutLink.click();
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
            ["/components", "Components"],
            ["/blog", "Blog"],
            ["/practice", "Practice"],
            ["/about", "About"],
        ] as const) {
            await page.goto(route);
            await expect(
                nav.getByRole("link", { name: label, exact: true })
            ).toHaveAttribute("aria-current", "page");
        }
    });
});
