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
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import type { Person } from "@/types";

const schema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  role: z.string().optional(),
  department: z.string().optional(),
  email: z.string().email("E-mail inválido").optional().or(z.literal("")),
});

type FormValues = z.infer<typeof schema>;

interface PersonFormProps {
  person?: Person;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PersonForm({ person, open, onOpenChange }: PersonFormProps) {
  const queryClient = useQueryClient();
  const isEditing = !!person;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: person?.name ?? "",
      role: person?.role ?? "",
      department: person?.department ?? "",
      email: person?.email ?? "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: person?.name ?? "",
        role: person?.role ?? "",
        department: person?.department ?? "",
        email: person?.email ?? "",
      });
    }
  }, [open, person, reset]);

  const mutation = useMutation({
    mutationFn: (data: FormValues) =>
      isEditing
        ? api.people.update(person!.id, data)
        : api.people.create(data),
    onSuccess: () => {
      toast.success(isEditing ? "Pessoa atualizada" : "Pessoa criada");
      queryClient.invalidateQueries({ queryKey: ["people"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      reset();
      onOpenChange(false);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Erro ao salvar pessoa");
    },
  });

  const onSubmit = (data: FormValues) => mutation.mutate(data);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>
            {isEditing ? "Editar Pessoa" : "Nova Pessoa"}
          </SheetTitle>
          <SheetDescription>
            {isEditing
              ? "Atualize as informações da pessoa."
              : "Preencha os campos para cadastrar uma nova pessoa."}
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 px-4">
          <div className="space-y-2">
            <Label htmlFor="person-name">Nome</Label>
            <Input
              id="person-name"
              {...register("name")}
              placeholder="Nome completo"
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="person-role">Cargo</Label>
            <Input
              id="person-role"
              {...register("role")}
              placeholder="Ex: Analista, Gerente..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="person-dept">Departamento</Label>
            <Input
              id="person-dept"
              {...register("department")}
              placeholder="Ex: TI, RH, Financeiro..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="person-email">E-mail</Label>
            <Input
              id="person-email"
              type="email"
              {...register("email")}
              placeholder="email@exemplo.com"
            />
            {errors.email && (
              <p className="text-sm text-destructive">
                {errors.email.message}
              </p>
            )}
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
