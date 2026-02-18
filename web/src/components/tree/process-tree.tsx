"use client";

import { useCallback, useMemo, useState } from "react";
import { ChevronsDownUp, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TreeNode } from "@/components/tree/tree-node";
import { EmptyState } from "@/components/shared/empty-state";
import type { ProcessTreeNode } from "@/types";

interface ProcessTreeProps {
  nodes: ProcessTreeNode[];
  areaId: number;
}

function collectIds(nodes: ProcessTreeNode[]): number[] {
  const ids: number[] = [];
  for (const node of nodes) {
    if (node.children.length > 0) {
      ids.push(node.id);
      ids.push(...collectIds(node.children));
    }
  }
  return ids;
}

export function ProcessTree({ nodes, areaId }: ProcessTreeProps) {
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  const allExpandableIds = useMemo(() => collectIds(nodes), [nodes]);

  const toggle = useCallback((id: number) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const expandAll = () => setExpanded(new Set(allExpandableIds));
  const collapseAll = () => setExpanded(new Set());

  if (nodes.length === 0) {
    return (
      <EmptyState
        title="Nenhum processo cadastrado"
        description="Adicione o primeiro processo a esta área."
      />
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={expandAll}>
          <ChevronsUpDown className="h-4 w-4 mr-1" />
          Expandir Tudo
        </Button>
        <Button variant="outline" size="sm" onClick={collapseAll}>
          <ChevronsDownUp className="h-4 w-4 mr-1" />
          Recolher Tudo
        </Button>
      </div>

      <div className="border rounded-md">
        {nodes.map((node) => (
          <TreeNode
            key={node.id}
            node={node}
            depth={0}
            expanded={expanded}
            toggle={toggle}
            areaId={areaId}
          />
        ))}
      </div>
    </div>
  );
}
