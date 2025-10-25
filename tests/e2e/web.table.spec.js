import { test, expect } from "@playwright/test";

/**
 * Scope: Web table structure and interaction validation
 * Proves: table row/column enumeration + boolean input interaction
 * Tags: @smoke
 */

test("@smoke web table: validates structure & logs cell data", async ({
  page,
}) => {
  await page.goto("https://practice.cydeo.com/web-tables");

  const table = page.locator("table.SampleTable");
  const rows = table.locator("tr");
  const headers = table.locator("th");
  const cells = table.locator("td");

  // Structural assertions
  await expect(rows).toHaveCount(9);
  await expect(headers).toHaveCount(13);
  await expect(cells).toHaveCount(104);

  // Log all cell values (useful when validating imported data formats)
  const cellTexts = await cells.allTextContents();
  cellTexts.forEach((text) => console.log(text));

  // Print inner rows excluding first & last columns
  const rowCount = await rows.count();
  for (let i = 1; i < rowCount; i++) {
    // skip header row
    const rowCells = rows.nth(i).locator("td");
    const values = await rowCells.allTextContents();
    console.log(values.slice(1, values.length - 1).join(" | "));
  }
});

test("@smoke web table: checkbox toggle across rows", async ({ page }) => {
  await page.goto("https://practice.cydeo.com/web-tables");

  const checkboxes = page.locator("table.SampleTable input[type='checkbox']");
  const count = await checkboxes.count();

  for (let i = 0; i < count; i++) {
    await checkboxes.nth(i).check();
    await expect(checkboxes.nth(i)).toBeChecked();
  }

  // Optional: uncheck to show reverse interaction
  for (let i = 0; i < count; i++) {
    await checkboxes.nth(i).uncheck();
    await expect(checkboxes.nth(i)).not.toBeChecked();
  }
});
