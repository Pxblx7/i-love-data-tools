"use client";

import { type FlatDelimiter } from "@/lib/flattener";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const OPTIONS: { value: FlatDelimiter; label: string }[] = [
  { value: ".", label: "Dot (.)" },
  { value: "_", label: "Underscore (_)" },
  { value: "/", label: "Slash (/)" },
];

interface DelimiterOptionProps {
  value: FlatDelimiter;
  onChange: (v: FlatDelimiter) => void;
}

export function DelimiterOption({ value, onChange }: DelimiterOptionProps) {
  return (
    <div className="flex items-center gap-2">
      <Label className="text-xs text-muted-foreground whitespace-nowrap">Key separator:</Label>
      <Select value={value} onValueChange={(v) => onChange(v as FlatDelimiter)}>
        <SelectTrigger size="sm" className="w-36">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {OPTIONS.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
