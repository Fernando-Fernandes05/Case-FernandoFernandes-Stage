import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { people } from "../db/schema.js";

export const peopleRepository = {
  findAll() {
    return db.select().from(people).all();
  },

  findById(id: number) {
    return db.select().from(people).where(eq(people.id, id)).get();
  },

  create(data: { name: string; role: string | null; department: string | null; email: string | null }) {
    return db.insert(people).values(data).returning().get();
  },

  update(id: number, data: { name?: string; role?: string | null; department?: string | null; email?: string | null }) {
    return db.update(people).set(data).where(eq(people.id, id)).returning().get();
  },

  delete(id: number) {
    db.delete(people).where(eq(people.id, id)).run();
  },
};
