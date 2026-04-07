"use client";

import { type Delimiter, delimiterLabel } from "@/lib/csv-utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const DELIMITERS: Delimiter[] = ["auto", ",", ";", "\t", "|"];

interface DelimiterSelectorProps {
  value: Delimiter;
  onChange: (value: Delimiter) => void;
  detectedDelimiter?: string;
}

export function DelimiterSelector({ value, onChange, detectedDelimiter }: DelimiterSelectorProps) {
  return (
    <div className="flex items-center gap-2">
      <Label className="text-xs text-muted-foreground whitespace-nowrap">Delimiter:</Label>
      <Select value={value} onValueChange={(v) => onChange(v as Delimiter)}>
        <SelectTrigger size="sm" className="w-36">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {DELIMITERS.map((d) => (
            <SelectItem key={d} value={d}>
              {delimiterLabel(d)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {value === "auto" && detectedDelimiter && (
        <span className="text-xs text-muted-foreground">
          detected: {delimiterLabel(detectedDelimiter as Delimiter)}
        </span>
      )}
    </div>
  );
}
