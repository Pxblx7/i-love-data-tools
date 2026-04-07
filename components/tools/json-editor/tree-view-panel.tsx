"use client";

import * as React from "react";
import { ChevronRight, ChevronDown } from "lucide-react";
import { type TreeNode, formatTreeValue } from "@/lib/json-utils";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

const TYPE_COLOR: Record<TreeNode["type"], string> = {
  string: "text-emerald-600 dark:text-emerald-400",
  number: "text-blue-600 dark:text-blue-400",
  boolean: "text-purple-600 dark:text-purple-400",
  null: "text-muted-foreground",
  undefined: "text-muted-foreground",
  object: "text-foreground",
  array: "text-foreground",
};

interface TreeNodeItemProps {
  node: TreeNode;
  depth?: number;
}

function TreeNodeItem({ node, depth = 0 }: TreeNodeItemProps) {
  const [open, setOpen] = React.useState(depth < 2);
  const isExpandable = node.type === "object" || node.type === "array";

  return (
    <div style={{ paddingLeft: depth * 16 }}>
      <div
        className={cn(
          "flex items-center gap-1 py-0.5 text-xs rounded hover:bg-muted/50 px-1",
          isExpandable && "cursor-pointer"
        )}
        onClick={() => isExpandable && setOpen((v) => !v)}
      >
        {isExpandable ? (
          <span className="size-3.5 text-muted-foreground shrink-0">
            {open ? (
              <ChevronDown className="size-3.5" />
            ) : (
              <ChevronRight className="size-3.5" />
            )}
          </span>
        ) : (
          <span className="size-3.5 shrink-0" />
        )}

        {node.key !== null && (
          <>
            <span className="font-medium text-foreground">{node.key}</span>
            <span className="text-muted-foreground">:</span>
          </>
        )}

        <span className={cn("font-mono", TYPE_COLOR[node.type])}>
          {formatTreeValue(node)}
        </span>
      </div>

      {isExpandable && open && node.children && node.children.length > 0 && (
        <div>
          {node.children!.map((child, i) => (
            <TreeNodeItem key={`${child.key}-${i}`} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

interface TreeViewPanelProps {
  tree: TreeNode | null;
  className?: string;
}

export function TreeViewPanel({ tree, className }: TreeViewPanelProps) {
  if (!tree) {
    return (
      <div className={cn("flex items-center justify-center h-full text-xs text-muted-foreground", className)}>
        Enter valid JSON to see the tree view
      </div>
    );
  }

  return (
    <ScrollArea className={cn("h-full", className)}>
      <div className="p-2">
        <TreeNodeItem node={tree} />
      </div>
    </ScrollArea>
  );
}
