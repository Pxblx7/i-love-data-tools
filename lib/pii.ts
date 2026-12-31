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

interface Pattern {
  category: PiiCategory;
  regex: RegExp;
  /** Pull these characters into the match when they sit right before it. */
  growLeft?: RegExp;
  /** After a failed Luhn check, look again from the next character. */
  retry?: boolean;
}

// Order matters: cards go before phones, so a card is never half-taken as a phone.
// Every regex does a bounded amount of work per character, so long inputs are
// scanned in full instead of being cut.
const PATTERNS: Pattern[] = [
  {
    // {1,64} keeps long runs without an "@" (base64, minified code) fast.
    // growLeft then takes in whatever a longer local part has before it.
    category: "email",
    regex: /[a-zA-Z0-9._%+\-]{1,64}@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g,
    growLeft: /[a-zA-Z0-9._%+\-]/,
  },
  {
    // Usual card layouts. Finds the card even with other digits next to it,
    // such as an expiry date.
    category: "creditCard",
    regex: /\b(?:\d{13,19}|\d{4}([ -])\d{4}\1\d{4}\1\d{4}|\d{4}[ -]\d{6}[ -]\d{4,5})\b/g,
    retry: true,
  },
  {
    // Any other grouping of 13–19 digits, separated by spaces or hyphens
    category: "creditCard",
    regex: /\b\d(?:[ -]?\d){12,18}\b/g,
  },
  {
    // IPv4 addresses
    category: "ip",
    regex: /\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b/g,
  },
  {
    // Phone numbers: US (+1) and MX (+52), 10 digits, 2–3 digit area codes.
    // Loose on purpose: a plain 10-digit number may be a phone. growLeft hides
    // the whole number instead of leaving its first digits visible.
    category: "phone",
    regex: /(?:\+?(?:52|1)[-.\s]?)?\(?\d{2,3}\)?[-.\s]?\d{3,4}[-.\s]?\d{4}\b/g,
    growLeft: /[\d+]/,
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
  const matches: PiiMatch[] = [];
  // One flag per character, so checking for overlaps doesn't slow down as matches add up
  const taken = new Uint8Array(input.length);

  for (const { category, regex, growLeft, retry } of PATTERNS) {
    regex.lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(input)) !== null) {
      let start = match.index;
      const end = start + match[0].length;

      if (taken.subarray(start, end).includes(1)) continue;
      if (category === "creditCard" && !luhnCheck(match[0])) {
        if (retry) regex.lastIndex = start + 1;
        continue;
      }
      while (growLeft && start > 0 && !taken[start - 1] && growLeft.test(input[start - 1])) {
        start--;
      }

      matches.push({ category, value: input.slice(start, end), start, end });
      taken.fill(1, start, end);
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
