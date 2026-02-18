import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { documents } from "../db/schema.js";

export const documentsRepository = {
  findAll() {
    return db.select().from(documents).all();
  },

  findById(id: number) {
    return db.select().from(documents).where(eq(documents.id, id)).get();
  },

  create(data: { title: string; description: string | null; url: string | null; type: "procedure" | "policy" | "form" | "reference" | "other" }) {
    return db.insert(documents).values(data).returning().get();
  },

  update(id: number, data: { title?: string; description?: string | null; url?: string | null; type?: "procedure" | "policy" | "form" | "reference" | "other" }) {
    return db.update(documents).set(data).where(eq(documents.id, id)).returning().get();
  },

  delete(id: number) {
    db.delete(documents).where(eq(documents.id, id)).run();
  },
};
