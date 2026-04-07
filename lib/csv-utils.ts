import Papa from "papaparse";

export type Delimiter = "auto" | "," | ";" | "\t" | "|";

export interface ParseResult {
  data: Record<string, string>[];
  fields: string[];
  delimiter: string;
  rowCount: number;
}

/** Detect the most likely delimiter in a CSV string. */
export function detectDelimiter(input: string): "," | ";" | "\t" | "|" {
  const result = Papa.parse(input, {
    delimiter: "",
    preview: 5,
  });
  const detected = (result.meta as { delimiter?: string }).delimiter;
  if (detected === ";" || detected === "\t" || detected === "|") {
    return detected;
  }
  return ",";
}

/** Parse a CSV string into an array of row objects. */
export function csvToJson(
  input: string,
  delimiter: Delimiter = "auto"
): ParseResult {
  const result = Papa.parse<Record<string, string>>(input, {
    header: true,
    delimiter: delimiter === "auto" ? "" : delimiter,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });

  return {
    data: result.data,
    fields: result.meta.fields ?? [],
    delimiter: result.meta.delimiter ?? ",",
    rowCount: result.data.length,
  };
}

/** Convert an array of objects to a CSV string. */
export function jsonToCsv(input: unknown[]): string {
  if (!Array.isArray(input) || input.length === 0) return "";

  // Ensure all items are objects
  const rows = input.filter(
    (item) => item !== null && typeof item === "object" && !Array.isArray(item)
  ) as Record<string, unknown>[];

  if (rows.length === 0) return "";

  return Papa.unparse(rows);
}

/** Get a human-readable label for a delimiter character. */
export function delimiterLabel(delimiter: Delimiter): string {
  switch (delimiter) {
    case ",":
      return "Comma (,)";
    case ";":
      return "Semicolon (;)";
    case "\t":
      return "Tab (\\t)";
    case "|":
      return "Pipe (|)";
    case "auto":
      return "Auto-detect";
  }
}
