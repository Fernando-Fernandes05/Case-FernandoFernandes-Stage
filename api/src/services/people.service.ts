import { peopleRepository } from "../repositories/people.repository.js";

export const peopleService = {
  listAll() {
    return peopleRepository.findAll();
  },

  getById(id: number) {
    return peopleRepository.findById(id);
  },

  create(data: { name: string; role?: string; department?: string; email?: string }) {
    return peopleRepository.create({
      name: data.name.trim(),
      role: data.role?.trim() || null,
      department: data.department?.trim() || null,
      email: data.email?.trim() || null,
    });
  },

  update(id: number, body: { name?: string; role?: string; department?: string; email?: string }) {
    const existing = peopleRepository.findById(id);
    if (!existing) return null;

    return peopleRepository.update(id, {
      name: body.name?.trim() ?? existing.name,
      role: body.role !== undefined ? body.role?.trim() || null : existing.role,
      department: body.department !== undefined ? body.department?.trim() || null : existing.department,
      email: body.email !== undefined ? body.email?.trim() || null : existing.email,
    });
  },

  delete(id: number) {
    const existing = peopleRepository.findById(id);
    if (!existing) return false;
    peopleRepository.delete(id);
    return true;
  },
};
