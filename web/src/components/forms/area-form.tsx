"use client";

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
import type { Area } from "@/types";

const schema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface AreaFormProps {
  area?: Area;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AreaForm({ area, open, onOpenChange }: AreaFormProps) {
  const queryClient = useQueryClient();
  const isEditing = !!area;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: area?.name ?? "",
      description: area?.description ?? "",
    },
  });

  const mutation = useMutation({
    mutationFn: (data: FormValues) =>
      isEditing ? api.areas.update(area!.id, data) : api.areas.create(data),
    onSuccess: () => {
      toast.success(isEditing ? "Área atualizada" : "Área criada");
      queryClient.invalidateQueries({ queryKey: ["areas"] });
      reset();
      onOpenChange(false);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Erro ao salvar área");
    },
  });

  const onSubmit = (data: FormValues) => mutation.mutate(data);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{isEditing ? "Editar Área" : "Nova Área"}</SheetTitle>
          <SheetDescription>
            {isEditing
              ? "Atualize as informações da área."
              : "Preencha os campos para criar uma nova área."}
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 px-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome</Label>
            <Input id="name" {...register("name")} placeholder="Nome da área" />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              {...register("description")}
              placeholder="Descrição opcional"
              rows={4}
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
