export interface Area {
  id: number;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  processCount?: number;
}

export interface Process {
  id: number;
  areaId: number;
  areaName?: string;
  parentId: number | null;
  name: string;
  description: string | null;
  type: "systemic" | "manual";
  status: "active" | "inactive" | "draft";
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProcessDetail extends Process {
  tools: Tool[];
  people: PersonWithRole[];
  documents: Document[];
  children: Process[];
}

export interface ProcessTreeNode extends Process {
  tools: Tool[];
  people: PersonWithRole[];
  documents: Document[];
  children: ProcessTreeNode[];
}

export interface Tool {
  id: number;
  name: string;
  description: string | null;
  category: string | null;
  createdAt?: string;
}

export interface Person {
  id: number;
  name: string;
  role: string | null;
  department: string | null;
  email: string | null;
  createdAt?: string;
}

export interface PersonWithRole extends Person {
  pivotRole: string | null;
}

export interface Document {
  id: number;
  title: string;
  description: string | null;
  url: string | null;
  type: "procedure" | "policy" | "form" | "reference" | "other";
  createdAt?: string;
}

export interface DashboardData {
  totalAreas: number;
  totalProcesses: number;
  totalSubprocesses: number;
  totalTools: number;
  totalPeople: number;
  totalDocuments: number;
  processesByStatus: Record<string, number>;
  processesByType: Record<string, number>;
  processesByArea: Array<{ areaId: number; areaName: string; count: number }>;
  recentProcesses: Array<{ id: number; name: string; areaName: string; updatedAt: string }>;
}

export interface SearchResult {
  processes: Array<Process & { areaName: string }>;
  tools: Tool[];
  people: Person[];
  documents: Document[];
}
