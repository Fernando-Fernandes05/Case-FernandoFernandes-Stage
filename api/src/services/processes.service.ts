import { processesRepository } from "../repositories/processes.repository.js";
import { areasRepository } from "../repositories/areas.repository.js";
import { toolsRepository } from "../repositories/tools.repository.js";
import { peopleRepository } from "../repositories/people.repository.js";
import { documentsRepository } from "../repositories/documents.repository.js";

export const processesService = {
  listAll(areaId?: number) {
    return processesRepository.findAll(areaId);
  },

  getById(id: number) {
    const process = processesRepository.findByIdWithArea(id);
    if (!process) return null;

    const attachedTools = processesRepository.findAttachedTools(id);
    const attachedPeople = processesRepository.findAttachedPeople(id);
    const attachedDocuments = processesRepository.findAttachedDocuments(id);
    const children = processesRepository.findChildren(id);

    return {
      ...process,
      tools: attachedTools,
      people: attachedPeople,
      documents: attachedDocuments,
      children,
    };
  },

  create(data: {
    areaId: number;
    parentId?: number;
    name: string;
    description?: string;
    type?: string;
    status?: string;
    sortOrder?: number;
  }) {
    const area = areasRepository.findById(Number(data.areaId));
    if (!area) return { error: "Area not found" };

    if (data.parentId) {
      const parent = processesRepository.findById(Number(data.parentId));
      if (!parent) return { error: "Parent process not found" };
    }

    return processesRepository.create({
      areaId: Number(data.areaId),
      parentId: data.parentId ? Number(data.parentId) : null,
      name: data.name.trim(),
      description: data.description?.trim() || null,
      type: (data.type as any) || "manual",
      status: (data.status as any) || "active",
      sortOrder: data.sortOrder ?? 0,
    });
  },

  update(id: number, body: {
    areaId?: number;
    parentId?: number | null;
    name?: string;
    description?: string;
    type?: string;
    status?: string;
    sortOrder?: number;
  }) {
    const existing = processesRepository.findById(id);
    if (!existing) return { error: "Process not found", status: 404 };

    if (body.areaId) {
      const area = areasRepository.findById(Number(body.areaId));
      if (!area) return { error: "Area not found", status: 400 };
    }

    if (body.parentId) {
      if (body.parentId === id) {
        return { error: "Process cannot be its own parent", status: 400 };
      }
      const parent = processesRepository.findById(Number(body.parentId));
      if (!parent) return { error: "Parent process not found", status: 400 };
    }

    const now = new Date().toISOString().replace("T", " ").slice(0, 19);
    return processesRepository.update(id, {
      areaId: body.areaId ? Number(body.areaId) : existing.areaId,
      parentId: body.parentId !== undefined
        ? body.parentId ? Number(body.parentId) : null
        : existing.parentId,
      name: body.name?.trim() ?? existing.name,
      description: body.description !== undefined ? body.description?.trim() || null : existing.description,
      type: body.type !== undefined ? (body.type as any) : existing.type,
      status: body.status !== undefined ? (body.status as any) : existing.status,
      sortOrder: body.sortOrder ?? existing.sortOrder,
      updatedAt: now,
    });
  },

  delete(id: number) {
    const existing = processesRepository.findById(id);
    if (!existing) return false;
    processesRepository.delete(id);
    return true;
  },

  attachTool(processId: number, toolId: number) {
    const process = processesRepository.findById(processId);
    if (!process) return { error: "Process not found", status: 404 };

    const tool = toolsRepository.findById(toolId);
    if (!tool) return { error: "Tool not found", status: 404 };

    const existing = processesRepository.findToolAttachment(processId, toolId);
    if (existing) return { error: "Tool already attached", status: 409 };

    return processesRepository.attachTool(processId, toolId);
  },

  detachTool(processId: number, toolId: number) {
    const existing = processesRepository.findToolAttachment(processId, toolId);
    if (!existing) return { error: "Tool attachment not found", status: 404 };

    processesRepository.detachTool(processId, toolId);
    return true;
  },

  attachPerson(processId: number, personId: number, role?: string) {
    const process = processesRepository.findById(processId);
    if (!process) return { error: "Process not found", status: 404 };

    const person = peopleRepository.findById(personId);
    if (!person) return { error: "Person not found", status: 404 };

    const existing = processesRepository.findPersonAttachment(processId, personId);
    if (existing) return { error: "Person already attached", status: 409 };

    return processesRepository.attachPerson(processId, personId, role?.trim() || null);
  },

  detachPerson(processId: number, personId: number) {
    const existing = processesRepository.findPersonAttachment(processId, personId);
    if (!existing) return { error: "Person attachment not found", status: 404 };

    processesRepository.detachPerson(processId, personId);
    return true;
  },

  attachDocument(processId: number, documentId: number) {
    const process = processesRepository.findById(processId);
    if (!process) return { error: "Process not found", status: 404 };

    const doc = documentsRepository.findById(documentId);
    if (!doc) return { error: "Document not found", status: 404 };

    const existing = processesRepository.findDocumentAttachment(processId, documentId);
    if (existing) return { error: "Document already attached", status: 409 };

    return processesRepository.attachDocument(processId, documentId);
  },

  detachDocument(processId: number, documentId: number) {
    const existing = processesRepository.findDocumentAttachment(processId, documentId);
    if (!existing) return { error: "Document attachment not found", status: 404 };

    processesRepository.detachDocument(processId, documentId);
    return true;
  },
};
