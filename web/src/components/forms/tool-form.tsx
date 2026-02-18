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
import { api } from "@/lib/api";
import type { Tool } from "@/types";

const schema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  description: z.string().optional(),
  category: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface ToolFormProps {
  tool?: Tool;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ToolForm({ tool, open, onOpenChange }: ToolFormProps) {
  const queryClient = useQueryClient();
  const isEditing = !!tool;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: tool?.name ?? "",
      description: tool?.description ?? "",
      category: tool?.category ?? "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: tool?.name ?? "",
        description: tool?.description ?? "",
        category: tool?.category ?? "",
      });
    }
  }, [open, tool, reset]);

  const mutation = useMutation({
    mutationFn: (data: FormValues) =>
      isEditing ? api.tools.update(tool!.id, data) : api.tools.create(data),
    onSuccess: () => {
      toast.success(isEditing ? "Ferramenta atualizada" : "Ferramenta criada");
      queryClient.invalidateQueries({ queryKey: ["tools"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      reset();
      onOpenChange(false);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Erro ao salvar ferramenta");
    },
  });

  const onSubmit = (data: FormValues) => mutation.mutate(data);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>
            {isEditing ? "Editar Ferramenta" : "Nova Ferramenta"}
          </SheetTitle>
          <SheetDescription>
            {isEditing
              ? "Atualize as informações da ferramenta."
              : "Preencha os campos para criar uma nova ferramenta."}
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 px-4">
          <div className="space-y-2">
            <Label htmlFor="tool-name">Nome</Label>
            <Input
              id="tool-name"
              {...register("name")}
              placeholder="Nome da ferramenta"
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="tool-desc">Descrição</Label>
            <Textarea
              id="tool-desc"
              {...register("description")}
              placeholder="Descrição opcional"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tool-cat">Categoria</Label>
            <Input
              id="tool-cat"
              {...register("category")}
              placeholder="Ex: ERP, CRM, Comunicação..."
            />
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
