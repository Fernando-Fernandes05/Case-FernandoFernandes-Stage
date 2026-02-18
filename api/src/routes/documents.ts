import { FastifyInstance } from "fastify";
import { documentsController } from "../controllers/documents.controller.js";

const documentSchema = {
  type: "object" as const,
  properties: {
    id: { type: "integer" },
    title: { type: "string" },
    description: { type: "string", nullable: true },
    url: { type: "string", nullable: true },
    type: { type: "string", nullable: true },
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

export async function documentRoutes(app: FastifyInstance) {
  app.get("/documents", {
    schema: {
      tags: ["Documents"],
      summary: "Listar todos os documentos",
      response: { 200: { type: "array", items: documentSchema } },
    },
    handler: documentsController.list,
  });

  app.post("/documents", {
    schema: {
      tags: ["Documents"],
      summary: "Criar novo documento",
      body: {
        type: "object",
        required: ["title"],
        properties: {
          title: { type: "string", description: "Título do documento" },
          description: { type: "string", description: "Descrição do documento" },
          url: { type: "string", description: "URL do documento" },
          type: { type: "string", description: "Tipo do documento" },
        },
      },
      response: { 201: documentSchema, 400: errorSchema },
    },
    handler: documentsController.create,
  });

  app.put("/documents/:id", {
    schema: {
      tags: ["Documents"],
      summary: "Atualizar documento",
      params: {
        type: "object",
        properties: { id: { type: "integer", description: "ID do documento" } },
        required: ["id"],
      },
      body: {
        type: "object",
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          url: { type: "string" },
          type: { type: "string" },
        },
      },
      response: { 200: documentSchema, 404: errorSchema },
    },
    handler: documentsController.update,
  });

  app.delete("/documents/:id", {
    schema: {
      tags: ["Documents"],
      summary: "Excluir documento",
      params: {
        type: "object",
        properties: { id: { type: "integer", description: "ID do documento" } },
        required: ["id"],
      },
      response: {
        204: { type: "null", description: "Documento excluído com sucesso" },
        404: errorSchema,
      },
    },
    handler: documentsController.delete,
  });
}
