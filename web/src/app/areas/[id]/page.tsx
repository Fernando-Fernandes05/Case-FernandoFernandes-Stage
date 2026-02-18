"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Plus, Download, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ProcessTree } from "@/components/tree/process-tree";
import { ProcessForm } from "@/components/forms/process-form";
import { api } from "@/lib/api";

export default function AreaDetailPage() {
  const params = useParams();
  const areaId = Number(params.id);
  const [addProcessOpen, setAddProcessOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["areas", areaId, "tree"],
    queryFn: () => api.areas.tree(areaId),
    enabled: !!areaId,
  });

  const area = data?.area;
  const tree = data?.tree;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/areas">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          {isLoading ? (
            <>
              <div className="h-7 w-48 animate-pulse rounded bg-muted" />
              <div className="h-4 w-64 animate-pulse rounded bg-muted mt-2" />
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold tracking-tight">
                {area?.name}
              </h1>
              {area?.description && (
                <p className="text-muted-foreground mt-1">
                  {area.description}
                </p>
              )}
            </>
          )}
        </div>
        <div className="flex gap-2">
          <a
            href={api.exportPdfUrl(areaId)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-1" />
              PDF
            </Button>
          </a>
          <a
            href={api.exportExcelUrl(areaId)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-1" />
              Excel
            </Button>
          </a>
          <Button onClick={() => setAddProcessOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Novo Processo
          </Button>
        </div>
      </div>

      {/* Tree */}
      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-10 w-full animate-pulse rounded bg-muted"
            />
          ))}
        </div>
      ) : (
        <ProcessTree nodes={tree ?? []} areaId={areaId} />
      )}

      <ProcessForm
        areaId={areaId}
        open={addProcessOpen}
        onOpenChange={setAddProcessOpen}
      />
    </div>
  );
}
