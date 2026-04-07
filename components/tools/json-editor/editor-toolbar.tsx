"use client";

import { AlignLeft, Minimize2, Copy, Trash2, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface EditorToolbarProps {
  onPrettyPrint: () => void;
  onMinify: () => void;
  onCopy: () => void;
  onClear: () => void;
  onScrubPii: () => void;
  disabled?: boolean;
}

interface ToolbarButtonProps {
  tooltip: string;
  ariaLabel: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  variant?: "default" | "ghost" | "outline";
}

function ToolbarButton({ tooltip, ariaLabel, onClick, disabled, children, variant = "ghost" }: ToolbarButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant={variant} size="icon-sm" onClick={onClick} disabled={disabled} aria-label={ariaLabel}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  );
}

export function EditorToolbar({
  onPrettyPrint,
  onMinify,
  onCopy,
  onClear,
  onScrubPii,
  disabled,
}: EditorToolbarProps) {
  return (
    <div className="flex items-center gap-1 border-b px-2 py-1.5">
      <ToolbarButton tooltip="Pretty-print (Ctrl+Shift+F)" ariaLabel="Pretty-print" onClick={onPrettyPrint} disabled={disabled}>
        <AlignLeft className="size-3.5" />
      </ToolbarButton>
      <ToolbarButton tooltip="Minify" ariaLabel="Minify" onClick={onMinify} disabled={disabled}>
        <Minimize2 className="size-3.5" />
      </ToolbarButton>
      <ToolbarButton tooltip="Copy to clipboard" ariaLabel="Copy to clipboard" onClick={onCopy} disabled={disabled}>
        <Copy className="size-3.5" />
      </ToolbarButton>
      <ToolbarButton tooltip="Clear editor" ariaLabel="Clear" onClick={onClear}>
        <Trash2 className="size-3.5" />
      </ToolbarButton>

      <Separator orientation="vertical" className="mx-1 h-5" />

      <Button
        variant="outline"
        size="sm"
        onClick={onScrubPii}
        disabled={disabled}
        className="gap-1.5 text-xs"
      >
        <Shield className="size-3.5" />
        Scrub PII
      </Button>
    </div>
  );
}
