import { eq, count } from "drizzle-orm";
import { db } from "../db/index.js";
import { areas, processes } from "../db/schema.js";

export const areasRepository = {
  findAllWithProcessCount() {
    return db
      .select({
        id: areas.id,
        name: areas.name,
        description: areas.description,
        createdAt: areas.createdAt,
        updatedAt: areas.updatedAt,
        processCount: count(processes.id),
      })
      .from(areas)
      .leftJoin(processes, eq(areas.id, processes.areaId))
      .groupBy(areas.id)
      .all();
  },

  findById(id: number) {
    return db.select().from(areas).where(eq(areas.id, id)).get();
  },

  create(data: { name: string; description: string | null }) {
    return db.insert(areas).values(data).returning().get();
  },

  update(id: number, data: { name?: string; description?: string | null; updatedAt: string }) {
    return db.update(areas).set(data).where(eq(areas.id, id)).returning().get();
  },

  delete(id: number) {
    db.delete(areas).where(eq(areas.id, id)).run();
  },
};
