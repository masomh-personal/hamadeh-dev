import { assertNoHorizontalOverflow, expect, test } from "./fixtures";

test.describe("Projects hub and stellar library showcases", () => {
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

        await assertNoHorizontalOverflow(page);

        await page
            .getByRole("link", { name: "Interactive Showcase" })
            .first()
            .click();
        await expect(page).toHaveURL(/\/projects\/stellar-ds$/);
        await expect(
            page.getByRole("heading", { level: 1, name: "stellar-ds" })
        ).toBeVisible();
    });

    test("renders /projects/stellar-ds with all 18 structures and interactive workbenches", async ({
        page,
    }) => {
        await page.goto("/projects/stellar-ds");

        await expect(
            page.getByRole("heading", { level: 1, name: "stellar-ds" })
        ).toBeVisible();
        await expect(
            page.getByRole("heading", {
                level: 2,
                name: "All 18 Structures — Quick Jump",
            })
        ).toBeVisible();

        // Jump to LRUCache and run the scan pollution demo
        await page
            .getByRole("button", { name: /LRUCache/i })
            .first()
            .click();
        await expect(
            page.getByRole("heading", { level: 3, name: "LRUCache" })
        ).toBeVisible();
        await page
            .getByRole("button", { name: "Run Scan Pollution Demo" })
            .click();
        await expect(page.getByText(/LFU kept "user:ada" hot/i)).toBeVisible();

        // Jump to Graph and switch traversal algorithm
        await page
            .getByRole("button", { name: /^Graph\s/i })
            .first()
            .click();
        await expect(
            page.getByRole("heading", { level: 3, name: "Graph" })
        ).toBeVisible();
        await page.getByRole("button", { name: "Topological Sort" }).click();
        await expect(
            page.getByText(/topologicalSort\(graph\):/i)
        ).toBeVisible();

        // Jump to TrieMap and verify longestPrefixOf output
        await page
            .getByRole("button", { name: /TrieMap/i })
            .first()
            .click();
        await expect(
            page.getByRole("heading", { level: 3, name: "TrieMap" })
        ).toBeVisible();
        await expect(
            page.getByText(/\/api\/v1\/users -> users-v1/)
        ).toBeVisible();

        await assertNoHorizontalOverflow(page);
    });

    test("renders /projects/stellar-time with all 12 subpaths and interactive Temporal workbenches", async ({
        page,
    }) => {
        await page.goto("/projects/stellar-time");

        await expect(
            page.getByRole("heading", { level: 1, name: "stellar-time" })
        ).toBeVisible();
        await expect(
            page.getByRole("heading", {
                level: 2,
                name: "All 12 Subpath Exports — Quick Jump",
            })
        ).toBeVisible();

        // Wait for Temporal workbench initialization
        await expect(
            page.getByRole("heading", { level: 3, name: "Format" })
        ).toBeVisible();
        await expect(
            page.getByText("Thursday, October 15, 2026")
        ).toBeVisible();

        // Check Strict Parse rejection (2026-02-30 never silently rolls over)
        await page.getByRole("button", { name: "Strict Parse" }).click();
        await expect(page.getByText(/Rejected with RangeError/i)).toBeVisible();

        // Check Calendar & Fiscal monthGrid
        await page.getByRole("button", { name: "Calendar & Fiscal" }).click();
        await expect(page.getByText(/FY2027 Q1/i).first()).toBeVisible();

        // Jump to Timezone & DST and check spring-forward skipped classification
        await page
            .getByRole("button", { name: /Timezone & DST/i })
            .first()
            .click();
        await expect(
            page.getByRole("heading", { level: 3, name: "Timezone & DST" })
        ).toBeVisible();
        await expect(page.getByText('status: "skipped"')).toBeVisible();

        // Switch to Fall-Back Fold
        await page.getByRole("button", { name: /Fall-Back Fold/i }).click();
        await expect(page.getByText('status: "ambiguous"')).toBeVisible();

        // Jump to Intervals and verify free-busy subtractAll output
        await page
            .getByRole("button", { name: /Intervals/i })
            .first()
            .click();
        await expect(
            page.getByRole("heading", { level: 3, name: "Intervals" })
        ).toBeVisible();
        await expect(
            page.getByText(/subtractAll\(work, booked\)/i)
        ).toBeVisible();

        // Jump to Business & SLA and verify observed holiday skipping
        await page
            .getByRole("button", { name: /Business & SLA/i })
            .first()
            .click();
        await expect(
            page.getByRole("heading", { level: 3, name: "Business & SLA" })
        ).toBeVisible();
        await expect(page.getByText(/SLA Due:/i)).toBeVisible();

        // Jump to Recurrence (RRULE) and verify serialized rule
        await page
            .getByRole("button", { name: /Recurrence \(RRULE\)/i })
            .first()
            .click();
        await expect(
            page.getByRole("heading", { level: 3, name: "Recurrence (RRULE)" })
        ).toBeVisible();
        await expect(page.getByText(/toRRule\(rule\):/i)).toBeVisible();

        // Jump to Cron Schedules and verify next runs render
        await page
            .getByRole("button", { name: /Cron Schedules/i })
            .first()
            .click();
        await expect(
            page.getByRole("heading", { level: 3, name: "Cron Schedules" })
        ).toBeVisible();
        await expect(page.getByText(/Next 5 Runs/i)).toBeVisible();

        await assertNoHorizontalOverflow(page);
    });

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
