"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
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
import { api } from "@/lib/api";
import type { Document } from "@/types";

const schema = z.object({
  title: z.string().min(1, "Título é obrigatório"),
  description: z.string().optional(),
  url: z.string().url("URL inválida").optional().or(z.literal("")),
  type: z.enum(["procedure", "policy", "form", "reference", "other"]),
});

type FormValues = z.infer<typeof schema>;

interface DocumentFormProps {
  document?: Document;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const docTypeLabels: Record<string, string> = {
  procedure: "Procedimento",
  policy: "Política",
  form: "Formulário",
  reference: "Referência",
  other: "Outro",
};

export function DocumentForm({
  document,
  open,
  onOpenChange,
}: DocumentFormProps) {
  const queryClient = useQueryClient();
  const isEditing = !!document;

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
      title: document?.title ?? "",
      description: document?.description ?? "",
      url: document?.url ?? "",
      type: document?.type ?? "other",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        title: document?.title ?? "",
        description: document?.description ?? "",
        url: document?.url ?? "",
        type: document?.type ?? "other",
      });
    }
  }, [open, document, reset]);

  const typeValue = watch("type");

  const mutation = useMutation({
    mutationFn: (data: FormValues) =>
      isEditing
        ? api.documents.update(document!.id, data)
        : api.documents.create(data),
    onSuccess: () => {
      toast.success(
        isEditing ? "Documento atualizado" : "Documento criado"
      );
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      reset();
      onOpenChange(false);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Erro ao salvar documento");
    },
  });

  const onSubmit = (data: FormValues) => mutation.mutate(data);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>
            {isEditing ? "Editar Documento" : "Novo Documento"}
          </SheetTitle>
          <SheetDescription>
            {isEditing
              ? "Atualize as informações do documento."
              : "Preencha os campos para cadastrar um novo documento."}
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 px-4">
          <div className="space-y-2">
            <Label htmlFor="doc-title">Título</Label>
            <Input
              id="doc-title"
              {...register("title")}
              placeholder="Título do documento"
            />
            {errors.title && (
              <p className="text-sm text-destructive">
                {errors.title.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="doc-desc">Descrição</Label>
            <Textarea
              id="doc-desc"
              {...register("description")}
              placeholder="Descrição opcional"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="doc-url">URL</Label>
            <Input
              id="doc-url"
              {...register("url")}
              placeholder="https://..."
            />
            {errors.url && (
              <p className="text-sm text-destructive">{errors.url.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Tipo</Label>
            <Select
              value={typeValue}
              onValueChange={(v) =>
                setValue(
                  "type",
                  v as "procedure" | "policy" | "form" | "reference" | "other"
                )
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(docTypeLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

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
