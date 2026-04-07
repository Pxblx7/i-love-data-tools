"use client";

import dynamic from "next/dynamic";

const PiiScrubberTool = dynamic(
  () => import("@/components/tools/pii-scrubber/pii-scrubber-tool").then((m) => m.PiiScrubberTool),
  { ssr: false }
);

export default function PiiScrubberPage() {
  return <PiiScrubberTool />;
}
