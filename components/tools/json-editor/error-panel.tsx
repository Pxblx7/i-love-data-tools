"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ErrorPanelProps {
  error?: string;
  className?: string;
}

export function ErrorPanel({ error, className }: ErrorPanelProps) {
  if (!error) {
    return (
      <div
        className={cn(
          "flex items-center gap-2 rounded-md px-3 py-2 text-xs text-emerald-600 dark:text-emerald-400",
          className
        )}
      >
        <CheckCircle2 className="size-3.5 shrink-0" />
        Valid JSON
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-start gap-2 rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive",
        className
      )}
      role="alert"
      data-testid="error-panel"
    >
      <AlertCircle className="size-3.5 shrink-0 mt-0.5" />
      <span className="font-mono break-all">{error}</span>
    </div>
  );
}
