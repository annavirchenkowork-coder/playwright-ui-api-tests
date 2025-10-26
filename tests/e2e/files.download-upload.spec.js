import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const downloadsDir = path.resolve("tests/assets/downloads");
const uploadFile = path.resolve("tests/assets/uploads/TestUpload.txt");

/**
 * Scope: End-to-end file workflows
 * Proves: resilient download (dynamic file choice) + upload confirmation
 * Tags: @e2e @smoke
 */

test("@smoke download: file is saved to local assets directory", async ({
  page,
}) => {
  fs.mkdirSync(downloadsDir, { recursive: true });
  await page.goto("https://practice.cydeo.com/download");

  // Gather available link names and pick the first preferred extension
  const links = page.locator("#content a[href]");
  const names = await links.allTextContents();

  const preferredOrder = [
    ".pdf",
    ".png",
    ".jpg",
    ".jpeg",
    ".txt",
    ".jar",
    ".docx",
  ];
  const pick = names.find((n) =>
    preferredOrder.some((ext) => n.trim().toLowerCase().endsWith(ext))
  );

  expect(
    pick,
    `No downloadable link found among: ${names.join(", ")}`
  ).toBeTruthy();

  // Click the chosen link while waiting for a download event
  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 15000 }),
    page.getByRole("link", { name: pick }).click(),
  ]);

  const targetPath = path.join(downloadsDir, download.suggestedFilename());
  await download.saveAs(targetPath);

  expect(fs.existsSync(targetPath)).toBe(true);
});

test("@smoke upload: selected file is displayed after submit", async ({
  page,
}) => {
  await page.goto("https://practice.cydeo.com/upload");
  await page.locator("#file-upload").setInputFiles(uploadFile);
  await page.getByRole("button", { name: "Upload" }).click();

  await expect(
    page.getByRole("heading", { name: "File Uploaded!" })
  ).toBeVisible();
  await expect(page.locator("#uploaded-files")).toHaveText("TestUpload.txt");
});
