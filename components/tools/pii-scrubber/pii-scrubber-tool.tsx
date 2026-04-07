"use client";

import * as React from "react";
import { Shield, Copy, Trash2 } from "lucide-react";
import { scrubPii, findPiiMatches, totalPiiCount, type ScrubResult } from "@/lib/pii";
import { useClipboard } from "@/hooks/use-clipboard";
import { RedactionSummary } from "./redaction-summary";
import { HighlightView } from "./highlight-view";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";

const PLACEHOLDER = `Hello, my name is John Doe.
You can reach me at john.doe@company.com or call 555-867-5309.
My server IP is 192.168.1.100 and my backup card is 4532015112830366.
Please keep this information confidential.`;

const EMPTY_COUNTS: ScrubResult["counts"] = {
  email: 0,
  creditCard: 0,
  phone: 0,
  ip: 0,
};

export function PiiScrubberTool() {
  const [input, setInput] = React.useState(PLACEHOLDER);
  const [highlightMode, setHighlightMode] = React.useState(false);
  const [scrubResult, setScrubResult] = React.useState<ScrubResult | null>(null);
  const { copy } = useClipboard();

  const matches = React.useMemo(
    () => (highlightMode ? findPiiMatches(input) : []),
    [input, highlightMode]
  );

  const handleScrub = () => {
    const result = scrubPii(input);
    setScrubResult(result);
    setInput(result.output);
    setHighlightMode(false);
  };

  const handleClear = () => {
    setInput("");
    setScrubResult(null);
  };

  const displayCounts = scrubResult?.counts ?? EMPTY_COUNTS;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-bold">Local Privacy Scrubber</h1>
        <p className="text-sm text-muted-foreground">
          Detect and redact emails, credit cards, phone numbers, and IPs — entirely client-side.
        </p>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <Button onClick={handleScrub} disabled={!input.trim()} className="gap-1.5">
          <Shield className="size-4" />
          Scrub PII
        </Button>
        <Button variant="ghost" size="sm" onClick={() => copy(input)} disabled={!input} className="gap-1.5">
          <Copy className="size-3.5" />
          Copy
        </Button>
        <Button variant="ghost" size="sm" onClick={handleClear} className="gap-1.5">
          <Trash2 className="size-3.5" />
          Clear
        </Button>

        <Separator orientation="vertical" className="h-5 hidden sm:block" />

        <div className="flex items-center gap-2">
          <Switch
            id="highlight-mode"
            checked={highlightMode}
            onCheckedChange={setHighlightMode}
          />
          <Label htmlFor="highlight-mode" className="text-sm cursor-pointer">
            Highlight mode
          </Label>
        </div>
      </div>

      {scrubResult && (
        <div className="rounded-md bg-muted/30 border px-4 py-3 flex flex-col gap-2">
          <p className="text-xs font-medium text-muted-foreground">
            {totalPiiCount(scrubResult.counts) === 0
              ? "No PII found."
              : `Redacted ${totalPiiCount(scrubResult.counts)} item${totalPiiCount(scrubResult.counts) > 1 ? "s" : ""}:`}
          </p>
          <RedactionSummary counts={displayCounts} />
        </div>
      )}

      {highlightMode ? (
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">Live Highlight Preview</label>
          <HighlightView text={input} matches={matches} />
          <div className="rounded-md border px-4 py-3">
            <RedactionSummary counts={Object.fromEntries(
              (["email", "creditCard", "phone", "ip"] as const).map((k) => [
                k,
                matches.filter((m) => m.category === k).length,
              ])
            ) as ScrubResult["counts"]} />
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">Input / Output</label>
          <textarea
            value={input}
            onChange={(e) => { setInput(e.target.value); setScrubResult(null); }}
            className="h-64 w-full rounded-md border bg-background p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="Paste text, JSON, or logs here…"
            spellCheck={false}
            data-testid="pii-input"
          />
        </div>
      )}

      <div className="rounded-md bg-muted/20 border px-4 py-3 text-xs text-muted-foreground space-y-1">
        <p className="font-medium">Detected patterns:</p>
        <ul className="list-disc list-inside space-y-0.5 ml-1">
          <li>Emails — <code>user@domain.com</code></li>
          <li>Credit cards — 13–19 digit sequences (Luhn-validated)</li>
          <li>Phone numbers — US (+1) and MX (+52) formats (may have false positives on numeric strings)</li>
          <li>IPv4 addresses — <code>192.168.1.1</code></li>
        </ul>
      </div>
    </div>
  );
}
