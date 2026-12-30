import { assertNoHorizontalOverflow, expect, test } from "./fixtures";

const LIBRARY_PAGES = [
    {
        name: "stellar-ds",
        pitch: "The data structures JavaScript doesn't ship. Typed, with zero dependencies.",
        uses: [
            "Keeping a cache from growing forever",
            "Always running the most urgent job first",
            "Finding everything that starts with what someone typed",
            "Spotting overlapping bookings",
        ],
        examples: [
            "new LRUCache",
            "new PriorityQueue",
            "new RadixTree",
            "new IntervalMultiMap",
        ],
    },
    {
        name: "stellar-time",
        pitch: "Appointment slots, business deadlines and recurring schedules, built on Temporal.",
        uses: [
            "Finding a time everyone is free, across time zones",
            "Promising a reply within four business hours",
            "Running recurring meetings and cron jobs",
            "Handling the hour that happens twice when clocks change",
        ],
        examples: [
            "eachAvailableSlot",
            "addBusinessHours",
            "parseRecurrenceSet",
            "classifyWallTime",
        ],
    },
];

test.describe("Projects hub and stellar library pages", () => {
    test("finds the site case study and searches for Temporal from it", async ({
        page,
    }) => {
        await page.goto("/projects");
        await page.getByRole("link", { name: "Read the case study" }).click();
        await expect(page).toHaveURL(/\/projects\/hamadeh-dev\/case-study$/);
        await expect(
            page.getByRole("heading", {
                level: 1,
                name: "How I built hamadeh.dev",
            })
        ).toBeVisible();
        await assertNoHorizontalOverflow(page);
        await page.getByRole("button", { name: "Search site" }).click();
        await page
            .getByRole("combobox", { name: "Search site" })
            .fill("temporal");
        await expect(
            page.getByRole("option", { name: /stellar-time/i }).first()
        ).toBeVisible();
    });

    test("opens the stellar-ds case study and links to the examples", async ({
        page,
    }) => {
        await page.goto("/projects");
        await page
            .getByRole("article")
            .filter({ has: page.getByRole("heading", { name: "stellar-ds" }) })
            .getByRole("link", { name: "Case Study" })
            .click();
        await expect(page).toHaveURL(/\/projects\/stellar-ds\/case-study$/);
        await expect(
            page.getByRole("heading", { name: "Why I built stellar-ds" })
        ).toBeVisible();
        await assertNoHorizontalOverflow(page);
        await page.getByRole("link", { name: "See examples" }).click();
        await expect(page).toHaveURL(/\/projects\/stellar-ds$/);
        await expect(page.getByRole("main")).toContainText("LRUCache");
    });

    test("opens the stellar-time case study and links to the examples", async ({
        page,
    }) => {
        await page.goto("/projects");
        await page
            .getByRole("article")
            .filter({
                has: page.getByRole("heading", { name: "stellar-time" }),
            })
            .getByRole("link", { name: "Case Study" })
            .click();
        await expect(page).toHaveURL(/\/projects\/stellar-time\/case-study$/);
        await expect(
            page.getByRole("heading", { name: "Why I built stellar-time" })
        ).toBeVisible();
        await assertNoHorizontalOverflow(page);
        await page.getByRole("link", { name: "See examples" }).click();
        await expect(page).toHaveURL(/\/projects\/stellar-time$/);
        await expect(page.getByRole("main")).toContainText("addBusinessHours");
    });

    test("shows each library's own logo on its page", async ({ page }) => {
        for (const name of ["stellar-ds", "stellar-time"]) {
            await page.goto(`/projects/${name}`);
            const logo = page.locator(`h1 img[src="/branding/${name}.svg"]`);

            await expect(logo).toBeVisible();
            await expect(logo).not.toHaveJSProperty("naturalWidth", 0);
        }
    });

    test("renders /projects hub with both stellar-ds and stellar-time active cards", async ({
        page,
    }) => {
        await page.goto("/projects");

        await expect(
            page.getByRole("heading", { level: 1, name: "Projects" })
        ).toBeVisible();
        await expect(
            page.getByRole("heading", { level: 2, name: "Active Projects" })
        ).toBeVisible();
        await expect(
            page.getByRole("heading", { level: 3, name: "stellar-ds" })
        ).toBeVisible();
        await expect(
            page.getByRole("heading", { level: 3, name: "stellar-time" })
        ).toBeVisible();
        await expect(
            page.getByRole("heading", {
                level: 2,
                name: "Up Next / In Progress",
            })
        ).toHaveCount(0);

        const main = page.getByRole("main");
        await expect(
            main.getByRole("link", { name: "Email me" })
        ).toHaveAttribute("href", /^mailto:/);
        await expect(
            main.getByRole("link", { name: "Find me on GitHub" })
        ).toHaveAttribute("href", "https://github.com/masomh-personal");

        await assertNoHorizontalOverflow(page);

        await page.getByRole("link", { name: "Learn more" }).first().click();
        await expect(page).toHaveURL(/\/projects\/stellar-ds$/);
        await expect(
            page.getByRole("heading", { level: 1, name: "stellar-ds" })
        ).toBeVisible();
    });

    test("shows a copyable code sample on each /projects card", async ({
        page,
        context,
    }) => {
        await context.grantPermissions(["clipboard-read", "clipboard-write"]);
        await page.goto("/projects");

        for (const [name, text] of [
            ["stellar-ds", "new LRUCache"],
            ["stellar-time", "classifyWallTime"],
        ] as const) {
            const card = page.getByRole("article").filter({
                has: page.getByRole("heading", { name }),
            });
            await expect(card.locator("pre")).toContainText(text);
            // The card link covers the card, so the button must sit above it.
            await card.getByRole("button", { name: "Copy code" }).click();
            await expect(
                card.getByRole("button", { name: "Copied", exact: true })
            ).toBeVisible();
            await expect(page).toHaveURL(/\/projects$/);
        }
        await assertNoHorizontalOverflow(page);
    });

    test("wraps the card code samples from 320px to 1440px", async ({
        page,
    }) => {
        await page.goto("/projects");
        const samples = page.locator("article pre code");
        await expect(samples).toHaveCount(2);

        for (const width of [320, 390, 640, 1024, 1280, 1440]) {
            await page.setViewportSize({ width, height: 900 });
            const hiddenWidths = await samples.evaluateAll((elements) =>
                elements.map(
                    (element) => element.scrollWidth - element.clientWidth
                )
            );

            expect(hiddenWidths, `Sideways scroll at ${width}px`).toEqual([
                0, 0,
            ]);
            await assertNoHorizontalOverflow(page);

            const overflowingLinks = await page
                .getByRole("article")
                .getByRole("link", { name: "GitHub" })
                .evaluateAll((links) =>
                    links.map((link) => {
                        const row = link.parentElement;
                        return row ? row.scrollWidth - row.clientWidth : 0;
                    })
                );
            expect(overflowingLinks, `Link rows at ${width}px`).toEqual([0, 0]);
        }
    });

    for (const library of LIBRARY_PAGES) {
        test(`renders /projects/${library.name} with its copy, examples and links`, async ({
            page,
        }) => {
            await page.goto(`/projects/${library.name}`);
            const main = page.getByRole("main");

            await expect(
                main.getByRole("heading", { level: 1, name: library.name })
            ).toBeVisible();
            await expect(main.getByText(library.pitch)).toBeVisible();
            for (const name of ["What it's for", "Why I made it", "Try it"]) {
                await expect(
                    main.getByRole("heading", { level: 2, name })
                ).toBeVisible();
            }
            await expect(main.getByRole("heading", { level: 3 })).toHaveText(
                library.uses
            );

            const examples = main.locator("pre");
            await expect(examples).toHaveCount(library.examples.length);
            for (const [index, text] of library.examples.entries()) {
                await expect(examples.nth(index)).toContainText(text);
            }

            const docsUrl = `https://${library.name}.hamadeh.dev`;
            await expect(
                main.getByRole("link", { name: "Docs", exact: true })
            ).toHaveAttribute("href", docsUrl);
            await expect(
                main.getByRole("link", { name: `${library.name} docs` })
            ).toHaveAttribute("href", docsUrl);
            await expect(
                main.getByRole("link", { name: "GitHub" })
            ).toHaveAttribute(
                "href",
                `https://github.com/masomh-personal/${library.name}`
            );
            await expect(
                main.getByRole("link", { name: "npm" })
            ).toHaveAttribute(
                "href",
                `https://www.npmjs.com/package/${library.name}`
            );
            await expect(
                main.getByRole("link", { name: "Read the full story" })
            ).toHaveAttribute("href", `/projects/${library.name}/case-study`);
            await expect(main.getByRole("tablist")).toHaveCount(0);

            await assertNoHorizontalOverflow(page);
        });
    }

    test("switches between stellar-ds and stellar-time in blog SidebarProjectPromo", async ({
        page,
        isMobile,
    }) => {
        test.skip(isMobile, "Desktop sticky sidebar promo check");

        await page.goto("/blog/building-stellar-time-temporal-typescript");

        const promo = page.getByRole("complementary", {
            name: "Featured open-source libraries",
        });
        await expect(promo).toBeVisible();
        await expect(
            promo.getByRole("tab", { name: "stellar-ds" })
        ).toHaveAttribute("aria-selected", "true");
        await expect(promo.getByText("bun add stellar-ds")).toBeVisible();

        await promo.getByRole("tab", { name: "stellar-time" }).click();
        await expect(
            promo.getByRole("tab", { name: "stellar-time" })
        ).toHaveAttribute("aria-selected", "true");
        await expect(promo.getByText("bun add stellar-time")).toBeVisible();
    });
});
