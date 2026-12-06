import { assertNoHorizontalOverflow, expect, test } from "./fixtures";

test.describe("Projects hub and stellar-ds showcase", () => {
    test("renders /projects hub with stellar-ds active card and Temporal teaser", async ({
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
            page.getByRole("heading", {
                level: 2,
                name: "Up Next / In Progress",
            })
        ).toBeVisible();
        await expect(
            page.getByRole("heading", {
                level: 3,
                name: "Temporal Date Library",
            })
        ).toBeVisible();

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
});
