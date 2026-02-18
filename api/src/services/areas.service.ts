import { areasRepository } from "../repositories/areas.repository.js";
import { buildTree } from "./tree.service.js";

export const areasService = {
  listAll() {
    return areasRepository.findAllWithProcessCount();
  },

  getById(id: number) {
    return areasRepository.findById(id);
  },

  create(data: { name: string; description?: string }) {
    return areasRepository.create({
      name: data.name.trim(),
      description: data.description?.trim() || null,
    });
  },

  update(id: number, body: { name?: string; description?: string }) {
    const existing = areasRepository.findById(id);
    if (!existing) return null;

    const now = new Date().toISOString().replace("T", " ").slice(0, 19);
    return areasRepository.update(id, {
      name: body.name?.trim() ?? existing.name,
      description: body.description !== undefined ? body.description?.trim() || null : existing.description,
      updatedAt: now,
    });
  },

  delete(id: number) {
    const existing = areasRepository.findById(id);
    if (!existing) return false;
    areasRepository.delete(id);
    return true;
  },

  getTree(id: number) {
    const area = areasRepository.findById(id);
    if (!area) return null;
    const tree = buildTree(id);
    return { area, tree };
  },
};
