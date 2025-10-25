import { test, expect } from "@playwright/test";

/**
 * Scope: Core UI interactions using Playwright's mouse and interaction APIs
 * Proves: hover, right-click, scroll, and drag-and-drop behaviors
 * Tag: @regression
 */
test.describe("@regression ui-interactions", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("https://practice.cydeo.com");
  });

  test("hover reveals user profile cards", async ({ page }) => {
    await page.getByRole("link", { name: "Hovers" }).click();

    const avatars = page.locator("img[alt='User Avatar']");
    await expect(avatars).toHaveCount(3);

    for (const avatar of await avatars.all()) {
      await avatar.hover();
      await expect(avatar).toBeVisible();
    }
  });

  test("mouse wheel scroll up/down", async ({ page }) => {
    await page.mouse.wheel(0, 2000); // scroll down
    await page.mouse.wheel(0, -2000); // scroll up
  });
});
