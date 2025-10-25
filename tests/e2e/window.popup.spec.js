import { test, expect } from "@playwright/test";

/**
 * Scope: Multi-window / popup handling
 * Proves: detecting new window events, switching focus, and validating content
 * Tag: @regression
 */
test("@regression popup window: validate original and new window states", async ({
  page,
}) => {
  await page.goto("https://practice.cydeo.com/windows");

  // Open new window and capture the popup reference
  const popupPromise = page.waitForEvent("popup");
  await page.getByRole("link", { name: "Click Here" }).click();
  const newPage = await popupPromise;

  // Validate titles
  await expect(page).toHaveTitle("Windows");
  await expect(newPage).toHaveTitle("New Window");

  // Validate page-specific headings (exact, no fuzzy match overlap)
  await expect(page.locator("h3")).toHaveText("Opening a new window");
  await expect(newPage.locator("h3")).toHaveText("New Window");

  // Demonstrate focus switching explicitly
  await page.bringToFront();
  await expect(page.locator("h3")).toHaveText("Opening a new window");

  await newPage.bringToFront();
  await expect(newPage.locator("h3")).toHaveText("New Window");
});
