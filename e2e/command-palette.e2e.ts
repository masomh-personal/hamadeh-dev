import { assertNoHorizontalOverflow, expect, test } from "./fixtures";

test.describe("Command Palette (Cmd/Ctrl+K)", () => {
    test("opens via header trigger, searches via RadixTree, navigates with keyboard, and closes on Escape", async ({
        page,
    }) => {
        await page.goto("/");

        const searchTrigger = page.getByRole("button", { name: "Search site" });
        await searchTrigger.click();

        const dialog = page.getByRole("dialog", { name: "Command palette" });
        await expect(dialog).toBeVisible();
        await assertNoHorizontalOverflow(page);

        const combobox = dialog.getByRole("combobox", { name: "Search site" });
        await expect(combobox).toBeFocused();

        // Search for a project keyword
        await combobox.fill("temporal");
        const stellarTimeOption = dialog
            .getByRole("option", { name: /stellar-time/i })
            .first();
        await expect(stellarTimeOption).toBeVisible();

        // Close on Escape and verify focus returns to trigger
        await page.keyboard.press("Escape");
        await expect(dialog).toBeHidden();
        await expect(searchTrigger).toBeFocused();
    });

    test("opens via Ctrl+K, navigates to a problem with ArrowDown + Enter, and toggles theme", async ({
        page,
        isMobile,
    }) => {
        test.skip(isMobile, "Keyboard shortcut check targets desktop");

        await page.goto("/");

        const dialog = page.getByRole("dialog", { name: "Command palette" });
        // The prerendered page is visible before hydration adds the shortcut
        // listener, so an early key press is lost.
        await expect(async () => {
            if (!(await dialog.isVisible())) {
                await page.keyboard.press("Control+k");
            }
            await expect(dialog).toBeVisible({ timeout: 500 });
        }).toPass({ timeout: 5000 });

        const combobox = dialog.getByRole("combobox", { name: "Search site" });
        await combobox.fill("lru");
        await expect(
            dialog.getByRole("option", { name: /LRU Cache/i })
        ).toBeVisible();

        await page.keyboard.press("Enter");
        await expect(dialog).toBeHidden();
        await expect(page).toHaveURL(/\/practice\/lru-cache$/);

        // Open again via Ctrl+K and toggle theme via action
        const initialTheme = await page.evaluate(
            () => document.documentElement.dataset.theme ?? "dark"
        );
        await page.keyboard.press("Control+k");
        await expect(dialog).toBeVisible();
        await combobox.fill("toggle theme");
        await expect(
            dialog.getByRole("option", { name: /Toggle theme/i })
        ).toBeVisible();
        await page.keyboard.press("Enter");
        await expect(dialog).toBeHidden();

        const nextTheme = await page.evaluate(
            () => document.documentElement.dataset.theme ?? "dark"
        );
        expect(nextTheme).not.toBe(initialTheme);
    });

    test("works cleanly under prefers-reduced-motion", async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto("/");

        const searchTrigger = page.getByRole("button", { name: "Search site" });
        await searchTrigger.click();
        const dialog = page.getByRole("dialog", { name: "Command palette" });
        await expect(dialog).toBeVisible();
        await assertNoHorizontalOverflow(page);

        await page.keyboard.press("Escape");
        await expect(dialog).toBeHidden();
    });
});
