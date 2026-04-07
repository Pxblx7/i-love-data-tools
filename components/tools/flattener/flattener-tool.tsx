"use client";

import * as React from "react";
import { toast } from "sonner";
import { flattenJson, unflattenJson, type FlatDelimiter } from "@/lib/flattener";
import { useClipboard } from "@/hooks/use-clipboard";
import { FlattenerToolbar } from "./flattener-toolbar";
import { DelimiterOption } from "./delimiter-option";

const NESTED_PLACEHOLDER = `{
  "user": {
    "id": 42,
    "name": "Alice",
    "address": {
      "city": "New York",
      "zip": "10001"
    }
  },
  "settings": {
    "theme": "dark",
    "notifications": true
  }
}`;

const FLAT_PLACEHOLDER = `{
  "user.id": 42,
  "user.name": "Alice",
  "user.address.city": "New York",
  "user.address.zip": "10001",
  "settings.theme": "dark",
  "settings.notifications": true
}`;

export function FlattenerTool() {
  const [mode, setMode] = React.useState<"flatten" | "unflatten">("flatten");
  const [input, setInput] = React.useState(NESTED_PLACEHOLDER);
  const [delimiter, setDelimiter] = React.useState<FlatDelimiter>(".");
  const { copy } = useClipboard();

  const result = React.useMemo(() => {
    if (!input.trim()) return { output: "", info: "" };
    try {
      const parsed = JSON.parse(input);
      if (mode === "flatten") {
        const { data, keyCount } = flattenJson(parsed, delimiter);
        return {
          output: JSON.stringify(data, null, 2),
          info: `${keyCount} flat key${keyCount !== 1 ? "s" : ""}`,
        };
      } else {
        const { data } = unflattenJson(parsed as Record<string, unknown>, delimiter);
        return { output: JSON.stringify(data, null, 2), info: "" };
      }
    } catch {
      return { output: "", info: "" };
    }
  }, [input, mode, delimiter]);

  const handleDownload = () => {
    if (!result.output) return;
    const blob = new Blob([result.output], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${mode}d.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => setInput("");

  const toggleMode = () => {
    const next = mode === "flatten" ? "unflatten" : "flatten";
    setMode(next);
    setInput(next === "unflatten" ? FLAT_PLACEHOLDER : NESTED_PLACEHOLDER);
    toast.info(`Switched to ${next} mode`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-bold">JSON Flattener — The Excelizer</h1>
        <p className="text-sm text-muted-foreground">
          Convert nested objects to flat key-value pairs and back. Perfect for analytics tools.
        </p>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <FlattenerToolbar
          mode={mode}
          onToggleMode={toggleMode}
          onCopy={() => copy(result.output)}
          onDownload={handleDownload}
          onClear={handleClear}
          hasOutput={!!result.output}
          hasInput={!!input}
        />
        {mode === "flatten" && <DelimiterOption value={delimiter} onChange={setDelimiter} />}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">
            Input ({mode === "flatten" ? "Nested JSON" : "Flat JSON"})
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="h-80 w-full rounded-md border bg-background p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="Paste JSON here…"
            spellCheck={false}
            data-testid="flattener-input"
          />
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">
              Output ({mode === "flatten" ? "Flat JSON" : "Nested JSON"})
            </label>
            {result.info && (
              <span className="text-xs text-muted-foreground">{result.info}</span>
            )}
          </div>
          <textarea
            value={result.output}
            readOnly
            className="h-80 w-full rounded-md border bg-muted/30 p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="Output will appear here…"
            data-testid="flattener-output"
          />
        </div>
      </div>
    </div>
  );
}
