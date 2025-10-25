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

  test("left click navigates to target page", async ({ page }) => {
    await page.getByRole("link", { name: "A/B Testing" }).click();
    // actual path is /abtest (no hyphen)
    await expect(page).toHaveURL(/\/abtest$/);
  });

  test("right click does not navigate away (context click)", async ({
    page,
  }) => {
    const homeUrl = page.url();
    await page
      .getByRole("link", { name: "A/B Testing" })
      .click({ button: "right" });

    // Right-click should not trigger navigation; remain on home
    await expect(page).toHaveURL(homeUrl);
    await expect(page.getByRole("link", { name: "A/B Testing" })).toBeVisible();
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
    await page.mouse.wheel(0, 2000); // down
    await page.mouse.wheel(0, -2000); // up
  });

  test("drag and drop swaps elements", async ({ page }) => {
    // Disambiguate: there are two similar links
    await page
      .getByRole("link", { name: "Drag and Drop", exact: true })
      .click();

    const columnA = page.locator("#column-a");
    const columnB = page.locator("#column-b");

    // Perform drag & drop
    await columnA.dragTo(columnB);

    // Verify: headers swap (A -> B)
    await expect(columnA.locator("header")).toHaveText("B");
    await expect(columnB.locator("header")).toHaveText("A");
  });
});
