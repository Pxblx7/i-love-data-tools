"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { toast } from "sonner";
import { TreePine } from "lucide-react";
import { prettyPrint, minify, validateJson, buildTree, type TreeNode } from "@/lib/json-utils";
import { scrubPii, totalPiiCount } from "@/lib/pii";
import { useClipboard } from "@/hooks/use-clipboard";
import { EditorToolbar } from "./editor-toolbar";
import { ErrorPanel } from "./error-panel";
import { TreeViewPanel } from "./tree-view-panel";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const CodeMirrorEditor = dynamic(
  () => import("./codemirror-editor").then((m) => m.CodeMirrorEditor),
  { ssr: false, loading: () => <div className="h-full min-h-[300px] rounded-md border bg-muted animate-pulse" /> }
);

const PLACEHOLDER = `{
  "name": "Alice",
  "age": 30,
  "email": "alice@example.com",
  "address": {
    "city": "New York",
    "zip": "10001"
  }
}`;

export function JsonEditorTool() {
  const [value, setValue] = React.useState(PLACEHOLDER);
  const [showTree, setShowTree] = React.useState(false);
  const { copy } = useClipboard();

  const validation = React.useMemo(() => validateJson(value), [value]);
  const tree = React.useMemo<TreeNode | null>(() => {
    if (!validation.valid) return null;
    try {
      return buildTree(JSON.parse(value));
    } catch {
      return null;
    }
  }, [validation.valid, value]);

  const handlePrettyPrint = () => {
    try {
      setValue(prettyPrint(value));
    } catch {
      toast.error("Cannot pretty-print: invalid JSON");
    }
  };

  const handleMinify = () => {
    try {
      setValue(minify(value));
    } catch {
      toast.error("Cannot minify: invalid JSON");
    }
  };

  const handleScrubPii = () => {
    const { output, counts } = scrubPii(value);
    setValue(output);
    const total = totalPiiCount(counts);
    if (total === 0) {
      toast.info("No PII found.");
    } else {
      const parts = (Object.entries(counts) as [string, number][])
        .filter(([, n]) => n > 0)
        .map(([k, n]) => `${n} ${k}`)
        .join(", ");
      toast.success(`Scrubbed ${total} PII item${total > 1 ? "s" : ""}: ${parts}`);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 h-[calc(100vh-8rem)] flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">JSON Editor & Validator</h1>
          <p className="text-sm text-muted-foreground">
            Edit, format, validate and scrub your JSON — entirely in your browser.
          </p>
        </div>
        <Button
          variant={showTree ? "secondary" : "outline"}
          size="sm"
          onClick={() => setShowTree((v) => !v)}
          className="gap-1.5"
        >
          <TreePine className="size-4" />
          Tree View
        </Button>
      </div>

      <div className={cn("flex-1 flex gap-3 min-h-0", showTree ? "flex-row" : "flex-col")}>
        <div className={cn("flex flex-col rounded-lg border overflow-hidden", showTree ? "flex-1" : "flex-1")}>
          <EditorToolbar
            onPrettyPrint={handlePrettyPrint}
            onMinify={handleMinify}
            onCopy={() => copy(value)}
            onClear={() => setValue("")}
            onScrubPii={handleScrubPii}
            disabled={!value}
          />
          <div className="flex-1 min-h-0">
            <CodeMirrorEditor value={value} onChange={setValue} placeholder="Paste your JSON here…" className="h-full rounded-none border-0" />
          </div>
        </div>

        {showTree && (
          <div className="w-80 flex flex-col rounded-lg border overflow-hidden">
            <div className="border-b px-3 py-2 text-xs font-medium text-muted-foreground">Tree View</div>
            <div className="flex-1 min-h-0">
              <TreeViewPanel tree={tree} className="h-full" />
            </div>
          </div>
        )}
      </div>

      <ErrorPanel error={validation.error} />
    </div>
  );
}
