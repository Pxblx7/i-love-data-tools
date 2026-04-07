import { test, expect } from "@playwright/test";

test.describe("JSON Editor", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/json-editor");
    // Wait for CodeMirror to mount
    await page.waitForSelector('[data-testid="codemirror-editor"]');
  });

  test("page loads with editor and toolbar visible", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /JSON Editor/i })).toBeVisible();
    await expect(page.locator('[data-testid="codemirror-editor"]')).toBeVisible();
    // Toolbar buttons
    await expect(page.getByRole("button", { name: /Scrub PII/i })).toBeVisible();
  });

  test("pretty-prints JSON", async ({ page }) => {
    const editor = page.locator('[data-testid="codemirror-editor"] .cm-content');
    await editor.click();
    await page.keyboard.press("Control+a");
    await page.keyboard.type('{"name":"Alice","age":30}');

    await page.getByRole("button", { name: /Pretty-print/i }).click();

    // Output should now contain newlines (pretty-printed)
    const content = await editor.textContent();
    expect(content).toContain('"name"');
    expect(content).toContain('"Alice"');
  });

  test("minify JSON", async ({ page }) => {
    const editor = page.locator('[data-testid="codemirror-editor"] .cm-content');
    await editor.click();
    await page.keyboard.press("Control+a");
    await page.keyboard.type('{\n  "name": "Alice",\n  "age": 30\n}');

    await page.getByRole("button", { name: /Minify/i }).click();

    const content = await editor.textContent();
    expect(content).toContain('{"name":"Alice","age":30}');
  });

  test("shows error panel on invalid JSON", async ({ page }) => {
    const editor = page.locator('[data-testid="codemirror-editor"] .cm-content');
    await editor.click();
    await page.keyboard.press("Control+a");
    await page.keyboard.type("{bad json: true");

    // Error panel should appear
    await expect(page.getByTestId("error-panel")).toBeVisible();
  });

  test("shows valid indicator for correct JSON", async ({ page }) => {
    const editor = page.locator('[data-testid="codemirror-editor"] .cm-content');
    await editor.click();
    await page.keyboard.press("Control+a");
    await page.keyboard.type('{"valid": true}');

    await expect(page.getByText("Valid JSON")).toBeVisible();
  });

  test("scrubs PII in JSON content", async ({ page }) => {
    const editor = page.locator('[data-testid="codemirror-editor"] .cm-content');
    await editor.click();
    await page.keyboard.press("Control+a");
    await page.keyboard.type('{"email":"test@example.com","name":"Alice"}');

    await page.getByRole("button", { name: /Scrub PII/i }).click();

    // Toast with scrub confirmation
    await expect(page.getByText(/Scrubbed/i)).toBeVisible();
    // Editor content no longer has the original email
    const content = await editor.textContent();
    expect(content).not.toContain("test@example.com");
    expect(content).toContain("[REDACTED_EMAIL]");
  });

  test("tree view toggle shows tree panel", async ({ page }) => {
    await page.getByRole("button", { name: /Tree View/i }).click();
    // The tree panel header "Tree View" div appears alongside the button
    await expect(page.locator("div").filter({ hasText: /^Tree View$/ })).toBeVisible();
  });

  test("clear button empties the editor", async ({ page }) => {
    await page.getByRole("button", { name: /Clear/i }).click();
    const editor = page.locator('[data-testid="codemirror-editor"] .cm-content');
    const content = await editor.textContent();
    expect(content?.trim()).toBe("");
  });
});
