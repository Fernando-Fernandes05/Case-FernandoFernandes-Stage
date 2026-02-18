"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Search, GitBranch, Wrench, Users, FileText } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { SearchBar } from "@/components/layout/search-bar";
import { EmptyState } from "@/components/shared/empty-state";
import { api } from "@/lib/api";
import type { SearchResult } from "@/types";

const docTypeLabels: Record<string, string> = {
  procedure: "Procedimento",
  policy: "Política",
  form: "Formulário",
  reference: "Referência",
  other: "Outro",
};

function SearchResults() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") || "";

  const { data, isLoading } = useQuery<SearchResult>({
    queryKey: ["search", q],
    queryFn: () => api.search(q),
    enabled: q.length > 0,
  });

  const processCount = data?.processes?.length ?? 0;
  const toolCount = data?.tools?.length ?? 0;
  const personCount = data?.people?.length ?? 0;
  const docCount = data?.documents?.length ?? 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Resultados da Busca
          </h1>
          {q && (
            <p className="text-muted-foreground mt-1">
              Buscando por: &quot;{q}&quot;
            </p>
          )}
        </div>
        <SearchBar />
      </div>

      {!q ? (
        <EmptyState
          icon={Search}
          title="Digite algo para buscar"
          description="Busque por processos, ferramentas, pessoas ou documentos."
        />
      ) : isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-12 w-full animate-pulse rounded bg-muted" />
          ))}
        </div>
      ) : (
        <Tabs defaultValue="processes">
          <TabsList>
            <TabsTrigger value="processes" className="gap-1.5">
              <GitBranch className="h-4 w-4" />
              Processos ({processCount})
            </TabsTrigger>
            <TabsTrigger value="tools" className="gap-1.5">
              <Wrench className="h-4 w-4" />
              Ferramentas ({toolCount})
            </TabsTrigger>
            <TabsTrigger value="people" className="gap-1.5">
              <Users className="h-4 w-4" />
              Pessoas ({personCount})
            </TabsTrigger>
            <TabsTrigger value="documents" className="gap-1.5">
              <FileText className="h-4 w-4" />
              Documentos ({docCount})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="processes" className="mt-4">
            {processCount > 0 ? (
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Área</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data!.processes.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell>
                          <Link
                            href={`/areas/${p.areaId}`}
                            className="font-medium hover:underline"
                          >
                            {p.name}
                          </Link>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {p.areaName}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {p.type === "systemic" ? "Sistêmico" : "Manual"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              p.status === "active"
                                ? "default"
                                : p.status === "inactive"
                                  ? "secondary"
                                  : "outline"
                            }
                          >
                            {p.status === "active"
                              ? "Ativo"
                              : p.status === "inactive"
                                ? "Inativo"
                                : "Rascunho"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <EmptyState
                icon={GitBranch}
                title="Nenhum processo encontrado"
              />
            )}
          </TabsContent>

          <TabsContent value="tools" className="mt-4">
            {toolCount > 0 ? (
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Descrição</TableHead>
                      <TableHead>Categoria</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data!.tools.map((t) => (
                      <TableRow key={t.id}>
                        <TableCell className="font-medium">{t.name}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {t.description || "-"}
                        </TableCell>
                        <TableCell>
                          {t.category ? (
                            <Badge variant="secondary">{t.category}</Badge>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <EmptyState
                icon={Wrench}
                title="Nenhuma ferramenta encontrada"
              />
            )}
          </TabsContent>

          <TabsContent value="people" className="mt-4">
            {personCount > 0 ? (
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Cargo</TableHead>
                      <TableHead>Departamento</TableHead>
                      <TableHead>E-mail</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data!.people.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell className="font-medium">{p.name}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {p.role || "-"}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {p.department || "-"}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {p.email || "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <EmptyState icon={Users} title="Nenhuma pessoa encontrada" />
            )}
          </TabsContent>

          <TabsContent value="documents" className="mt-4">
            {docCount > 0 ? (
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Título</TableHead>
                      <TableHead>Descrição</TableHead>
                      <TableHead>Tipo</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data!.documents.map((d) => (
                      <TableRow key={d.id}>
                        <TableCell className="font-medium">{d.title}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {d.description || "-"}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {docTypeLabels[d.type] || d.type}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <EmptyState
                icon={FileText}
                title="Nenhum documento encontrado"
              />
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 space-y-4">
          <div className="h-8 w-48 animate-pulse rounded bg-muted" />
          <div className="h-12 w-full animate-pulse rounded bg-muted" />
        </div>
      }
    >
      <SearchResults />
    </Suspense>
  );
}
