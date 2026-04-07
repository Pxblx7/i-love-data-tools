"use client";

import * as React from "react";
import { toast } from "sonner";
import { csvToJson, jsonToCsv, detectDelimiter, type Delimiter } from "@/lib/csv-utils";
import { scrubPii, totalPiiCount } from "@/lib/pii";
import { useClipboard } from "@/hooks/use-clipboard";
import { CsvToolbar } from "./csv-toolbar";
import { DelimiterSelector } from "./delimiter-selector";
import { DataPreviewTable } from "./data-preview-table";

const CSV_PLACEHOLDER = `name,age,city,email
Alice,30,New York,alice@example.com
Bob,25,Los Angeles,bob@company.org
Charlie,35,Chicago,charlie@test.net`;

const JSON_PLACEHOLDER = `[
  {"name": "Alice", "age": 30, "city": "New York"},
  {"name": "Bob", "age": 25, "city": "Los Angeles"}
]`;

export function CsvJsonTool() {
  const [direction, setDirection] = React.useState<"csv-to-json" | "json-to-csv">("csv-to-json");
  const [input, setInput] = React.useState(CSV_PLACEHOLDER);
  const [delimiter, setDelimiter] = React.useState<Delimiter>("auto");
  const { copy } = useClipboard();

  const result = React.useMemo(() => {
    if (!input.trim()) return null;
    try {
      if (direction === "csv-to-json") {
        return csvToJson(input, delimiter);
      }
      const parsed = JSON.parse(input) as unknown[];
      const csv = jsonToCsv(parsed);
      return { csv, rowCount: parsed.length };
    } catch {
      return null;
    }
  }, [input, delimiter, direction]);

  const outputText = React.useMemo(() => {
    if (!result) return "";
    if (direction === "csv-to-json") {
      const r = result as ReturnType<typeof csvToJson>;
      return JSON.stringify(r.data, null, 2);
    }
    return (result as { csv: string }).csv;
  }, [result, direction]);

  const previewData = React.useMemo(() => {
    if (direction !== "csv-to-json" || !result) return { fields: [], rows: [] };
    const r = result as ReturnType<typeof csvToJson>;
    return { fields: r.fields, rows: r.data };
  }, [direction, result]);

  const detectedDelimiter = React.useMemo(() => {
    if (direction !== "csv-to-json" || !input.trim()) return undefined;
    return detectDelimiter(input);
  }, [direction, input]);

  const handleScrubPii = () => {
    const { output, counts } = scrubPii(input);
    setInput(output);
    const total = totalPiiCount(counts);
    if (total === 0) toast.info("No PII found.");
    else toast.success(`Scrubbed ${total} PII item${total > 1 ? "s" : ""}.`);
  };

  const handleDownload = () => {
    if (!outputText) return;
    const ext = direction === "csv-to-json" ? "json" : "csv";
    const mime = direction === "csv-to-json" ? "application/json" : "text/csv";
    const blob = new Blob([outputText], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `converted.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => setInput("");

  const toggleDirection = () => {
    setDirection((d) => (d === "csv-to-json" ? "json-to-csv" : "csv-to-json"));
    setInput(direction === "csv-to-json" ? JSON_PLACEHOLDER : CSV_PLACEHOLDER);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-bold">CSV ↔ JSON Converter</h1>
        <p className="text-sm text-muted-foreground">
          Convert between CSV and JSON with smart delimiter detection.
        </p>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <CsvToolbar
          direction={direction}
          onToggleDirection={toggleDirection}
          onCopy={() => copy(outputText)}
          onDownload={handleDownload}
          onScrubPii={handleScrubPii}
          onClear={handleClear}
          hasOutput={!!outputText}
          hasInput={!!input}
        />
        {direction === "csv-to-json" && (
          <DelimiterSelector
            value={delimiter}
            onChange={setDelimiter}
            detectedDelimiter={detectedDelimiter}
          />
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">
            Input ({direction === "csv-to-json" ? "CSV" : "JSON"})
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="h-64 w-full rounded-md border bg-background p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder={direction === "csv-to-json" ? "Paste CSV here…" : "Paste JSON array here…"}
            spellCheck={false}
            data-testid="csv-input"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">
            Output ({direction === "csv-to-json" ? "JSON" : "CSV"})
          </label>
          <textarea
            value={outputText}
            readOnly
            className="h-64 w-full rounded-md border bg-muted/30 p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="Output will appear here…"
            data-testid="csv-output"
          />
        </div>
      </div>

      {direction === "csv-to-json" && previewData.fields.length > 0 && (
        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-medium">Data Preview</h2>
          <DataPreviewTable fields={previewData.fields} rows={previewData.rows} />
        </div>
      )}
    </div>
  );
}
