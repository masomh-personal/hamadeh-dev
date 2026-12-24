import { assertNoHorizontalOverflow, expect, test } from "./fixtures";

test.describe("Coding Practice listing and detail pages", () => {
    test("filters coding practice entries by topic tag and syncs URL query param", async ({
        page,
    }) => {
        await page.goto("/practice");
        await assertNoHorizontalOverflow(page);

        const filterNav = page.getByRole("navigation", {
            name: "Filter by topic",
        });
        const tagLink = filterNav.locator('a[href*="tag="]').first();
        await tagLink.click();

        await expect(page).toHaveURL(/\?tag=/);
        await expect(tagLink).toHaveAttribute("aria-current", "page");

        const practiceSection = page.getByRole("region", {
            name: "Coding practice",
        });
        await expect(
            practiceSection.locator('a[href^="/practice/"]').first()
        ).toBeVisible();
    });

    test("searches on commit, opens suggestions, shows the empty state, and clears", async ({
        page,
    }) => {
        await page.goto("/practice");
        const searchInput = page.getByRole("combobox", {
            name: "Search all coding practice",
        });
        const results = page.getByRole("region", { name: "Coding practice" });

        await searchInput.fill("lru");
        await expect(page).toHaveURL(/\/practice$/);
        await searchInput.press("Enter");
        await expect(page).toHaveURL(/\?q=lru/);
        await expect(
            results.getByText(/All practice matching "lru"/i)
        ).toBeVisible();
        await expect(
            results.locator('a[href="/practice/lru-cache"]')
        ).toBeVisible();
        await page.goBack();
        await expect(page).toHaveURL(/\/practice$/);

        await searchInput.fill("zzzxxyynonexistentproblem999");
        await searchInput.press("Enter");
        await expect(page.getByText(/No entries match/i)).toBeVisible();
        await results.getByRole("button", { name: "Clear search" }).click();
        await expect(page).toHaveURL(/\/practice$/);
        await expect(searchInput).toHaveValue("");

        await searchInput.fill("lru cache");
        await page.getByRole("option", { name: /^LRU Cache/ }).click();
        await expect(page).toHaveURL(/\/practice\/lru-cache$/);
    });

    test("supports pagination when multiple coding practice pages exist", async ({
        page,
    }) => {
        await page.goto("/practice");

        const pagination = page.getByRole("navigation", { name: "Pagination" });
        if ((await pagination.count()) > 0) {
            await pagination.getByRole("link", { name: "Next" }).click();
            await expect(page).toHaveURL(/\?page=2/);
            await expect(
                pagination.getByRole("link", { name: "2", exact: true })
            ).toHaveAttribute("aria-current", "page");
        }

        await assertNoHorizontalOverflow(page);
    });

    test("renders coding practice detail page and copies solution code via CopyCodeButton", async ({
        page,
        context,
    }) => {
        await context.grantPermissions(["clipboard-read", "clipboard-write"]);
        await page.goto("/practice/lru-cache");

        await expect(
            page.getByRole("heading", { level: 1, name: /LRU Cache/i })
        ).toBeVisible();
        await expect(page.getByText("Time Complexity")).toBeVisible();
        await expect(page.getByText("Space Complexity")).toBeVisible();
        await assertNoHorizontalOverflow(page);

        const copyButton = page
            .getByRole("button", { name: "Copy code" })
            .first();
        await expect(copyButton).toBeVisible();
        await copyButton.click();

        await expect(
            page.getByRole("button", { name: "Copied" }).first()
        ).toBeVisible();
        await expect(
            page.locator('output[aria-live="polite"]').first()
        ).toHaveText("Code copied to clipboard");
    });

    test("hydrates deep-linked ?q= URL and gracefully handles invalid filter/page params", async ({
        page,
    }) => {
        await page.goto("/practice?q=lru");
        const searchInput = page.getByRole("combobox", {
            name: "Search all coding practice",
        });
        await expect(searchInput).toHaveValue("lru");
        await expect(
            page.locator('a[href="/practice/lru-cache"]')
        ).toBeVisible();

        await page.goto("/practice?tag=impossible&page=-1");
        await expect(
            page.getByRole("heading", { level: 1, name: "Coding Practice" })
        ).toBeVisible();
        await expect(
            page.locator('a[href^="/practice/"]').first()
        ).toBeVisible();
    });
});
