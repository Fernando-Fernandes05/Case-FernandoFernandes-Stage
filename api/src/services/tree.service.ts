import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import {
  processes,
  tools,
  people,
  documents,
  processTools,
  processPeople,
  processDocuments,
} from "../db/schema.js";

export interface ProcessTreeNode {
  id: number;
  areaId: number;
  parentId: number | null;
  name: string;
  description: string | null;
  type: string;
  status: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  tools: {
    id: number;
    name: string;
    description: string | null;
    category: string | null;
  }[];
  people: {
    id: number;
    name: string;
    role: string | null;
    department: string | null;
    email: string | null;
    pivotRole: string | null;
  }[];
  documents: {
    id: number;
    title: string;
    description: string | null;
    url: string | null;
    type: string;
  }[];
  children: ProcessTreeNode[];
}

/**
 * Builds a nested process tree for a given area (or all areas).
 * Uses exactly 4 queries to avoid N+1:
 *   1. All processes (filtered by areaId if provided)
 *   2. All process-tool associations (with tool data)
 *   3. All process-people associations (with person data)
 *   4. All process-document associations (with document data)
 */
export function buildTree(areaId?: number): ProcessTreeNode[] {
  // 1. Fetch processes
  const processRows = areaId
    ? db.select().from(processes).where(eq(processes.areaId, areaId)).all()
    : db.select().from(processes).all();

  if (processRows.length === 0) return [];

  const processIds = processRows.map((p) => p.id);

  // 2. Fetch all tool associations for these processes
  const toolRows = db
    .select({
      processId: processTools.processId,
      toolId: tools.id,
      name: tools.name,
      description: tools.description,
      category: tools.category,
    })
    .from(processTools)
    .innerJoin(tools, eq(processTools.toolId, tools.id))
    .all();

  // 3. Fetch all people associations for these processes
  const peopleRows = db
    .select({
      processId: processPeople.processId,
      personId: people.id,
      name: people.name,
      role: people.role,
      department: people.department,
      email: people.email,
      pivotRole: processPeople.role,
    })
    .from(processPeople)
    .innerJoin(people, eq(processPeople.personId, people.id))
    .all();

  // 4. Fetch all document associations for these processes
  const documentRows = db
    .select({
      processId: processDocuments.processId,
      documentId: documents.id,
      title: documents.title,
      description: documents.description,
      url: documents.url,
      type: documents.type,
    })
    .from(processDocuments)
    .innerJoin(documents, eq(processDocuments.documentId, documents.id))
    .all();

  // Build lookup maps for junction data
  const processIdSet = new Set(processIds);

  const toolsByProcess = new Map<number, ProcessTreeNode["tools"]>();
  for (const row of toolRows) {
    if (!processIdSet.has(row.processId)) continue;
    if (!toolsByProcess.has(row.processId)) {
      toolsByProcess.set(row.processId, []);
    }
    toolsByProcess.get(row.processId)!.push({
      id: row.toolId,
      name: row.name,
      description: row.description,
      category: row.category,
    });
  }

  const peopleByProcess = new Map<number, ProcessTreeNode["people"]>();
  for (const row of peopleRows) {
    if (!processIdSet.has(row.processId)) continue;
    if (!peopleByProcess.has(row.processId)) {
      peopleByProcess.set(row.processId, []);
    }
    peopleByProcess.get(row.processId)!.push({
      id: row.personId,
      name: row.name,
      role: row.role,
      department: row.department,
      email: row.email,
      pivotRole: row.pivotRole,
    });
  }

  const documentsByProcess = new Map<number, ProcessTreeNode["documents"]>();
  for (const row of documentRows) {
    if (!processIdSet.has(row.processId)) continue;
    if (!documentsByProcess.has(row.processId)) {
      documentsByProcess.set(row.processId, []);
    }
    documentsByProcess.get(row.processId)!.push({
      id: row.documentId,
      title: row.title,
      description: row.description,
      url: row.url,
      type: row.type,
    });
  }

  // Build flat node map
  const nodeMap = new Map<number, ProcessTreeNode>();
  for (const p of processRows) {
    nodeMap.set(p.id, {
      ...p,
      tools: toolsByProcess.get(p.id) ?? [],
      people: peopleByProcess.get(p.id) ?? [],
      documents: documentsByProcess.get(p.id) ?? [],
      children: [],
    });
  }

  // Assemble tree: link children to parents
  const roots: ProcessTreeNode[] = [];
  for (const node of nodeMap.values()) {
    if (node.parentId && nodeMap.has(node.parentId)) {
      nodeMap.get(node.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  // Sort children by sortOrder at every level
  const sortChildren = (nodes: ProcessTreeNode[]) => {
    nodes.sort((a, b) => a.sortOrder - b.sortOrder);
    for (const n of nodes) {
      if (n.children.length > 0) sortChildren(n.children);
    }
  };
  sortChildren(roots);

  return roots;
}
