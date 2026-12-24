import { assertNoHorizontalOverflow, expect, test } from "./fixtures";

test.describe("Blog listing and post pages", () => {
    test("filters posts by topic tag and syncs URL query param", async ({
        page,
    }) => {
        await page.goto("/blog");
        await assertNoHorizontalOverflow(page);

        const filterNav = page.getByRole("navigation", {
            name: "Filter by topic",
        });
        const firstTopic = filterNav.locator('a[href*="tag="]').first();
        await expect(firstTopic).toBeVisible();
        const href = await firstTopic.getAttribute("href");
        expect(href).toBeTruthy();

        await firstTopic.click();
        await expect(page).toHaveURL(/\?tag=/);
        await expect(firstTopic).toHaveAttribute("aria-current", "page");

        const postsSection = page.getByRole("region", { name: "Blog posts" });
        await expect(
            postsSection.locator('a[href^="/blog/"]').first()
        ).toBeVisible();
    });

    test("searches on commit by title and body copy, shows the empty state, and clears", async ({
        page,
    }) => {
        await page.goto("/blog");
        const searchInput = page.getByRole("combobox", {
            name: "Search all blog posts",
        });
        const results = page.getByRole("region", { name: "Blog posts" });

        // Typing opens suggestions but leaves the URL and grid alone
        await searchInput.fill("circuit");
        await expect(
            page.getByRole("option", { name: /Search all posts for/ })
        ).toBeVisible();
        await expect(page).toHaveURL(/\/blog$/);
        await expect(results.getByText(/All posts ·/i)).toBeVisible();

        await searchInput.press("Enter");
        await expect(page).toHaveURL(/\?q=circuit/);
        await expect(page.getByRole("listbox")).toBeHidden();
        await expect(
            results.getByText(/All posts matching "circuit"/i)
        ).toBeVisible();

        // Back returns from a search
        await page.goBack();
        await expect(page).toHaveURL(/\/blog$/);
        await expect(searchInput).toHaveValue("");

        // Body-copy search
        await searchInput.fill("exponential backoff");
        await searchInput.press("Enter");
        await expect(
            results.getByText(/All posts matching "exponential backoff"/i)
        ).toBeVisible();
        await expect(
            results.locator(
                'a[href="/blog/timeouts-rate-limits-and-circuit-breakers"]'
            )
        ).toBeVisible();

        // Empty state + Clear search button
        await searchInput.fill("zzzxxyynonexistentquery999");
        await searchInput.press("Enter");
        await expect(page.getByText(/No posts match/i)).toBeVisible();
        await results.getByRole("button", { name: "Clear search" }).click();
        await expect(page).toHaveURL(/\/blog$/);
        await expect(searchInput).toHaveValue("");
        await expect(results.getByText(/All posts ·/i)).toBeVisible();
    });

    test("suggestions open a post or apply a topic, by pointer and keyboard", async ({
        page,
    }) => {
        await page.goto("/blog");
        const searchInput = page.getByRole("combobox", {
            name: "Search all blog posts",
        });

        await searchInput.fill("parse, don");
        await page.getByRole("option", { name: /Parse, Don/ }).click();
        await expect(page).toHaveURL(
            /\/blog\/parse-dont-validate-illegal-states$/
        );

        await page.goto("/blog");
        await searchInput.fill("typescript");
        await expect(searchInput).not.toHaveAttribute("aria-activedescendant");
        await searchInput.press("ArrowDown");
        const topic = page.getByRole("option", { name: /TypeScript Topic/ });
        await expect(topic).toHaveAttribute("aria-selected", "true");
        await expect(searchInput).toHaveAttribute(
            "aria-activedescendant",
            (await topic.getAttribute("id")) ?? ""
        );
        await searchInput.press("Enter");
        await expect(page).toHaveURL(/\?tag=typescript$/);
        await expect(searchInput).toHaveValue("");
    });

    test("ignores keys that belong to an IME composition", async ({ page }) => {
        await page.goto("/blog");
        const searchInput = page.getByRole("combobox", {
            name: "Search all blog posts",
        });
        await searchInput.fill("circuit");

        for (const init of [{ isComposing: true }, { keyCode: 229 }]) {
            for (const key of ["ArrowDown", "Enter", "Escape"]) {
                await searchInput.dispatchEvent("keydown", { key, ...init });
            }
        }

        await expect(page.getByRole("listbox")).toBeVisible();
        await expect(searchInput).not.toHaveAttribute("aria-activedescendant");
        await expect(page).toHaveURL(/\/blog$/);
    });

    test("keeps searching while a failed index load is retried", async ({
        page,
    }) => {
        const retry = Promise.withResolvers<void>();
        let requests = 0;
        await page.route("**/blog/search-index.json", async (route) => {
            requests += 1;
            if (requests === 1) {
                await route.fulfill({ status: 200, body: "not json" });
                return;
            }
            await retry.promise;
            await route.continue();
        });
        await page.goto("/blog", { waitUntil: "networkidle" });
        const searchInput = page.getByRole("combobox", {
            name: "Search all blog posts",
        });
        const results = page.getByRole("region", { name: "Blog posts" });

        const failedPreload = page.waitForResponse("**/blog/search-index.json");
        await searchInput.focus();
        await (await failedPreload).finished();

        await searchInput.fill("exponential backoff");
        await searchInput.press("Enter");
        await expect(page).toHaveURL(/\?q=exponential/);
        await expect(results.getByText("Searching posts...")).toBeVisible();
        await expect(results.getByText(/No posts match/i)).toBeHidden();

        retry.resolve();
        await expect(
            results.locator(
                'a[href="/blog/timeouts-rate-limits-and-circuit-breakers"]'
            )
        ).toBeVisible();
    });

    test("resets the highlighted row on Back and refocuses after Clear", async ({
        page,
    }) => {
        await page.goto("/blog");
        const searchInput = page.getByRole("combobox", {
            name: "Search all blog posts",
        });
        const results = page.getByRole("region", { name: "Blog posts" });

        for (const query of ["circuit", "cache"]) {
            await searchInput.fill(query);
            await searchInput.press("Enter");
            await expect(page).toHaveURL(new RegExp(`q=${query}`));
        }
        await searchInput.press("ArrowDown");
        await searchInput.press("ArrowDown");
        await expect(searchInput).toHaveAttribute("aria-activedescendant");
        await page.goBack();
        await expect(searchInput).toHaveValue("circuit");
        await expect(searchInput).not.toHaveAttribute("aria-activedescendant");

        await page.getByRole("button", { name: "Clear search" }).click();
        await expect(searchInput).toHaveValue("");
        await expect(searchInput).toBeFocused();

        await searchInput.fill("zzzxxyynonexistentquery999");
        await searchInput.press("Enter");
        await results.getByRole("button", { name: "Clear search" }).click();
        await expect(searchInput).toBeFocused();
    });

    test("supports pagination across blog pages", async ({ page }) => {
        await page.goto("/blog");

        const pagination = page.getByRole("navigation", { name: "Pagination" });
        await expect(pagination).toBeVisible();

        await pagination.getByRole("link", { name: "Next" }).click();
        await expect(page).toHaveURL(/\?page=2/);
        await expect(
            pagination.getByRole("link", { name: "2", exact: true })
        ).toHaveAttribute("aria-current", "page");

        await assertNoHorizontalOverflow(page);
    });

    test("renders blog post with series navigation, related posts, and heading anchor links", async ({
        page,
    }) => {
        // Multi-part SOLID series post has both Previous and Next links.
        await page.goto("/blog/solid-ocp-ai-era-part-2");

        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await assertNoHorizontalOverflow(page);

        // Heading anchor link updates URL hash
        const anchorLink = page
            .locator('article h2 a[href^="#"], article h3 a[href^="#"]')
            .first();
        const anchorHref = await anchorLink.getAttribute("href");
        expect(anchorHref).toMatch(/^#.+/);
        await anchorLink.click();
        await expect(page).toHaveURL(new RegExp(`${anchorHref}$`));

        // Related posts section
        const relatedSection = page.getByRole("region", {
            name: "Related posts",
        });
        await expect(relatedSection).toBeVisible();
        expect(
            await relatedSection.locator('a[href^="/blog/"]').count()
        ).toBeGreaterThan(0);

        // Series navigation (Previous and Next)
        const seriesNav = page.getByRole("navigation", {
            name: /series navigation/i,
        });
        await expect(seriesNav).toBeVisible();
        await expect(seriesNav.getByText("Previous")).toBeVisible();
        await expect(seriesNav.getByText("Next")).toBeVisible();

        await seriesNav.locator('a[href^="/blog/"]').last().click();
        await expect(page).toHaveURL(/\/blog\/solid-lsp-ai-era-part-3$/);
    });

    test("hydrates deep-linked ?q= URL, clears search when switching topic, and handles invalid query params", async ({
        page,
    }) => {
        // Cold load with ?q= hydrates input and filtered list
        await page.goto("/blog?q=circuit");
        const searchInput = page.getByRole("combobox", {
            name: "Search all blog posts",
        });
        await expect(searchInput).toHaveValue("circuit");
        await expect(
            page.getByText(/All posts matching "circuit"/i)
        ).toBeVisible();

        // Clicking a topic filter while searching switches to tag mode and clears search input
        const firstTopic = page
            .getByRole("navigation", { name: "Filter by topic" })
            .locator('a[href*="tag="]')
            .first();
        await firstTopic.click();
        await expect(page).toHaveURL(/\?tag=/);
        await expect(searchInput).toHaveValue("");

        // Invalid tag and out-of-range page gracefully fall back without crashing
        await page.goto("/blog?tag=does-not-exist&page=999");
        await expect(
            page.getByRole("heading", { level: 1, name: "Blog" })
        ).toBeVisible();
        await expect(page.locator('a[href^="/blog/"]').first()).toBeVisible();
    });
});
