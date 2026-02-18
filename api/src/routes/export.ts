import { FastifyInstance } from "fastify";
import { exportController } from "../controllers/export.controller.js";

export async function exportRoutes(app: FastifyInstance) {
  app.get("/export/pdf", {
    schema: {
      tags: ["Export"],
      summary: "Exportar processos em PDF",
      querystring: {
        type: "object",
        properties: {
          areaId: { type: "integer", description: "Filtrar por área (opcional)" },
        },
      },
      response: {
        200: { type: "string", format: "binary", description: "Arquivo PDF" },
        404: { type: "object", properties: { error: { type: "string" } } },
      },
    },
    handler: exportController.generatePdf,
  });

  app.get("/export/excel", {
    schema: {
      tags: ["Export"],
      summary: "Exportar processos em Excel",
      querystring: {
        type: "object",
        properties: {
          areaId: { type: "integer", description: "Filtrar por área (opcional)" },
        },
      },
      response: {
        200: { type: "string", format: "binary", description: "Arquivo Excel (.xlsx)" },
        404: { type: "object", properties: { error: { type: "string" } } },
      },
    },
    handler: exportController.generateExcel,
  });
}
