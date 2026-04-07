"use client";

import dynamic from "next/dynamic";

const JsonEditorTool = dynamic(
  () => import("@/components/tools/json-editor/json-editor-tool").then((m) => m.JsonEditorTool),
  { ssr: false }
);

export default function JsonEditorPage() {
  return <JsonEditorTool />;
}
