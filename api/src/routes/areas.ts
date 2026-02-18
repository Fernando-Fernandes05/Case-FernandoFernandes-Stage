import { FastifyInstance } from "fastify";
import { areasController } from "../controllers/areas.controller.js";

const areaSchema = {
  type: "object" as const,
  properties: {
    id: { type: "integer" },
    name: { type: "string" },
    description: { type: "string", nullable: true },
    createdAt: { type: "string" },
    updatedAt: { type: "string" },
  },
};

const areaWithCountSchema = {
  type: "object" as const,
  properties: {
    ...areaSchema.properties,
    processCount: { type: "integer", description: "Quantidade de processos na área" },
  },
};

const errorSchema = {
  type: "object" as const,
  properties: {
    error: { type: "string" },
  },
};

export async function areaRoutes(app: FastifyInstance) {
  app.get("/areas", {
    schema: {
      tags: ["Areas"],
      summary: "Listar todas as áreas",
      response: {
        200: { type: "array", items: areaWithCountSchema },
      },
    },
    handler: areasController.list,
  });

  app.get("/areas/:id", {
    schema: {
      tags: ["Areas"],
      summary: "Buscar área por ID",
      params: {
        type: "object",
        properties: { id: { type: "integer", description: "ID da área" } },
        required: ["id"],
      },
      response: { 200: areaSchema, 404: errorSchema },
    },
    handler: areasController.getById,
  });

  app.post("/areas", {
    schema: {
      tags: ["Areas"],
      summary: "Criar nova área",
      body: {
        type: "object",
        required: ["name"],
        properties: {
          name: { type: "string", description: "Nome da área" },
          description: { type: "string", description: "Descrição da área" },
        },
      },
      response: { 201: areaSchema, 400: errorSchema },
    },
    handler: areasController.create,
  });

  app.put("/areas/:id", {
    schema: {
      tags: ["Areas"],
      summary: "Atualizar área",
      params: {
        type: "object",
        properties: { id: { type: "integer", description: "ID da área" } },
        required: ["id"],
      },
      body: {
        type: "object",
        properties: {
          name: { type: "string" },
          description: { type: "string" },
        },
      },
      response: { 200: areaSchema, 404: errorSchema },
    },
    handler: areasController.update,
  });

  app.delete("/areas/:id", {
    schema: {
      tags: ["Areas"],
      summary: "Excluir área",
      params: {
        type: "object",
        properties: { id: { type: "integer", description: "ID da área" } },
        required: ["id"],
      },
      response: {
        204: { type: "null", description: "Área excluída com sucesso" },
        404: errorSchema,
      },
    },
    handler: areasController.delete,
  });

  app.get("/areas/:id/tree", {
    schema: {
      tags: ["Areas"],
      summary: "Obter árvore hierárquica da área",
      description: "Retorna a área com todos os seus processos organizados em árvore",
      params: {
        type: "object",
        properties: { id: { type: "integer", description: "ID da área" } },
        required: ["id"],
      },
      response: { 404: errorSchema },
    },
    handler: areasController.getTree,
  });
}
