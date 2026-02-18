import type {
  Area,
  Process,
  ProcessDetail,
  ProcessTreeNode,
  Tool,
  Person,
  Document,
  DashboardData,
  SearchResult,
} from "@/types";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const headers: Record<string, string> = { ...options?.headers as Record<string, string> };
  if (options?.body) {
    headers["Content-Type"] = "application/json";
  }
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || body.message || `Request failed: ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  // ── Areas ──────────────────────────────────────────────
  areas: {
    list: () => request<Area[]>("/areas"),
    get: (id: number) => request<Area>(`/areas/${id}`),
    tree: (id: number) =>
      request<{ area: Area; tree: ProcessTreeNode[] }>(`/areas/${id}/tree`),
    create: (data: Partial<Area>) =>
      request<Area>("/areas", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<Area>) =>
      request<Area>(`/areas/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/areas/${id}`, { method: "DELETE" }),
  },

  // ── Processes ──────────────────────────────────────────
  processes: {
    list: (areaId?: number) =>
      request<Process[]>(areaId ? `/processes?areaId=${areaId}` : "/processes"),
    get: (id: number) => request<ProcessDetail>(`/processes/${id}`),
    create: (data: Partial<Process>) =>
      request<Process>("/processes", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<Process>) =>
      request<Process>(`/processes/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/processes/${id}`, { method: "DELETE" }),

    // Attachments — Tools
    attachTool: (processId: number, toolId: number) =>
      request<void>(`/processes/${processId}/tools`, {
        method: "POST",
        body: JSON.stringify({ toolId }),
      }),
    detachTool: (processId: number, toolId: number) =>
      request<void>(`/processes/${processId}/tools/${toolId}`, {
        method: "DELETE",
      }),

    // Attachments — People
    attachPerson: (processId: number, personId: number, role?: string) =>
      request<void>(`/processes/${processId}/people`, {
        method: "POST",
        body: JSON.stringify({ personId, role }),
      }),
    detachPerson: (processId: number, personId: number) =>
      request<void>(`/processes/${processId}/people/${personId}`, {
        method: "DELETE",
      }),

    // Attachments — Documents
    attachDocument: (processId: number, documentId: number) =>
      request<void>(`/processes/${processId}/documents`, {
        method: "POST",
        body: JSON.stringify({ documentId }),
      }),
    detachDocument: (processId: number, documentId: number) =>
      request<void>(`/processes/${processId}/documents/${documentId}`, {
        method: "DELETE",
      }),
  },

  // ── Tools ──────────────────────────────────────────────
  tools: {
    list: () => request<Tool[]>("/tools"),
    create: (data: Partial<Tool>) =>
      request<Tool>("/tools", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<Tool>) =>
      request<Tool>(`/tools/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/tools/${id}`, { method: "DELETE" }),
  },

  // ── People ─────────────────────────────────────────────
  people: {
    list: () => request<Person[]>("/people"),
    create: (data: Partial<Person>) =>
      request<Person>("/people", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<Person>) =>
      request<Person>(`/people/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/people/${id}`, { method: "DELETE" }),
  },

  // ── Documents ──────────────────────────────────────────
  documents: {
    list: () => request<Document[]>("/documents"),
    create: (data: Partial<Document>) =>
      request<Document>("/documents", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<Document>) =>
      request<Document>(`/documents/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/documents/${id}`, { method: "DELETE" }),
  },

  // ── Search ─────────────────────────────────────────────
  search: (q: string) =>
    request<SearchResult>(`/search?q=${encodeURIComponent(q)}`),

  // ── Dashboard ──────────────────────────────────────────
  dashboard: () => request<DashboardData>("/dashboard"),

  // ── Exports ────────────────────────────────────────────
  exportPdfUrl: (areaId?: number) =>
    `${BASE_URL}/export/pdf${areaId ? `?areaId=${areaId}` : ""}`,
  exportExcelUrl: (areaId?: number) =>
    `${BASE_URL}/export/excel${areaId ? `?areaId=${areaId}` : ""}`,
};
