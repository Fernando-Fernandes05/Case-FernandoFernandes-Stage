import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { tools } from "../db/schema.js";

export const toolsRepository = {
  findAll() {
    return db.select().from(tools).all();
  },

  findById(id: number) {
    return db.select().from(tools).where(eq(tools.id, id)).get();
  },

  create(data: { name: string; description: string | null; category: string | null }) {
    return db.insert(tools).values(data).returning().get();
  },

  update(id: number, data: { name?: string; description?: string | null; category?: string | null }) {
    return db.update(tools).set(data).where(eq(tools.id, id)).returning().get();
  },

  delete(id: number) {
    db.delete(tools).where(eq(tools.id, id)).run();
  },
};
