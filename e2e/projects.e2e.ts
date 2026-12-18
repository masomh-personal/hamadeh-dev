import { assertNoHorizontalOverflow, expect, test } from "./fixtures";

test.describe("Projects hub and stellar library showcases", () => {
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

    test("opens the stellar-ds case study and links to the cache demo", async ({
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
        await page.getByRole("link", { name: "Try the cache demo" }).click();
        await expect(page).toHaveURL(/\/projects\/stellar-ds$/);
        await expect(page.getByRole("tabpanel")).toContainText("LRUCache");
    });

    test("opens the stellar-time case study and reproduces the repeated hour", async ({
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
        await page.getByRole("link", { name: "Try the DST demo" }).click();
        await page.getByRole("button", { name: "Fall-Back Fold" }).click();
        await expect(page.getByRole("tabpanel")).toContainText("ambiguous");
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

        await page
            .getByRole("link", { name: "Interactive Showcase" })
            .first()
            .click();
        await expect(page).toHaveURL(/\/projects\/stellar-ds$/);
        await expect(
            page.getByRole("heading", { level: 1, name: "stellar-ds" })
        ).toBeVisible();
    });

    test("renders /projects/stellar-ds with slim header, 5 flagship demos, and searchable 27-structure catalog", async ({
        page,
    }) => {
        await page.goto("/projects/stellar-ds");

        await expect(
            page.getByRole("heading", { level: 1, name: "stellar-ds" })
        ).toBeVisible();

        // Flagship demo 1: Cache Eviction
        await expect(
            page.getByRole("heading", {
                level: 3,
                name: "LRUCache vs LFUCache",
            })
        ).toBeVisible();
        await page
            .getByRole("button", { name: /Run Scan Pollution Demo/i })
            .click();
        await expect(page.getByText(/LFU kept "user:ada" hot/i)).toBeVisible();

        // Flagship demo 2: Graph v2 (A* + Kruskal MST + Topo)
        await page.getByRole("tab", { name: "Graph v2" }).click();
        await expect(
            page.getByRole("heading", { level: 3, name: "Graph Algorithms" })
        ).toBeVisible();
        await page.getByRole("button", { name: "Kruskal MST (v2)" }).click();
        await expect(
            page.getByText(/minimumSpanningTree\(undirected\):/i)
        ).toBeVisible();

        // Flagship demo 3: Prefix Routing (v2 RadixTree)
        await page.getByRole("tab", { name: "Prefix Routing" }).click();
        await expect(
            page.getByRole("heading", { level: 3, name: "RadixTree" })
        ).toBeVisible();
        await expect(
            page.getByText(/\/api\/v2\/users -> users-v2/)
        ).toBeVisible();

        // Flagship demo 4: Interval Tree (v2)
        await page.getByRole("tab", { name: "Interval Tree" }).click();
        await expect(
            page.getByRole("heading", { level: 3, name: "IntervalTree" })
        ).toBeVisible();

        // Flagship demo 5: Probabilistic (v2 CountMinSketch + BloomFilter)
        await page.getByRole("tab", { name: "Probabilistic" }).click();
        await expect(
            page.getByRole("heading", {
                level: 3,
                name: "CountMinSketch & BloomFilter",
            })
        ).toBeVisible();

        // Searchable & expandable API Catalog
        await expect(
            page.getByRole("heading", { level: 2, name: "API Catalog" })
        ).toBeVisible();
        const filterInput = page.getByRole("searchbox", {
            name: /Filter structures/i,
        });
        await filterInput.fill("BiMap");
        await expect(page.getByText("stellar-ds/bi-map")).toBeVisible();
        await expect(page.getByText("stellar-ds/lru-cache")).toHaveCount(0);
        await page.getByRole("button", { name: /BiMap/i }).click();
        await expect(page.getByText(/When to use it/i)).toBeVisible();

        await assertNoHorizontalOverflow(page);
    });

    test("renders /projects/stellar-time with slim header, 5 flagship demos, and searchable 12-subpath catalog", async ({
        page,
    }) => {
        await page.goto("/projects/stellar-time");

        await expect(
            page.getByRole("heading", { level: 1, name: "stellar-time" })
        ).toBeVisible();

        // Flagship demo 1: DST Traps
        await expect(
            page.getByRole("heading", {
                level: 3,
                name: "DST Wall-Clock Classification",
            })
        ).toBeVisible();
        await expect(
            page.getByText('status: "skipped"', { exact: true })
        ).toBeVisible();

        await page.getByRole("button", { name: /Fall-Back Fold/i }).click();
        await expect(page.getByText('status: "ambiguous"')).toBeVisible();

        // Flagship demo 2: Free-Busy & v2 eachInterval
        await page.getByRole("tab", { name: "Free-Busy" }).click();
        await expect(
            page.getByText(/subtractAll\(work, booked\)/i)
        ).toBeVisible();
        await expect(page.getByText(/2026-02-28 → 2026-03-31/)).toBeVisible();

        // Flagship demo 3: Business SLA (v2 subtractBusinessHours & nextWorkingTime)
        await page.getByRole("tab", { name: "Business SLA" }).click();
        await expect(page.getByText(/SLA Due/i)).toBeVisible();
        await expect(page.getByText(/v2 subtractBusinessHours/i)).toBeVisible();

        // Flagship demo 4: RRULE & Cron (v2 Vixie AND)
        await page.getByRole("tab", { name: "RRULE & Cron" }).click();
        await expect(page.getByText(/toRRule\(rule\):/i)).toBeVisible();

        // Flagship demo 5: Format & Calendar (strict parse + v2 localeWeekSettings + formatCalendarRelative)
        await page.getByRole("tab", { name: "Format & Calendar" }).click();
        await expect(page.getByText(/Rejected with RangeError/i)).toBeVisible();
        await expect(page.getByText(/FY2027 Q1/i).first()).toBeVisible();

        // Searchable API Catalog
        const filterInput = page.getByRole("searchbox", {
            name: /Filter modules/i,
        });
        await filterInput.fill("probe");
        await expect(page.getByText("stellar-time/probe")).toBeVisible();
        await expect(page.getByText("stellar-time/cron")).toHaveCount(0);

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
