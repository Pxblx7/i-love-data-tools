"use client";

import { toast } from "sonner";

export function useClipboard() {
  const copy = async (text: string, label = "Copied to clipboard!") => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(label);
    } catch {
      toast.error("Failed to copy — try selecting and copying manually.");
    }
  };

  return { copy };
}
