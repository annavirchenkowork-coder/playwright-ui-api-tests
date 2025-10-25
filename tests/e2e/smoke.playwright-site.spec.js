import { test, expect } from "@playwright/test";

/**
 * Scope: External site sanity checks (Playwright docs)
 * Proves: navigation, headings, and Algolia-powered search
 * Tag: @smoke
 */
test.describe("@smoke Playwright docs", () => {
  test("homepage loads with expected title", async ({ page }) => {
    await page.goto("https://playwright.dev/");
    await expect(page).toHaveTitle(/Playwright/i);
  });

  test("navigates to Get started (Installation)", async ({ page }) => {
    await page.goto("https://playwright.dev/");
    await page.getByRole("link", { name: "Get started" }).click();
    await expect(
      page.getByRole("heading", { name: "Installation" })
    ).toBeVisible();
  });

  test("search surfaces Trace Viewer and navigates", async ({ page }) => {
    await page.goto("https://playwright.dev/");

    // Dismiss cookie banner if it appears (non-fatal)
    const cookieButton = page.getByRole("button", { name: /accept|agree|ok/i });
    if (await cookieButton.isVisible().catch(() => false)) {
      await cookieButton.click().catch(() => {});
    }

    // Open DocSearch (prefer the Search button, fallback to '/' shortcut)
    const openSearchBtn = page.getByRole("button", { name: /search/i }).first();
    if (await openSearchBtn.isVisible().catch(() => false)) {
      await openSearchBtn.click();
    } else {
      await page.keyboard.press("/");
    }

    // Now the input should exist
    const searchInput = page.locator(
      '.DocSearch-Input, input[placeholder="Search docs"]'
    );
    await expect(searchInput).toBeVisible();
    await searchInput.fill("trace viewer");

    // Pick a result from the dropdown and navigate
    const dropdown = page.locator(".DocSearch-Dropdown");
    const result = dropdown
      .getByRole("link", { name: /trace viewer/i })
      .first();
    await result.click();

    // Assert we landed on the Trace Viewer docs
    await expect(page).toHaveURL(/trace-viewer/i);
    await expect(page.getByRole("main")).toContainText(/Trace Viewer/i);
  });
});
