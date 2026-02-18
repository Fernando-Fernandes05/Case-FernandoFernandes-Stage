import { eq, and } from "drizzle-orm";
import { db } from "../db/index.js";
import {
  processes,
  tools,
  people,
  documents,
  processTools,
  processPeople,
  processDocuments,
  areas,
} from "../db/schema.js";

export const processesRepository = {
  findAll(areaId?: number) {
    const query = db
      .select({
        id: processes.id,
        areaId: processes.areaId,
        areaName: areas.name,
        parentId: processes.parentId,
        name: processes.name,
        description: processes.description,
        type: processes.type,
        status: processes.status,
        sortOrder: processes.sortOrder,
        createdAt: processes.createdAt,
        updatedAt: processes.updatedAt,
      })
      .from(processes)
      .innerJoin(areas, eq(processes.areaId, areas.id));

    return areaId
      ? query.where(eq(processes.areaId, areaId)).all()
      : query.all();
  },

  findByIdWithArea(id: number) {
    return db
      .select({
        id: processes.id,
        areaId: processes.areaId,
        areaName: areas.name,
        parentId: processes.parentId,
        name: processes.name,
        description: processes.description,
        type: processes.type,
        status: processes.status,
        sortOrder: processes.sortOrder,
        createdAt: processes.createdAt,
        updatedAt: processes.updatedAt,
      })
      .from(processes)
      .innerJoin(areas, eq(processes.areaId, areas.id))
      .where(eq(processes.id, id))
      .get();
  },

  findById(id: number) {
    return db.select().from(processes).where(eq(processes.id, id)).get();
  },

  findChildren(parentId: number) {
    return db.select().from(processes).where(eq(processes.parentId, parentId)).all();
  },

  findAttachedTools(processId: number) {
    return db
      .select({
        id: tools.id,
        name: tools.name,
        description: tools.description,
        category: tools.category,
      })
      .from(processTools)
      .innerJoin(tools, eq(processTools.toolId, tools.id))
      .where(eq(processTools.processId, processId))
      .all();
  },

  findAttachedPeople(processId: number) {
    return db
      .select({
        id: people.id,
        name: people.name,
        role: people.role,
        department: people.department,
        email: people.email,
        pivotRole: processPeople.role,
      })
      .from(processPeople)
      .innerJoin(people, eq(processPeople.personId, people.id))
      .where(eq(processPeople.processId, processId))
      .all();
  },

  findAttachedDocuments(processId: number) {
    return db
      .select({
        id: documents.id,
        title: documents.title,
        description: documents.description,
        url: documents.url,
        type: documents.type,
      })
      .from(processDocuments)
      .innerJoin(documents, eq(processDocuments.documentId, documents.id))
      .where(eq(processDocuments.processId, processId))
      .all();
  },

  create(data: {
    areaId: number;
    parentId: number | null;
    name: string;
    description: string | null;
    type: "systemic" | "manual";
    status: "active" | "inactive" | "draft";
    sortOrder: number;
  }) {
    return db.insert(processes).values(data).returning().get();
  },

  update(id: number, data: Record<string, any>) {
    return db.update(processes).set(data).where(eq(processes.id, id)).returning().get();
  },

  delete(id: number) {
    db.delete(processes).where(eq(processes.id, id)).run();
  },

  // Tool attachment
  findToolAttachment(processId: number, toolId: number) {
    return db
      .select()
      .from(processTools)
      .where(and(eq(processTools.processId, processId), eq(processTools.toolId, toolId)))
      .get();
  },

  attachTool(processId: number, toolId: number) {
    return db.insert(processTools).values({ processId, toolId }).returning().get();
  },

  detachTool(processId: number, toolId: number) {
    db.delete(processTools)
      .where(and(eq(processTools.processId, processId), eq(processTools.toolId, toolId)))
      .run();
  },

  // Person attachment
  findPersonAttachment(processId: number, personId: number) {
    return db
      .select()
      .from(processPeople)
      .where(and(eq(processPeople.processId, processId), eq(processPeople.personId, personId)))
      .get();
  },

  attachPerson(processId: number, personId: number, role: string | null) {
    return db.insert(processPeople).values({ processId, personId, role }).returning().get();
  },

  detachPerson(processId: number, personId: number) {
    db.delete(processPeople)
      .where(and(eq(processPeople.processId, processId), eq(processPeople.personId, personId)))
      .run();
  },

  // Document attachment
  findDocumentAttachment(processId: number, documentId: number) {
    return db
      .select()
      .from(processDocuments)
      .where(and(eq(processDocuments.processId, processId), eq(processDocuments.documentId, documentId)))
      .get();
  },

  attachDocument(processId: number, documentId: number) {
    return db.insert(processDocuments).values({ processId, documentId }).returning().get();
  },

  detachDocument(processId: number, documentId: number) {
    db.delete(processDocuments)
      .where(and(eq(processDocuments.processId, processId), eq(processDocuments.documentId, documentId)))
      .run();
  },
};
