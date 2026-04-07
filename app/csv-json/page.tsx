"use client";

import dynamic from "next/dynamic";

const CsvJsonTool = dynamic(
  () => import("@/components/tools/csv-json/csv-json-tool").then((m) => m.CsvJsonTool),
  { ssr: false }
);

export default function CsvJsonPage() {
  return <CsvJsonTool />;
}
