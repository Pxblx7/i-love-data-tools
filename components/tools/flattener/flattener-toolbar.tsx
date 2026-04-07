"use client";

import { Copy, Download, Layers, Layers2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface FlattenerToolbarProps {
  mode: "flatten" | "unflatten";
  onToggleMode: () => void;
  onCopy: () => void;
  onDownload: () => void;
  onClear: () => void;
  hasOutput: boolean;
  hasInput: boolean;
}

export function FlattenerToolbar({ mode, onToggleMode, onCopy, onDownload, onClear, hasOutput, hasInput }: FlattenerToolbarProps) {
  return (
    <div className="flex items-center gap-2">
      <Button variant="secondary" size="sm" onClick={onToggleMode} className="gap-1.5">
        {mode === "flatten" ? <Layers className="size-3.5" /> : <Layers2 className="size-3.5" />}
        {mode === "flatten" ? "Flatten" : "Unflatten"}
      </Button>
      <Separator orientation="vertical" className="h-5 hidden sm:block" />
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
