import { flatten, unflatten } from "flat";

export type FlatDelimiter = "." | "_" | "/";

export interface FlattenResult {
  data: Record<string, unknown>;
  keyCount: number;
}

export interface UnflattenResult {
  data: unknown;
}

/** Flatten a nested JSON object into dot-notation (or custom delimiter) key-value pairs. */
export function flattenJson(
  input: unknown,
  delimiter: FlatDelimiter = "."
): FlattenResult {
  const data = flatten(input as object, { delimiter }) as Record<
    string,
    unknown
  >;
  return {
    data,
    keyCount: Object.keys(data).length,
  };
}

const DANGEROUS_KEYS = ["__proto__", "constructor", "prototype"];

/** Unflatten a flat key-value object back into a nested structure. */
export function unflattenJson(
  input: Record<string, unknown>,
  delimiter: FlatDelimiter = "."
): UnflattenResult {
  const safe = Object.fromEntries(
    Object.entries(input).filter(
      ([k]) => !DANGEROUS_KEYS.some((d) => k === d || k.startsWith(d + delimiter))
    )
  );
  const data = unflatten(safe, { delimiter });
  return { data };
}
