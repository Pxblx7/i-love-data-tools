import { test, expect } from "@playwright/test";

test.describe("CSV ↔ JSON Converter", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/csv-json");
  });

  test("page loads with input and output areas", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /CSV.*JSON/i })).toBeVisible();
    await expect(page.getByTestId("csv-input")).toBeVisible();
    await expect(page.getByTestId("csv-output")).toBeVisible();
  });

  test("converts CSV to JSON and shows preview", async ({ page }) => {
    const input = page.getByTestId("csv-input");
    await input.fill("name,age\nAlice,30\nBob,25");

    // Output should be a JSON array
    const output = page.getByTestId("csv-output");
    const value = await output.inputValue();
    const parsed = JSON.parse(value);
    expect(Array.isArray(parsed)).toBe(true);
    expect(parsed[0].name).toBe("Alice");
    expect(parsed[1].age).toBe("25");

    // Preview table appears
    await expect(page.locator("table")).toBeVisible();
  });

  test("toggles direction to JSON → CSV", async ({ page }) => {
    await page.getByRole("button", { name: /CSV.*JSON|JSON.*CSV/i }).click();
    await expect(page.getByText(/JSON.*CSV/i).first()).toBeVisible();
  });

  test("converts JSON array to CSV", async ({ page }) => {
    // Switch to JSON → CSV
    await page.getByRole("button", { name: /CSV.*JSON|JSON.*CSV/i }).click();

    const input = page.getByTestId("csv-input");
    await input.fill('[{"name":"Alice","age":30},{"name":"Bob","age":25}]');

    const output = page.getByTestId("csv-output");
    const value = await output.inputValue();
    expect(value).toContain("name");
    expect(value).toContain("Alice");
    expect(value).toContain("Bob");
  });

  test("detects semicolon delimiter", async ({ page }) => {
    const input = page.getByTestId("csv-input");
    await input.fill("name;age\nAlice;30\nBob;25");
    await expect(page.getByText(/detected/i)).toBeVisible();
  });

  test("scrub PII removes emails from input", async ({ page }) => {
    const input = page.getByTestId("csv-input");
    await input.fill("name,email\nAlice,alice@test.com\nBob,bob@corp.io");
    await page.getByRole("button", { name: /Scrub PII/i }).click();
    const value = await input.inputValue();
    expect(value).not.toContain("alice@test.com");
    expect(value).toContain("[REDACTED_EMAIL]");
  });

  test("download button triggers file download", async ({ page }) => {
    const input = page.getByTestId("csv-input");
    await input.fill("name,age\nAlice,30");

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: /Download/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.json$/);
  });
});
