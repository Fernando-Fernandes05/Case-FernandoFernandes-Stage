"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, X } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { api } from "@/lib/api";
import type { Process, ProcessDetail, Tool, Person, Document } from "@/types";

const schema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  description: z.string().optional(),
  type: z.enum(["systemic", "manual"]),
  status: z.enum(["active", "inactive", "draft"]),
});

type FormValues = z.infer<typeof schema>;

interface ProcessFormProps {
  process?: ProcessDetail;
  areaId: number;
  parentId?: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProcessForm({
  process,
  areaId,
  parentId,
  open,
  onOpenChange,
}: ProcessFormProps) {
  const queryClient = useQueryClient();
  const isEditing = !!process;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: process?.name ?? "",
      description: process?.description ?? "",
      type: process?.type ?? "manual",
      status: process?.status ?? "active",
    },
  });

  // Reset form when process changes
  useEffect(() => {
    if (open) {
      reset({
        name: process?.name ?? "",
        description: process?.description ?? "",
        type: process?.type ?? "manual",
        status: process?.status ?? "active",
      });
    }
  }, [open, process, reset]);

  const typeValue = watch("type");
  const statusValue = watch("status");

  // Fetch all tools, people, documents for attachment selectors
  const { data: allTools } = useQuery({
    queryKey: ["tools"],
    queryFn: api.tools.list,
    enabled: open,
  });
  const { data: allPeople } = useQuery({
    queryKey: ["people"],
    queryFn: api.people.list,
    enabled: open,
  });
  const { data: allDocs } = useQuery({
    queryKey: ["documents"],
    queryFn: api.documents.list,
    enabled: open,
  });

  // State for attachment selectors
  const [selectedToolId, setSelectedToolId] = useState<string>("");
  const [selectedPersonId, setSelectedPersonId] = useState<string>("");
  const [selectedDocId, setSelectedDocId] = useState<string>("");

  const mutation = useMutation({
    mutationFn: (data: FormValues) =>
      isEditing
        ? api.processes.update(process!.id, data)
        : api.processes.create({ ...data, areaId, parentId: parentId ?? null }),
    onSuccess: () => {
      toast.success(isEditing ? "Processo atualizado" : "Processo criado");
      queryClient.invalidateQueries({ queryKey: ["areas"] });
      queryClient.invalidateQueries({ queryKey: ["processes"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      reset();
      onOpenChange(false);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Erro ao salvar processo");
    },
  });

  // Attachment mutations
  const attachTool = useMutation({
    mutationFn: (toolId: number) =>
      api.processes.attachTool(process!.id, toolId),
    onSuccess: () => {
      toast.success("Ferramenta vinculada");
      queryClient.invalidateQueries({ queryKey: ["areas"] });
      queryClient.invalidateQueries({ queryKey: ["processes", process!.id] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const detachTool = useMutation({
    mutationFn: (toolId: number) =>
      api.processes.detachTool(process!.id, toolId),
    onSuccess: () => {
      toast.success("Ferramenta removida");
      queryClient.invalidateQueries({ queryKey: ["areas"] });
      queryClient.invalidateQueries({ queryKey: ["processes", process!.id] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const attachPerson = useMutation({
    mutationFn: (personId: number) =>
      api.processes.attachPerson(process!.id, personId),
    onSuccess: () => {
      toast.success("Pessoa vinculada");
      queryClient.invalidateQueries({ queryKey: ["areas"] });
      queryClient.invalidateQueries({ queryKey: ["processes", process!.id] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const detachPerson = useMutation({
    mutationFn: (personId: number) =>
      api.processes.detachPerson(process!.id, personId),
    onSuccess: () => {
      toast.success("Pessoa removida");
      queryClient.invalidateQueries({ queryKey: ["areas"] });
      queryClient.invalidateQueries({ queryKey: ["processes", process!.id] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const attachDoc = useMutation({
    mutationFn: (docId: number) =>
      api.processes.attachDocument(process!.id, docId),
    onSuccess: () => {
      toast.success("Documento vinculado");
      queryClient.invalidateQueries({ queryKey: ["areas"] });
      queryClient.invalidateQueries({ queryKey: ["processes", process!.id] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const detachDoc = useMutation({
    mutationFn: (docId: number) =>
      api.processes.detachDocument(process!.id, docId),
    onSuccess: () => {
      toast.success("Documento removido");
      queryClient.invalidateQueries({ queryKey: ["areas"] });
      queryClient.invalidateQueries({ queryKey: ["processes", process!.id] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const onSubmit = (data: FormValues) => mutation.mutate(data);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>
            {isEditing ? "Editar Processo" : "Novo Processo"}
          </SheetTitle>
          <SheetDescription>
            {isEditing
              ? "Atualize as informações do processo."
              : "Preencha os campos para criar um novo processo."}
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 px-4">
          <div className="space-y-2">
            <Label htmlFor="proc-name">Nome</Label>
            <Input
              id="proc-name"
              {...register("name")}
              placeholder="Nome do processo"
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="proc-desc">Descrição</Label>
            <Textarea
              id="proc-desc"
              {...register("description")}
              placeholder="Descrição opcional"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Tipo</Label>
              <Select
                value={typeValue}
                onValueChange={(v) =>
                  setValue("type", v as "systemic" | "manual")
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="systemic">Sistêmico</SelectItem>
                  <SelectItem value="manual">Manual</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={statusValue}
                onValueChange={(v) =>
                  setValue("status", v as "active" | "inactive" | "draft")
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Ativo</SelectItem>
                  <SelectItem value="inactive">Inativo</SelectItem>
                  <SelectItem value="draft">Rascunho</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Attachment sections - only in edit mode */}
          {isEditing && (
            <div className="space-y-6 pt-2">
              <Separator />

              {/* Tools */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Ferramentas</Label>
                <div className="flex flex-wrap gap-1">
                  {process.tools?.map((t) => (
                    <Badge key={t.id} variant="secondary" className="gap-1">
                      {t.name}
                      <button
                        type="button"
                        onClick={() => detachTool.mutate(t.id)}
                        className="ml-1 hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Select
                    value={selectedToolId}
                    onValueChange={setSelectedToolId}
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Selecionar ferramenta" />
                    </SelectTrigger>
                    <SelectContent>
                      {allTools
                        ?.filter(
                          (t) => !process.tools?.some((pt) => pt.id === t.id)
                        )
                        .map((t) => (
                          <SelectItem key={t.id} value={String(t.id)}>
                            {t.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    disabled={!selectedToolId}
                    onClick={() => {
                      attachTool.mutate(Number(selectedToolId));
                      setSelectedToolId("");
                    }}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* People */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Pessoas</Label>
                <div className="flex flex-wrap gap-1">
                  {process.people?.map((p) => (
                    <Badge key={p.id} variant="secondary" className="gap-1">
                      {p.name}
                      {p.pivotRole && (
                        <span className="text-muted-foreground">
                          ({p.pivotRole})
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => detachPerson.mutate(p.id)}
                        className="ml-1 hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Select
                    value={selectedPersonId}
                    onValueChange={setSelectedPersonId}
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Selecionar pessoa" />
                    </SelectTrigger>
                    <SelectContent>
                      {allPeople
                        ?.filter(
                          (p) => !process.people?.some((pp) => pp.id === p.id)
                        )
                        .map((p) => (
                          <SelectItem key={p.id} value={String(p.id)}>
                            {p.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    disabled={!selectedPersonId}
                    onClick={() => {
                      attachPerson.mutate(Number(selectedPersonId));
                      setSelectedPersonId("");
                    }}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Documents */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Documentos</Label>
                <div className="flex flex-wrap gap-1">
                  {process.documents?.map((d) => (
                    <Badge key={d.id} variant="secondary" className="gap-1">
                      {d.title}
                      <button
                        type="button"
                        onClick={() => detachDoc.mutate(d.id)}
                        className="ml-1 hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Select value={selectedDocId} onValueChange={setSelectedDocId}>
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Selecionar documento" />
                    </SelectTrigger>
                    <SelectContent>
                      {allDocs
                        ?.filter(
                          (d) =>
                            !process.documents?.some((pd) => pd.id === d.id)
                        )
                        .map((d) => (
                          <SelectItem key={d.id} value={String(d.id)}>
                            {d.title}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    disabled={!selectedDocId}
                    onClick={() => {
                      attachDoc.mutate(Number(selectedDocId));
                      setSelectedDocId("");
                    }}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
