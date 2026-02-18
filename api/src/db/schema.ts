import { sqliteTable, text, integer, uniqueIndex } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

/** Áreas/departamentos da empresa */
export const areas = sqliteTable("areas", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  description: text("description"),
  createdAt: text("created_at")
    .default(sql`(datetime('now'))`)
    .notNull(),
  updatedAt: text("updated_at")
    .default(sql`(datetime('now'))`)
    .notNull(),
});

/** Processos e subprocessos (hierarquia via parent_id) */
export const processes = sqliteTable("processes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  areaId: integer("area_id")
    .notNull()
    .references(() => areas.id, { onDelete: "cascade" }),
  parentId: integer("parent_id").references((): any => processes.id, {
    onDelete: "cascade",
  }),
  name: text("name").notNull(),
  description: text("description"),
  type: text("type", { enum: ["systemic", "manual"] })
    .notNull()
    .default("manual"),
  status: text("status", { enum: ["active", "inactive", "draft"] })
    .notNull()
    .default("active"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: text("created_at")
    .default(sql`(datetime('now'))`)
    .notNull(),
  updatedAt: text("updated_at")
    .default(sql`(datetime('now'))`)
    .notNull(),
});

/** Ferramentas/sistemas utilizados nos processos */
export const tools = sqliteTable("tools", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category"),
  createdAt: text("created_at")
    .default(sql`(datetime('now'))`)
    .notNull(),
});

/** Pessoas responsáveis pelos processos */
export const people = sqliteTable("people", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  role: text("role"),
  department: text("department"),
  email: text("email"),
  createdAt: text("created_at")
    .default(sql`(datetime('now'))`)
    .notNull(),
});

/** Documentação associada aos processos */
export const documents = sqliteTable("documents", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  description: text("description"),
  url: text("url"),
  type: text("type", {
    enum: ["procedure", "policy", "form", "reference", "other"],
  })
    .notNull()
    .default("other"),
  createdAt: text("created_at")
    .default(sql`(datetime('now'))`)
    .notNull(),
});

/** Relação N:N entre processos e ferramentas */
export const processTools = sqliteTable(
  "process_tools",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    processId: integer("process_id")
      .notNull()
      .references(() => processes.id, { onDelete: "cascade" }),
    toolId: integer("tool_id")
      .notNull()
      .references(() => tools.id, { onDelete: "cascade" }),
  },
  (table) => [
    uniqueIndex("process_tools_unique").on(table.processId, table.toolId),
  ]
);

/** Relação N:N entre processos e pessoas */
export const processPeople = sqliteTable(
  "process_people",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    processId: integer("process_id")
      .notNull()
      .references(() => processes.id, { onDelete: "cascade" }),
    personId: integer("person_id")
      .notNull()
      .references(() => people.id, { onDelete: "cascade" }),
    role: text("role"),
  },
  (table) => [
    uniqueIndex("process_people_unique").on(table.processId, table.personId),
  ]
);

/** Relação N:N entre processos e documentos */
export const processDocuments = sqliteTable(
  "process_documents",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    processId: integer("process_id")
      .notNull()
      .references(() => processes.id, { onDelete: "cascade" }),
    documentId: integer("document_id")
      .notNull()
      .references(() => documents.id, { onDelete: "cascade" }),
  },
  (table) => [
    uniqueIndex("process_documents_unique").on(
      table.processId,
      table.documentId
    ),
  ]
);
