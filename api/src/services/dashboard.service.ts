import { eq, count, desc, sql } from "drizzle-orm";
import { db } from "../db/index.js";
import { areas, processes, tools, people, documents } from "../db/schema.js";

export const dashboardService = {
  getMetrics() {
    const totalAreas = db.select({ value: count() }).from(areas).get()?.value ?? 0;
    const totalProcesses = db.select({ value: count() }).from(processes).get()?.value ?? 0;
    const totalSubprocesses = db
      .select({ value: count() })
      .from(processes)
      .where(sql`${processes.parentId} IS NOT NULL`)
      .get()?.value ?? 0;
    const totalTools = db.select({ value: count() }).from(tools).get()?.value ?? 0;
    const totalPeople = db.select({ value: count() }).from(people).get()?.value ?? 0;
    const totalDocuments = db.select({ value: count() }).from(documents).get()?.value ?? 0;

    const statusRows = db
      .select({ status: processes.status, count: count() })
      .from(processes)
      .groupBy(processes.status)
      .all();

    const processesByStatus: Record<string, number> = { active: 0, inactive: 0, draft: 0 };
    for (const row of statusRows) {
      processesByStatus[row.status] = row.count;
    }

    const typeRows = db
      .select({ type: processes.type, count: count() })
      .from(processes)
      .groupBy(processes.type)
      .all();

    const processesByType: Record<string, number> = { systemic: 0, manual: 0 };
    for (const row of typeRows) {
      processesByType[row.type] = row.count;
    }

    const processesByArea = db
      .select({
        areaId: areas.id,
        areaName: areas.name,
        count: count(processes.id),
      })
      .from(areas)
      .leftJoin(processes, eq(areas.id, processes.areaId))
      .groupBy(areas.id)
      .all();

    const recentProcesses = db
      .select({
        id: processes.id,
        name: processes.name,
        areaName: areas.name,
        updatedAt: processes.updatedAt,
      })
      .from(processes)
      .innerJoin(areas, eq(processes.areaId, areas.id))
      .orderBy(desc(processes.updatedAt))
      .limit(5)
      .all();

    return {
      totalAreas,
      totalProcesses,
      totalSubprocesses,
      totalTools,
      totalPeople,
      totalDocuments,
      processesByStatus,
      processesByType,
      processesByArea,
      recentProcesses,
    };
  },
};
