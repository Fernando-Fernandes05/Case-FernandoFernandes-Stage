"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Trash2, Building2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SearchBar } from "@/components/layout/search-bar";
import { AreaForm } from "@/components/forms/area-form";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { api } from "@/lib/api";
import type { Area } from "@/types";

export default function AreasPage() {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<Area | undefined>();
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteAreaName, setDeleteAreaName] = useState("");

  const { data: areas, isLoading } = useQuery<Area[]>({
    queryKey: ["areas"],
    queryFn: api.areas.list,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.areas.delete(id),
    onSuccess: () => {
      toast.success("Área excluída");
      queryClient.invalidateQueries({ queryKey: ["areas"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setDeleteId(null);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleEdit = (area: Area) => {
    setEditingArea(area);
    setFormOpen(true);
  };

  const handleCreate = () => {
    setEditingArea(undefined);
    setFormOpen(true);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">Áreas</h1>
        <div className="flex items-center gap-3">
          <SearchBar />
          <Button onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Nova Área
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <div className="h-5 w-32 animate-pulse rounded bg-muted" />
                <div className="h-4 w-48 animate-pulse rounded bg-muted mt-2" />
              </CardHeader>
              <CardContent>
                <div className="h-4 w-20 animate-pulse rounded bg-muted" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : areas?.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {areas.map((area) => (
            <Card key={area.id} className="group relative">
              <Link href={`/areas/${area.id}`} className="absolute inset-0 z-0" />
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-muted-foreground" />
                    <CardTitle className="text-base">{area.name}</CardTitle>
                  </div>
                  <div className="flex gap-1 z-10">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => {
                        e.preventDefault();
                        handleEdit(area);
                      }}
                    >
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => {
                        e.preventDefault();
                        setDeleteAreaName(area.name);
                        setDeleteId(area.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                {area.description && (
                  <CardDescription className="line-clamp-2">
                    {area.description}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {area.processCount ?? 0} processo(s)
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Building2}
          title="Nenhuma área cadastrada"
          description="Crie a primeira área para começar a mapear seus processos."
        />
      )}

      <AreaForm
        area={editingArea}
        open={formOpen}
        onOpenChange={setFormOpen}
      />

      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Excluir área"
        description={`Tem certeza que deseja excluir "${deleteAreaName}"? Todos os processos desta área também serão removidos.`}
        onConfirm={() => deleteId !== null && deleteMutation.mutate(deleteId)}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
