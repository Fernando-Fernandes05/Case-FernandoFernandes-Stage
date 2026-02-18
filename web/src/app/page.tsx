"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Building2,
  GitBranch,
  Wrench,
  Users,
  FileText,
  Layers,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SearchBar } from "@/components/layout/search-bar";
import { api } from "@/lib/api";
import type { DashboardData } from "@/types";

function StatCard({
  title,
  value,
  icon: Icon,
  loading,
}: {
  title: string;
  value?: number;
  icon: React.ComponentType<{ className?: string }>;
  loading: boolean;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-8 w-16 animate-pulse rounded bg-muted" />
        ) : (
          <p className="text-2xl font-bold">{value ?? 0}</p>
        )}
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { data, isLoading } = useQuery<DashboardData>({
    queryKey: ["dashboard"],
    queryFn: api.dashboard,
  });

  const maxByArea = Math.max(
    ...(data?.processesByArea?.map((a) => a.count) ?? [1])
  );

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <SearchBar />
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Áreas"
          value={data?.totalAreas}
          icon={Building2}
          loading={isLoading}
        />
        <StatCard
          title="Processos"
          value={data?.totalProcesses}
          icon={GitBranch}
          loading={isLoading}
        />
        <StatCard
          title="Ferramentas"
          value={data?.totalTools}
          icon={Wrench}
          loading={isLoading}
        />
        <StatCard
          title="Pessoas"
          value={data?.totalPeople}
          icon={Users}
          loading={isLoading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Processes by Area */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Processos por Área</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="space-y-1">
                  <div className="h-4 w-24 animate-pulse rounded bg-muted" />
                  <div className="h-5 w-full animate-pulse rounded bg-muted" />
                </div>
              ))
            ) : data?.processesByArea?.length ? (
              data.processesByArea.map((item) => (
                <div key={item.areaId} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{item.areaName}</span>
                    <span className="text-muted-foreground">{item.count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-foreground transition-all"
                      style={{
                        width: `${(item.count / maxByArea) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                Nenhuma área cadastrada.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Processes by Type */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Processos por Tipo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              <div className="h-8 w-full animate-pulse rounded bg-muted" />
            ) : (
              <>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-foreground" />
                    <span className="text-sm">
                      Sistêmico ({data?.processesByType?.systemic ?? 0})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-muted-foreground" />
                    <span className="text-sm">
                      Manual ({data?.processesByType?.manual ?? 0})
                    </span>
                  </div>
                </div>
                {(() => {
                  const systemic = data?.processesByType?.systemic ?? 0;
                  const manual = data?.processesByType?.manual ?? 0;
                  const total = systemic + manual || 1;
                  return (
                    <div className="flex h-4 rounded-full overflow-hidden bg-muted">
                      <div
                        className="bg-foreground transition-all"
                        style={{ width: `${(systemic / total) * 100}%` }}
                      />
                      <div
                        className="bg-muted-foreground transition-all"
                        style={{ width: `${(manual / total) * 100}%` }}
                      />
                    </div>
                  );
                })()}

                <div className="space-y-2 pt-2">
                  <p className="text-sm font-medium">Por Status</p>
                  {Object.entries(data?.processesByStatus ?? {}).map(
                    ([status, count]) => (
                      <div
                        key={status}
                        className="flex justify-between text-sm"
                      >
                        <span className="capitalize text-muted-foreground">
                          {status === "active"
                            ? "Ativo"
                            : status === "inactive"
                              ? "Inativo"
                              : "Rascunho"}
                        </span>
                        <span className="font-medium">{count}</span>
                      </div>
                    )
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Atividade Recente</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-5 w-full animate-pulse rounded bg-muted" />
              ))}
            </div>
          ) : data?.recentProcesses?.length ? (
            <div className="space-y-3">
              {data.recentProcesses.map((proc) => (
                <div
                  key={proc.id}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{proc.name}</span>
                    <span className="text-muted-foreground">
                      em {proc.areaName}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(proc.updatedAt).toLocaleDateString("pt-BR")}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Nenhuma atividade recente.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
