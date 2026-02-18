import { toolsRepository } from "../repositories/tools.repository.js";

export const toolsService = {
  listAll() {
    return toolsRepository.findAll();
  },

  getById(id: number) {
    return toolsRepository.findById(id);
  },

  create(data: { name: string; description?: string; category?: string }) {
    return toolsRepository.create({
      name: data.name.trim(),
      description: data.description?.trim() || null,
      category: data.category?.trim() || null,
    });
  },

  update(id: number, body: { name?: string; description?: string; category?: string }) {
    const existing = toolsRepository.findById(id);
    if (!existing) return null;

    return toolsRepository.update(id, {
      name: body.name?.trim() ?? existing.name,
      description: body.description !== undefined ? body.description?.trim() || null : existing.description,
      category: body.category !== undefined ? body.category?.trim() || null : existing.category,
    });
  },

  delete(id: number) {
    const existing = toolsRepository.findById(id);
    if (!existing) return false;
    toolsRepository.delete(id);
    return true;
  },
};
