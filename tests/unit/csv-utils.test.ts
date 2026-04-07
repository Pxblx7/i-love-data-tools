import { describe, it, expect } from "vitest";
import { detectDelimiter, csvToJson, jsonToCsv, delimiterLabel } from "@/lib/csv-utils";

const COMMA_CSV = `name,age,city
Alice,30,NYC
Bob,25,LA
Charlie,35,Chicago`;

const SEMICOLON_CSV = `name;age;city
Alice;30;NYC
Bob;25;LA`;

const TAB_CSV = `name\tage\tcity\nAlice\t30\tNYC\nBob\t25\tLA`;

const PIPE_CSV = `name|age|city\nAlice|30|NYC\nBob|25|LA`;

describe("detectDelimiter", () => {
  it("detects comma delimiter", () => {
    expect(detectDelimiter(COMMA_CSV)).toBe(",");
  });

  it("detects semicolon delimiter", () => {
    expect(detectDelimiter(SEMICOLON_CSV)).toBe(";");
  });

  it("detects tab delimiter", () => {
    expect(detectDelimiter(TAB_CSV)).toBe("\t");
  });
});

describe("csvToJson", () => {
  it("parses comma-delimited CSV with headers", () => {
    const result = csvToJson(COMMA_CSV);
    expect(result.rowCount).toBe(3);
    expect(result.fields).toEqual(["name", "age", "city"]);
    expect(result.data[0]).toEqual({ name: "Alice", age: "30", city: "NYC" });
  });

  it("parses semicolon CSV with explicit delimiter", () => {
    const result = csvToJson(SEMICOLON_CSV, ";");
    expect(result.rowCount).toBe(2);
    expect(result.data[0].name).toBe("Alice");
  });

  it("parses tab CSV with explicit delimiter", () => {
    const result = csvToJson(TAB_CSV, "\t");
    expect(result.rowCount).toBe(2);
    expect(result.data[0].city).toBe("NYC");
  });

  it("parses pipe CSV with explicit delimiter", () => {
    const result = csvToJson(PIPE_CSV, "|");
    expect(result.rowCount).toBe(2);
    expect(result.data[1].name).toBe("Bob");
  });

  it("returns empty data for empty string", () => {
    const result = csvToJson("");
    expect(result.rowCount).toBe(0);
  });

  it("auto-detects delimiter when set to auto", () => {
    const result = csvToJson(SEMICOLON_CSV, "auto");
    expect(result.rowCount).toBe(2);
  });
});

describe("jsonToCsv", () => {
  it("converts JSON array to CSV string", () => {
    const data = [
      { name: "Alice", age: 30 },
      { name: "Bob", age: 25 },
    ];
    const csv = jsonToCsv(data);
    expect(csv).toContain("name");
    expect(csv).toContain("Alice");
    expect(csv).toContain("Bob");
  });

  it("returns empty string for empty array", () => {
    expect(jsonToCsv([])).toBe("");
  });

  it("round-trips: CSV → JSON → CSV preserves data", () => {
    const parsed = csvToJson(COMMA_CSV);
    const backToCsv = jsonToCsv(parsed.data);
    const reparsed = csvToJson(backToCsv);
    expect(reparsed.rowCount).toBe(3);
    expect(reparsed.data[0].name).toBe("Alice");
  });
});

describe("delimiterLabel", () => {
  it("returns human-readable labels", () => {
    expect(delimiterLabel(",")).toBe("Comma (,)");
    expect(delimiterLabel(";")).toBe("Semicolon (;)");
    expect(delimiterLabel("\t")).toBe("Tab (\\t)");
    expect(delimiterLabel("|")).toBe("Pipe (|)");
    expect(delimiterLabel("auto")).toBe("Auto-detect");
  });
});
