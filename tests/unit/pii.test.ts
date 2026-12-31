import { describe, it, expect } from "vitest";
import { scrubPii, findPiiMatches, totalPiiCount } from "@/lib/pii";

describe("PII — emails", () => {
  it("detects a simple email", () => {
    const matches = findPiiMatches("Contact us at hello@example.com please");
    expect(matches).toHaveLength(1);
    expect(matches[0].category).toBe("email");
    expect(matches[0].value).toBe("hello@example.com");
  });

  it("redacts an email in scrubPii", () => {
    const { output, counts } = scrubPii("Email: user@test.org");
    expect(output).toBe("Email: [REDACTED_EMAIL]");
    expect(counts.email).toBe(1);
  });

  it("handles multiple emails", () => {
    const { counts } = scrubPii("a@b.com and c@d.io and e@f.net");
    expect(counts.email).toBe(3);
  });

  it("does not match invalid email (no TLD)", () => {
    const matches = findPiiMatches("not-an-email@nodot");
    expect(matches).toHaveLength(0);
  });
});

describe("PII — credit cards", () => {
  it("detects a valid Visa number (Luhn passes)", () => {
    // 4532015112830366 is a known valid test Visa number
    const matches = findPiiMatches("Card: 4532015112830366");
    expect(matches).toHaveLength(1);
    expect(matches[0].category).toBe("creditCard");
  });

  it("does not match a 16-digit number that fails Luhn", () => {
    // 1234567890123456 fails Luhn
    const matches = findPiiMatches("Number: 1234567890123456");
    expect(matches.find((m) => m.category === "creditCard")).toBeUndefined();
  });

  it("detects card with dashes: 4532-0151-1283-0366", () => {
    const matches = findPiiMatches("Card: 4532-0151-1283-0366");
    expect(matches.find((m) => m.category === "creditCard")).toBeDefined();
  });

  it("redacts credit card in output", () => {
    const { output } = scrubPii("Pay with 4532015112830366 now");
    expect(output).toContain("[REDACTED_CC]");
  });
});

describe("PII — IP addresses", () => {
  it("detects IPv4 address", () => {
    const matches = findPiiMatches("Server at 192.168.1.100 responded");
    expect(matches).toHaveLength(1);
    expect(matches[0].category).toBe("ip");
    expect(matches[0].value).toBe("192.168.1.100");
  });

  it("does not match invalid IP (octet > 255)", () => {
    const matches = findPiiMatches("Invalid: 999.999.999.999");
    expect(matches.find((m) => m.category === "ip")).toBeUndefined();
  });

  it("redacts IP in scrubPii", () => {
    const { output, counts } = scrubPii("Connected from 10.0.0.1");
    expect(output).toBe("Connected from [REDACTED_IP]");
    expect(counts.ip).toBe(1);
  });
});

describe("PII — phone numbers", () => {
  it("detects US phone number", () => {
    const matches = findPiiMatches("Call us at 555-867-5309");
    expect(matches.find((m) => m.category === "phone")).toBeDefined();
  });

  it("detects phone with parentheses format", () => {
    const matches = findPiiMatches("Phone: (800) 555-1234");
    expect(matches.find((m) => m.category === "phone")).toBeDefined();
  });

  it("detects MX number with +52 and 2-digit area code", () => {
    const matches = findPiiMatches("Llama al +52 55 1234 5678");
    expect(matches.find((m) => m.category === "phone")).toBeDefined();
  });

  it("detects MX number with +52 and 3-digit area code", () => {
    const matches = findPiiMatches("Tel: +52 222 123 4567");
    expect(matches.find((m) => m.category === "phone")).toBeDefined();
  });

  it("detects MX number without country code: (55) 1234-5678", () => {
    const matches = findPiiMatches("Contacto: (55) 1234-5678");
    expect(matches.find((m) => m.category === "phone")).toBeDefined();
  });

  it("redacts phone in output", () => {
    const { counts } = scrubPii("Reach me at 555-867-5309");
    expect(counts.phone).toBe(1);
  });
});

describe("PII — edge cases", () => {
  it("returns empty counts on clean text", () => {
    const { output, counts } = scrubPii("Hello, this is a clean message.");
    expect(output).toBe("Hello, this is a clean message.");
    expect(totalPiiCount(counts)).toBe(0);
  });

  it("handles empty string", () => {
    const { output, counts } = scrubPii("");
    expect(output).toBe("");
    expect(totalPiiCount(counts)).toBe(0);
  });

  it("handles multiple PII types in one string", () => {
    const input = "User john@doe.com called from 555-123-4567 at IP 10.0.0.1";
    const { counts } = scrubPii(input);
    expect(counts.email).toBe(1);
    expect(counts.phone).toBe(1);
    expect(counts.ip).toBe(1);
  });

  it("detects PII embedded in JSON string", () => {
    const input = JSON.stringify({ email: "admin@corp.com", ip: "172.16.0.1" });
    const { counts } = scrubPii(input);
    expect(counts.email).toBe(1);
    expect(counts.ip).toBe(1);
  });
});

describe("PII — long inputs", () => {
  it("scrubs PII placed after 500,000 characters", () => {
    const { output, counts } = scrubPii("x ".repeat(300_000) + "ana@example.com");
    expect(counts.email).toBe(1);
    expect(output.endsWith("[REDACTED_EMAIL]")).toBe(true);
  });

  it("scans a long run of letters without freezing", () => {
    const start = performance.now();
    scrubPii("a".repeat(600_000));
    expect(performance.now() - start).toBeLessThan(5_000);
  });
});

describe("PII — nothing left half visible", () => {
  it("redacts a card followed by its expiry date", () => {
    expect(scrubPii("4532015112830366 12/28").output).toBe("[REDACTED_CC] 12/28");
    expect(scrubPii("4532 0151 1283 0366 12/28").output).toBe("[REDACTED_CC] 12/28");
  });

  it("redacts a 13-digit card", () => {
    expect(scrubPii("card 4222222222222 end").output).toBe("card [REDACTED_CC] end");
  });

  it("redacts a whole number, not only its last digits", () => {
    expect(scrubPii("id 1234567890123456").output).toBe("id [REDACTED_PHONE]");
    expect(scrubPii("+442079460958").output).toBe("[REDACTED_PHONE]");
  });

  it("redacts an email with a very long local part", () => {
    expect(scrubPii("a".repeat(100) + "@example.com").output).toBe("[REDACTED_EMAIL]");
  });
});
