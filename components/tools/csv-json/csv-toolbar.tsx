"use client";

import { Copy, Download, Shield, ArrowLeftRight, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface CsvToolbarProps {
  direction: "csv-to-json" | "json-to-csv";
  onToggleDirection: () => void;
  onCopy: () => void;
  onDownload: () => void;
  onScrubPii: () => void;
  onClear: () => void;
  hasOutput: boolean;
  hasInput: boolean;
}

export function CsvToolbar({
  direction,
  onToggleDirection,
  onCopy,
  onDownload,
  onScrubPii,
  onClear,
  hasOutput,
  hasInput,
}: CsvToolbarProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Button variant="secondary" size="sm" onClick={onToggleDirection} className="gap-1.5">
        <ArrowLeftRight className="size-3.5" />
        {direction === "csv-to-json" ? "CSV → JSON" : "JSON → CSV"}
      </Button>

      <Separator orientation="vertical" className="h-5 hidden sm:block" />

      <Button variant="outline" size="sm" onClick={onScrubPii} className="gap-1.5">
        <Shield className="size-3.5" />
        Scrub PII
      </Button>
      <Button variant="ghost" size="sm" onClick={onCopy} disabled={!hasOutput} className="gap-1.5">
        <Copy className="size-3.5" />
        Copy
      </Button>
      <Button variant="ghost" size="sm" onClick={onDownload} disabled={!hasOutput} className="gap-1.5">
        <Download className="size-3.5" />
        Download
      </Button>
      <Button variant="ghost" size="sm" onClick={onClear} disabled={!hasInput} className="gap-1.5">
        <Trash2 className="size-3.5" />
        Clear
      </Button>
    </div>
  );
}
