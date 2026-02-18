import { documentsRepository } from "../repositories/documents.repository.js";

export const documentsService = {
  listAll() {
    return documentsRepository.findAll();
  },

  getById(id: number) {
    return documentsRepository.findById(id);
  },

  create(data: { title: string; description?: string; url?: string; type?: string }) {
    return documentsRepository.create({
      title: data.title.trim(),
      description: data.description?.trim() || null,
      url: data.url?.trim() || null,
      type: (data.type as any) || "other",
    });
  },

  update(id: number, body: { title?: string; description?: string; url?: string; type?: string }) {
    const existing = documentsRepository.findById(id);
    if (!existing) return null;

    return documentsRepository.update(id, {
      title: body.title?.trim() ?? existing.title,
      description: body.description !== undefined ? body.description?.trim() || null : existing.description,
      url: body.url !== undefined ? body.url?.trim() || null : existing.url,
      type: body.type !== undefined ? (body.type as any) : existing.type,
    });
  },

  delete(id: number) {
    const existing = documentsRepository.findById(id);
    if (!existing) return false;
    documentsRepository.delete(id);
    return true;
  },
};
