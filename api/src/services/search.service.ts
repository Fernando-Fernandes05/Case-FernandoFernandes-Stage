import { like, eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { processes, tools, people, documents, areas } from "../db/schema.js";

export const searchService = {
  search(query: string) {
    const searchTerm = `%${query.trim()}%`;

    const matchedProcesses = db
      .select({
        id: processes.id,
        name: processes.name,
        description: processes.description,
        type: processes.type,
        status: processes.status,
        areaId: processes.areaId,
        areaName: areas.name,
        updatedAt: processes.updatedAt,
      })
      .from(processes)
      .innerJoin(areas, eq(processes.areaId, areas.id))
      .where(like(processes.name, searchTerm))
      .all();

    const matchedTools = db
      .select()
      .from(tools)
      .where(like(tools.name, searchTerm))
      .all();

    const matchedPeople = db
      .select()
      .from(people)
      .where(like(people.name, searchTerm))
      .all();

    const matchedDocuments = db
      .select()
      .from(documents)
      .where(like(documents.title, searchTerm))
      .all();

    return {
      processes: matchedProcesses,
      tools: matchedTools,
      people: matchedPeople,
      documents: matchedDocuments,
    };
  },
};
