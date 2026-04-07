"use client";

import { Mail, CreditCard, Phone, Globe } from "lucide-react";
import { type PiiCategory, type ScrubResult } from "@/lib/pii";
import { Badge } from "@/components/ui/badge";

const CATEGORY_META: Record<PiiCategory, { label: string; icon: React.ElementType }> = {
  email: { label: "Emails", icon: Mail },
  creditCard: { label: "Credit Cards", icon: CreditCard },
  phone: { label: "Phone Numbers", icon: Phone },
  ip: { label: "IP Addresses", icon: Globe },
};

interface RedactionSummaryProps {
  counts: ScrubResult["counts"];
}

export function RedactionSummary({ counts }: RedactionSummaryProps) {
  const categories = Object.entries(counts) as [PiiCategory, number][];
  const hasAny = categories.some(([, n]) => n > 0);

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {hasAny ? (
        categories
          .filter(([, n]) => n > 0)
          .map(([cat, n]) => {
            const { label, icon: Icon } = CATEGORY_META[cat];
            return (
              <Badge key={cat} variant="secondary" className="gap-1.5">
                <Icon className="size-3" />
                {n} {label}
              </Badge>
            );
          })
      ) : (
        <span className="text-xs text-muted-foreground">No PII detected</span>
      )}
    </div>
  );
}
