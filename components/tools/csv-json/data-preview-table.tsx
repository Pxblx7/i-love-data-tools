"use client";

import { ScrollArea } from "@/components/ui/scroll-area";

const MAX_PREVIEW_ROWS = 100;

interface DataPreviewTableProps {
  fields: string[];
  rows: Record<string, string>[];
}

export function DataPreviewTable({ fields, rows }: DataPreviewTableProps) {
  if (fields.length === 0 || rows.length === 0) {
    return (
      <div className="flex items-center justify-center h-24 text-sm text-muted-foreground">
        No data to preview
      </div>
    );
  }

  const preview = rows.slice(0, MAX_PREVIEW_ROWS);

  return (
    <div className="space-y-1">
      {rows.length > MAX_PREVIEW_ROWS && (
        <p className="text-xs text-muted-foreground px-1">
          Showing first {MAX_PREVIEW_ROWS} of {rows.length} rows
        </p>
      )}
      <ScrollArea className="rounded-md border">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b bg-muted/50">
                {fields.map((f) => (
                  <th key={f} className="px-3 py-2 text-left font-medium text-muted-foreground whitespace-nowrap">
                    {f}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {preview.map((row, i) => (
                <tr key={i} className="border-b last:border-0 hover:bg-muted/30">
                  {fields.map((f) => (
                    <td key={f} className="px-3 py-1.5 whitespace-nowrap max-w-[200px] truncate">
                      {row[f] ?? ""}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ScrollArea>
    </div>
  );
}
