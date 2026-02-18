import { FastifyInstance } from "fastify";
import { toolsController } from "../controllers/tools.controller.js";

const toolSchema = {
  type: "object" as const,
  properties: {
    id: { type: "integer" },
    name: { type: "string" },
    description: { type: "string", nullable: true },
    category: { type: "string", nullable: true },
    createdAt: { type: "string" },
    updatedAt: { type: "string" },
  },
};

const errorSchema = {
  type: "object" as const,
  properties: {
    error: { type: "string" },
  },
};

export async function toolRoutes(app: FastifyInstance) {
  app.get("/tools", {
    schema: {
      tags: ["Tools"],
      summary: "Listar todas as ferramentas",
      response: { 200: { type: "array", items: toolSchema } },
    },
    handler: toolsController.list,
  });

  app.post("/tools", {
    schema: {
      tags: ["Tools"],
      summary: "Criar nova ferramenta",
      body: {
        type: "object",
        required: ["name"],
        properties: {
          name: { type: "string", description: "Nome da ferramenta" },
          description: { type: "string", description: "Descrição da ferramenta" },
          category: { type: "string", description: "Categoria da ferramenta" },
        },
      },
      response: { 201: toolSchema, 400: errorSchema },
    },
    handler: toolsController.create,
  });

  app.put("/tools/:id", {
    schema: {
      tags: ["Tools"],
      summary: "Atualizar ferramenta",
      params: {
        type: "object",
        properties: { id: { type: "integer", description: "ID da ferramenta" } },
        required: ["id"],
      },
      body: {
        type: "object",
        properties: {
          name: { type: "string" },
          description: { type: "string" },
          category: { type: "string" },
        },
      },
      response: { 200: toolSchema, 404: errorSchema },
    },
    handler: toolsController.update,
  });

  app.delete("/tools/:id", {
    schema: {
      tags: ["Tools"],
      summary: "Excluir ferramenta",
      params: {
        type: "object",
        properties: { id: { type: "integer", description: "ID da ferramenta" } },
        required: ["id"],
      },
      response: {
        204: { type: "null", description: "Ferramenta excluída com sucesso" },
        404: errorSchema,
      },
    },
    handler: toolsController.delete,
  });
}
