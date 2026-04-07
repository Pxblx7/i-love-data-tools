"use client";

import { type PiiMatch, type PiiCategory } from "@/lib/pii";
import { ScrollArea } from "@/components/ui/scroll-area";

const HIGHLIGHT_CLASS: Record<PiiCategory, string> = {
  email: "bg-yellow-200/40 dark:bg-yellow-400/25 text-yellow-900 dark:text-yellow-200 rounded px-0.5",
  creditCard: "bg-red-200/40 dark:bg-red-400/25 text-red-900 dark:text-red-200 rounded px-0.5",
  phone: "bg-blue-200/40 dark:bg-blue-400/25 text-blue-900 dark:text-blue-200 rounded px-0.5",
  ip: "bg-purple-200/40 dark:bg-purple-400/25 text-purple-900 dark:text-purple-200 rounded px-0.5",
};

interface HighlightViewProps {
  text: string;
  matches: PiiMatch[];
}

export function HighlightView({ text, matches }: HighlightViewProps) {
  if (!text) {
    return (
      <div className="flex items-center justify-center h-24 text-sm text-muted-foreground">
        Paste text to see highlights
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <ScrollArea className="h-64 rounded-md border">
        <pre className="p-3 text-sm font-mono whitespace-pre-wrap break-all">{text}</pre>
      </ScrollArea>
    );
  }

  // Build segments: plain text interleaved with highlighted spans
  const segments: React.ReactNode[] = [];
  let cursor = 0;

  for (const match of matches) {
    if (match.start > cursor) {
      segments.push(text.slice(cursor, match.start));
    }
    segments.push(
      <mark
        key={`${match.start}-${match.end}`}
        className={HIGHLIGHT_CLASS[match.category]}
        title={match.category}
      >
        {match.value}
      </mark>
    );
    cursor = match.end;
  }

  if (cursor < text.length) {
    segments.push(text.slice(cursor));
  }

  return (
    <ScrollArea className="h-64 rounded-md border">
      <pre className="p-3 text-sm font-mono whitespace-pre-wrap break-all">{segments}</pre>
    </ScrollArea>
  );
}
