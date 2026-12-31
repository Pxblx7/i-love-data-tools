import { test, expect } from "@playwright/test";

const TEXT_WITH_PII = `
Contact: john.doe@company.com
Phone: 555-867-5309
Server: 192.168.1.100
Card: 4532015112830366
`.trim();

test.describe("PII Scrubber", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/pii-scrubber");
  });

  test("page loads with input textarea and scrub button", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /Privacy Scrubber/i })).toBeVisible();
    await expect(page.getByTestId("pii-input")).toBeVisible();
    await expect(page.getByRole("button", { name: /Scrub PII/i })).toBeVisible();
  });

  test("scrubs email from input", async ({ page }) => {
    const input = page.getByTestId("pii-input");
    await input.fill("Send to alice@example.com");
    await page.getByRole("button", { name: /Scrub PII/i }).click();
    const value = await input.inputValue();
    expect(value).not.toContain("alice@example.com");
    expect(value).toContain("[REDACTED_EMAIL]");
  });

  test("scrubs multiple PII types and shows summary", async ({ page }) => {
    const input = page.getByTestId("pii-input");
    await input.fill(TEXT_WITH_PII);
    await page.getByRole("button", { name: /Scrub PII/i }).click();

    // Redaction summary badge should appear (target badge specifically, not description text)
    await expect(page.locator('[data-slot="badge"]').filter({ hasText: /Email/i })).toBeVisible();

    const value = await input.inputValue();
    expect(value).not.toContain("john.doe@company.com");
    expect(value).toContain("[REDACTED_EMAIL]");
    expect(value).toContain("[REDACTED_IP]");
  });

  test("shows 'No PII found' when input is clean", async ({ page }) => {
    const input = page.getByTestId("pii-input");
    await input.fill("Hello, this is a clean message with no sensitive data.");
    await page.getByRole("button", { name: /Scrub PII/i }).click();
    await expect(page.getByText(/No PII found/i)).toBeVisible();
  });

  test("highlight mode shows marks without modifying text", async ({ page }) => {
    const input = page.getByTestId("pii-input");
    await input.fill("Email: test@example.com");

    // Toggle highlight mode
    await page.getByRole("switch").click();

    // Highlighted view appears (mark elements)
    await expect(page.locator("mark")).toBeVisible();

    // In highlight mode the textarea is replaced by the HighlightView <pre>.
    // Verify the original text is still present (no scrubbing happened).
    await expect(page.locator("pre")).toContainText("test@example.com");
  });

  test("scrubs an email at the end of a very long text", async ({ page }) => {
    const input = page.getByTestId("pii-input");
    await input.fill("x ".repeat(300_000) + "alice@example.com");
    await page.getByRole("button", { name: /Scrub PII/i }).click();
    const value = await input.inputValue();
    expect(value.endsWith("[REDACTED_EMAIL]")).toBe(true);
  });

  test("clear button resets input", async ({ page }) => {
    await page.getByTestId("pii-input").fill(TEXT_WITH_PII);
    await page.getByRole("button", { name: /Clear/i }).click();
    const value = await page.getByTestId("pii-input").inputValue();
    expect(value).toBe("");
  });
});
