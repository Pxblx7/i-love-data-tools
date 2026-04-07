export interface JsonValidationResult {
  valid: boolean;
  error?: string;
}

export interface TreeNode {
  key: string | null;
  value: unknown;
  type:
    | "object"
    | "array"
    | "string"
    | "number"
    | "boolean"
    | "null"
    | "undefined";
  children?: TreeNode[];
}

/** Throws on invalid JSON. */
export function prettyPrint(input: string, indent = 2): string {
  const parsed = JSON.parse(input);
  return JSON.stringify(parsed, null, indent);
}

/** Throws on invalid JSON. */
export function minify(input: string): string {
  const parsed = JSON.parse(input);
  return JSON.stringify(parsed);
}

export function validateJson(input: string): JsonValidationResult {
  if (!input.trim()) {
    return { valid: false, error: "Input is empty" };
  }
  try {
    JSON.parse(input);
    return { valid: true };
  } catch (e) {
    return { valid: false, error: (e as Error).message };
  }
}

/** Determine the type of a value for tree display. */
function getType(value: unknown): TreeNode["type"] {
  if (value === null) return "null";
  if (value === undefined) return "undefined";
  if (Array.isArray(value)) return "array";
  return typeof value as TreeNode["type"];
}

/** Build a tree from a parsed JSON value for tree-view display. */
export function buildTree(value: unknown, key: string | null = null): TreeNode {
  const type = getType(value);

  if (type === "object" && value !== null) {
    const obj = value as Record<string, unknown>;
    return {
      key,
      value,
      type,
      children: Object.entries(obj).map(([k, v]) => buildTree(v, k)),
    };
  }

  if (type === "array") {
    const arr = value as unknown[];
    return {
      key,
      value,
      type,
      children: arr.map((v, i) => buildTree(v, String(i))),
    };
  }

  return { key, value, type };
}

/** Format a primitive value for display in the tree. */
export function formatTreeValue(node: TreeNode): string {
  switch (node.type) {
    case "string":
      return `"${node.value}"`;
    case "null":
      return "null";
    case "undefined":
      return "undefined";
    case "object":
      return `{${node.children?.length ?? 0} keys}`;
    case "array":
      return `[${node.children?.length ?? 0} items]`;
    default:
      return String(node.value);
  }
}
