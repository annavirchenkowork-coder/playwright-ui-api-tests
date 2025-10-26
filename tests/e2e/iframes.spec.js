import { test, expect } from "@playwright/test";

/**
 * Scope: iframe content editing
 * Proves: switching into nested browsing contexts using frameLocator()
 * Tag: @regression
 */
test("@regression iframe: edit text inside rich text editor", async ({
  page,
}) => {
  await page.goto("https://practice.cydeo.com/iframe");

  // Target the editable body within the iframe
  const editor = page.frameLocator("#mce_0_ifr").locator("body#tinymce");

  // Clear + enter new text
  await editor.clear();
  await editor.fill("Hello, this is an iframe!");

  // Validate text update inside frame
  await expect(editor).toHaveText("Hello, this is an iframe!");
});
