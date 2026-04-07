import { describe, it, expect } from "vitest";
import { prettyPrint, minify, validateJson, buildTree, formatTreeValue } from "@/lib/json-utils";

const SAMPLE = { name: "Alice", age: 30, active: true, tags: ["a", "b"] };
const SAMPLE_STR = JSON.stringify(SAMPLE);

describe("prettyPrint", () => {
  it("formats JSON with default indent of 2", () => {
    const result = prettyPrint(SAMPLE_STR);
    expect(result).toBe(JSON.stringify(SAMPLE, null, 2));
  });

  it("formats JSON with custom indent of 4", () => {
    const result = prettyPrint(SAMPLE_STR, 4);
    expect(result).toBe(JSON.stringify(SAMPLE, null, 4));
  });

  it("throws on invalid JSON", () => {
    expect(() => prettyPrint("{bad json")).toThrow();
  });

  it("round-trips: parse → stringify → parse", () => {
    const pretty = prettyPrint(SAMPLE_STR);
    expect(JSON.parse(pretty)).toEqual(SAMPLE);
  });
});

describe("minify", () => {
  it("removes all whitespace from pretty-printed JSON", () => {
    const pretty = JSON.stringify(SAMPLE, null, 2);
    const result = minify(pretty);
    expect(result).toBe(SAMPLE_STR);
    expect(result).not.toContain("\n");
    expect(result).not.toContain(" ");
  });

  it("throws on invalid JSON", () => {
    expect(() => minify("not json")).toThrow();
  });

  it("round-trips: minify → pretty → minify", () => {
    const pretty = prettyPrint(SAMPLE_STR);
    expect(minify(pretty)).toBe(SAMPLE_STR);
  });
});

describe("validateJson", () => {
  it("returns valid=true for valid JSON", () => {
    expect(validateJson(SAMPLE_STR).valid).toBe(true);
  });

  it("returns valid=false and error for syntax error", () => {
    const result = validateJson("{name: Alice}");
    expect(result.valid).toBe(false);
    expect(result.error).toBeTruthy();
  });

  it("returns valid=false for empty string", () => {
    expect(validateJson("").valid).toBe(false);
  });

  it("returns valid=false for whitespace only", () => {
    expect(validateJson("   ").valid).toBe(false);
  });

  it("accepts arrays as valid JSON", () => {
    expect(validateJson("[1,2,3]").valid).toBe(true);
  });

  it("accepts primitives as valid JSON", () => {
    expect(validateJson("42").valid).toBe(true);
    expect(validateJson('"hello"').valid).toBe(true);
    expect(validateJson("null").valid).toBe(true);
  });
});

describe("buildTree", () => {
  it("builds a tree for a flat object", () => {
    const tree = buildTree({ a: 1, b: "hello" });
    expect(tree.type).toBe("object");
    expect(tree.children).toHaveLength(2);
    expect(tree.children![0].key).toBe("a");
    expect(tree.children![0].type).toBe("number");
  });

  it("builds a tree for an array", () => {
    const tree = buildTree([1, 2, 3]);
    expect(tree.type).toBe("array");
    expect(tree.children).toHaveLength(3);
    expect(tree.children![0].key).toBe("0");
  });

  it("handles nested objects", () => {
    const tree = buildTree({ user: { id: 1, name: "Alice" } });
    expect(tree.children![0].type).toBe("object");
    expect(tree.children![0].children).toHaveLength(2);
  });

  it("handles null values", () => {
    const tree = buildTree({ x: null });
    expect(tree.children![0].type).toBe("null");
  });
});

describe("formatTreeValue", () => {
  it('wraps strings in quotes', () => {
    const node = buildTree("hello", "key");
    expect(formatTreeValue(node)).toBe('"hello"');
  });

  it("shows null as null", () => {
    const node = buildTree(null, "key");
    expect(formatTreeValue(node)).toBe("null");
  });

  it("shows object key count", () => {
    const node = buildTree({ a: 1, b: 2 });
    expect(formatTreeValue(node)).toBe("{2 keys}");
  });

  it("shows array item count", () => {
    const node = buildTree([1, 2, 3]);
    expect(formatTreeValue(node)).toBe("[3 items]");
  });
});
