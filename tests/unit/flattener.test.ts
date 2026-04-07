import { describe, it, expect } from "vitest";
import { flattenJson, unflattenJson } from "@/lib/flattener";

describe("flattenJson", () => {
  it("flattens a nested object with dot delimiter", () => {
    const input = { user: { id: 1, name: "Alice" } };
    const { data } = flattenJson(input);
    expect(data).toEqual({ "user.id": 1, "user.name": "Alice" });
  });

  it("flattens deeply nested objects", () => {
    const input = { a: { b: { c: { d: 42 } } } };
    const { data } = flattenJson(input);
    expect(data["a.b.c.d"]).toBe(42);
  });

  it("flattens arrays with indexed keys", () => {
    const input = { tags: ["x", "y", "z"] };
    const { data } = flattenJson(input);
    expect(data["tags.0"]).toBe("x");
    expect(data["tags.2"]).toBe("z");
  });

  it("uses underscore delimiter when specified", () => {
    const input = { user: { id: 1 } };
    const { data } = flattenJson(input, "_");
    expect(data["user_id"]).toBe(1);
  });

  it("uses slash delimiter when specified", () => {
    const input = { user: { id: 1 } };
    const { data } = flattenJson(input, "/");
    expect(data["user/id"]).toBe(1);
  });

  it("returns correct keyCount", () => {
    const input = { a: 1, b: { c: 2, d: 3 } };
    const { keyCount } = flattenJson(input);
    expect(keyCount).toBe(3);
  });

  it("handles already-flat object", () => {
    const input = { name: "Bob", age: 25 };
    const { data, keyCount } = flattenJson(input);
    expect(data).toEqual(input);
    expect(keyCount).toBe(2);
  });
});

describe("unflattenJson", () => {
  it("unflattens dot-notation keys back to nested object", () => {
    const input = { "user.id": 1, "user.name": "Alice" };
    const { data } = unflattenJson(input);
    expect(data).toEqual({ user: { id: 1, name: "Alice" } });
  });

  it("unflattens with underscore delimiter", () => {
    const input = { "user_id": 1, "user_name": "Alice" };
    const { data } = unflattenJson(input, "_");
    expect(data).toEqual({ user: { id: 1, name: "Alice" } });
  });

  it("round-trips: flatten then unflatten produces original", () => {
    const original = {
      user: { id: 42, profile: { name: "Carol", active: true } },
      settings: { theme: "dark" },
    };
    const { data: flat } = flattenJson(original);
    const { data: restored } = unflattenJson(flat as Record<string, unknown>);
    expect(restored).toEqual(original);
  });

  it("handles single-level keys passthrough", () => {
    const input = { name: "Bob", age: 25 };
    const { data } = unflattenJson(input);
    expect(data).toEqual(input);
  });
});
