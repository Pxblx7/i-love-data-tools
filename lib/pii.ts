export type PiiCategory = "email" | "creditCard" | "phone" | "ip";

export interface PiiMatch {
  category: PiiCategory;
  value: string;
  start: number;
  end: number;
}

export interface ScrubResult {
  output: string;
  counts: Record<PiiCategory, number>;
}

// Redaction labels per category
const REDACTION_LABELS: Record<PiiCategory, string> = {
  email: "[REDACTED_EMAIL]",
  creditCard: "[REDACTED_CC]",
  phone: "[REDACTED_PHONE]",
  ip: "[REDACTED_IP]",
};

// Regex patterns — order matters: credit card before phone to avoid overlap
const PATTERNS: { category: PiiCategory; regex: RegExp }[] = [
  {
    category: "email",
    regex: /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g,
  },
  {
    // Credit card: 13–19 digits, optionally separated by spaces or hyphens
    category: "creditCard",
    regex: /\b(?:\d[ -]?){13,19}\d\b/g,
  },
  {
    // IPv4 addresses
    category: "ip",
    regex: /\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b/g,
  },
  {
    // Phone numbers: US (+1) and MX (+52), 10 digits, 2–3 digit area codes
    category: "phone",
    regex: /(?:\+?(?:52|1)[-.\s]?)?\(?\d{2,3}\)?[-.\s]?\d{3,4}[-.\s]?\d{4}\b/g,
  },
];

/** Luhn algorithm to validate credit card numbers */
function luhnCheck(num: string): boolean {
  const digits = num.replace(/\D/g, "");
  if (digits.length < 13) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

/** Find all PII matches in a string. Overlapping matches are skipped. */
export function findPiiMatches(input: string): PiiMatch[] {
  // Cap at 500k chars to bound worst-case regex time on huge pastes
  const subject = input.length > 500_000 ? input.slice(0, 500_000) : input;
  const matches: PiiMatch[] = [];
  // Store occupied ranges as [start, end] pairs — O(1) per check vs O(match_length) with a char Set
  const occupied: [number, number][] = [];

  const overlaps = (start: number, end: number) =>
    occupied.some(([s, e]) => start < e && end > s);

  for (const { category, regex } of PATTERNS) {
    regex.lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(subject)) !== null) {
      const start = match.index;
      const end = start + match[0].length;

      if (overlaps(start, end)) continue;
      if (category === "creditCard" && !luhnCheck(match[0])) continue;

      matches.push({ category, value: match[0], start, end });
      occupied.push([start, end]);
    }
  }

  return matches.sort((a, b) => a.start - b.start);
}

/** Scrub all PII from the input string, returning redacted output and counts. */
export function scrubPii(input: string): ScrubResult {
  const matches = findPiiMatches(input);
  const counts: Record<PiiCategory, number> = {
    email: 0,
    creditCard: 0,
    phone: 0,
    ip: 0,
  };

  if (matches.length === 0) {
    return { output: input, counts };
  }

  let result = "";
  let cursor = 0;

  for (const match of matches) {
    result += input.slice(cursor, match.start);
    result += REDACTION_LABELS[match.category];
    counts[match.category]++;
    cursor = match.end;
  }
  result += input.slice(cursor);

  return { output: result, counts };
}

/** Total number of PII items found across all categories */
export function totalPiiCount(counts: Record<PiiCategory, number>): number {
  return Object.values(counts).reduce((a, b) => a + b, 0);
}
