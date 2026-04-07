import { test, expect } from "@playwright/test";

const NESTED_JSON = JSON.stringify({ user: { id: 1, name: "Alice", address: { city: "NYC" } } }, null, 2);
const FLAT_JSON = JSON.stringify({ "user.id": 1, "user.name": "Alice", "user.address.city": "NYC" }, null, 2);

test.describe("JSON Flattener", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/flattener");
  });

  test("page loads with flatten mode as default", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /Flattener/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Flatten/i })).toBeVisible();
    await expect(page.getByTestId("flattener-input")).toBeVisible();
    await expect(page.getByTestId("flattener-output")).toBeVisible();
  });

  test("flattens nested JSON to dot notation", async ({ page }) => {
    const input = page.getByTestId("flattener-input");
    await input.fill(NESTED_JSON);

    const output = page.getByTestId("flattener-output");
    const value = await output.inputValue();
    const parsed = JSON.parse(value);
    expect(parsed["user.id"]).toBe(1);
    expect(parsed["user.name"]).toBe("Alice");
    expect(parsed["user.address.city"]).toBe("NYC");
  });

  test("shows flat key count in output header", async ({ page }) => {
    await page.getByTestId("flattener-input").fill(NESTED_JSON);
    // Match the counter span specifically (e.g. "3 flat keys") — not the description paragraph
    await expect(page.locator("span").filter({ hasText: /\d+ flat keys?/ })).toBeVisible();
  });

  test("toggles to unflatten mode and restores nested structure", async ({ page }) => {
    await page.getByRole("button", { name: /Flatten/i }).click();
    await expect(page.getByRole("button", { name: /Unflatten/i })).toBeVisible();

    const input = page.getByTestId("flattener-input");
    await input.fill(FLAT_JSON);

    const output = page.getByTestId("flattener-output");
    const value = await output.inputValue();
    const parsed = JSON.parse(value) as { user: { id: number; name: string; address: { city: string } } };
    expect(parsed.user.id).toBe(1);
    expect(parsed.user.address.city).toBe("NYC");
  });

  test("uses underscore delimiter when selected", async ({ page }) => {
    // Change delimiter to underscore
    await page.getByRole("combobox").click();
    await page.getByRole("option", { name: /Underscore/i }).click();

    const input = page.getByTestId("flattener-input");
    await input.fill('{"user":{"id":1}}');

    const output = page.getByTestId("flattener-output");
    const value = await output.inputValue();
    const parsed = JSON.parse(value);
    expect(parsed["user_id"]).toBe(1);
  });

  test("download button triggers file download", async ({ page }) => {
    await page.getByTestId("flattener-input").fill(NESTED_JSON);

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: /Download/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.json$/);
  });
});
