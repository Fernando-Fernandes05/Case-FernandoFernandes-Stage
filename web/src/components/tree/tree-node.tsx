"use client";

import { useState } from "react";
import {
  ChevronRight,
  Monitor,
  Hand,
  Pencil,
  Plus,
  Trash2,
  Wrench,
  User,
  FileText,
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ProcessForm } from "@/components/forms/process-form";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ProcessTreeNode, ProcessDetail } from "@/types";

interface TreeNodeProps {
  node: ProcessTreeNode;
  depth: number;
  expanded: Set<number>;
  toggle: (id: number) => void;
  areaId: number;
}

const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "outline" }> = {
  active: { label: "Ativo", variant: "default" },
  inactive: { label: "Inativo", variant: "secondary" },
  draft: { label: "Rascunho", variant: "outline" },
};

export function TreeNode({
  node,
  depth,
  expanded,
  toggle,
  areaId,
}: TreeNodeProps) {
  const isExpanded = expanded.has(node.id);
  const hasChildren = node.children.length > 0;
  const queryClient = useQueryClient();

  const [editOpen, setEditOpen] = useState(false);
  const [addChildOpen, setAddChildOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // Fetch process detail when editing
  const { data: processDetail } = useQuery({
    queryKey: ["processes", node.id],
    queryFn: () => api.processes.get(node.id),
    enabled: editOpen,
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.processes.delete(node.id),
    onSuccess: () => {
      toast.success("Processo excluído");
      queryClient.invalidateQueries({ queryKey: ["areas"] });
      queryClient.invalidateQueries({ queryKey: ["processes"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setDeleteOpen(false);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const status = statusConfig[node.status] ?? statusConfig.draft;

  return (
    <div>
      <div
        className={cn(
          "group flex items-center gap-2 px-3 py-2 hover:bg-accent/50 transition-colors border-b last:border-b-0",
        )}
        style={{ paddingLeft: `${depth * 24 + 12}px` }}
      >
        {/* Expand/Collapse */}
        <button
          type="button"
          onClick={() => hasChildren && toggle(node.id)}
          className={cn(
            "flex h-5 w-5 shrink-0 items-center justify-center rounded-sm",
            hasChildren
              ? "hover:bg-accent cursor-pointer"
              : "cursor-default opacity-0"
          )}
        >
          <ChevronRight
            className={cn(
              "h-4 w-4 transition-transform",
              isExpanded && "rotate-90"
            )}
          />
        </button>

        {/* Type icon */}
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="shrink-0">
              {node.type === "systemic" ? (
                <Monitor className="h-4 w-4 text-muted-foreground" />
              ) : (
                <Hand className="h-4 w-4 text-muted-foreground" />
              )}
            </span>
          </TooltipTrigger>
          <TooltipContent>
            {node.type === "systemic" ? "Sistêmico" : "Manual"}
          </TooltipContent>
        </Tooltip>

        {/* Name */}
        <button
          type="button"
          onClick={() => setEditOpen(true)}
          className="text-sm font-medium truncate text-left hover:underline"
        >
          {node.name}
        </button>

        {/* Status badge */}
        <Badge
          variant={status.variant}
          className={cn(
            "text-xs shrink-0",
            node.status === "draft" && "border-dashed"
          )}
        >
          {status.label}
        </Badge>

        {/* Inline badges for attachments */}
        {node.tools.length > 0 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
                <Wrench className="h-3 w-3" />
                {node.tools.length}
              </span>
            </TooltipTrigger>
            <TooltipContent>
              {node.tools.map((t) => t.name).join(", ")}
            </TooltipContent>
          </Tooltip>
        )}
        {node.people.length > 0 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
                <User className="h-3 w-3" />
                {node.people.length}
              </span>
            </TooltipTrigger>
            <TooltipContent>
              {node.people.map((p) => p.name).join(", ")}
            </TooltipContent>
          </Tooltip>
        )}
        {node.documents.length > 0 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
                <FileText className="h-3 w-3" />
                {node.documents.length}
              </span>
            </TooltipTrigger>
            <TooltipContent>
              {node.documents.map((d) => d.title).join(", ")}
            </TooltipContent>
          </Tooltip>
        )}

        {/* Action buttons on hover */}
        <div className="ml-auto flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setEditOpen(true)}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Editar</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setAddChildOpen(true)}
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Adicionar subprocesso</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Excluir</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* Children */}
      {isExpanded &&
        hasChildren &&
        node.children.map((child) => (
          <TreeNode
            key={child.id}
            node={child}
            depth={depth + 1}
            expanded={expanded}
            toggle={toggle}
            areaId={areaId}
          />
        ))}

      {/* Edit form */}
      {editOpen && (
        <ProcessForm
          process={processDetail as ProcessDetail | undefined}
          areaId={areaId}
          parentId={node.parentId}
          open={editOpen}
          onOpenChange={setEditOpen}
        />
      )}

      {/* Add child form */}
      <ProcessForm
        areaId={areaId}
        parentId={node.id}
        open={addChildOpen}
        onOpenChange={setAddChildOpen}
      />

      {/* Delete confirm */}
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Excluir processo"
        description={`Tem certeza que deseja excluir "${node.name}"? Todos os subprocessos também serão removidos.`}
        onConfirm={() => deleteMutation.mutate()}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
