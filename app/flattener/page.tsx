"use client";

import dynamic from "next/dynamic";

const FlattenerTool = dynamic(
  () => import("@/components/tools/flattener/flattener-tool").then((m) => m.FlattenerTool),
  { ssr: false }
);

export default function FlattenerPage() {
  return <FlattenerTool />;
}
