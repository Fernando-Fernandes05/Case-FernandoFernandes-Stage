import { FastifyInstance } from "fastify";
import { peopleController } from "../controllers/people.controller.js";

const personSchema = {
  type: "object" as const,
  properties: {
    id: { type: "integer" },
    name: { type: "string" },
    role: { type: "string", nullable: true },
    department: { type: "string", nullable: true },
    email: { type: "string", nullable: true },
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

export async function peopleRoutes(app: FastifyInstance) {
  app.get("/people", {
    schema: {
      tags: ["People"],
      summary: "Listar todas as pessoas",
      response: { 200: { type: "array", items: personSchema } },
    },
    handler: peopleController.list,
  });

  app.post("/people", {
    schema: {
      tags: ["People"],
      summary: "Criar nova pessoa",
      body: {
        type: "object",
        required: ["name"],
        properties: {
          name: { type: "string", description: "Nome da pessoa" },
          role: { type: "string", description: "Cargo/função" },
          department: { type: "string", description: "Departamento" },
          email: { type: "string", format: "email", description: "E-mail" },
        },
      },
      response: { 201: personSchema, 400: errorSchema },
    },
    handler: peopleController.create,
  });

  app.put("/people/:id", {
    schema: {
      tags: ["People"],
      summary: "Atualizar pessoa",
      params: {
        type: "object",
        properties: { id: { type: "integer", description: "ID da pessoa" } },
        required: ["id"],
      },
      body: {
        type: "object",
        properties: {
          name: { type: "string" },
          role: { type: "string" },
          department: { type: "string" },
          email: { type: "string", format: "email" },
        },
      },
      response: { 200: personSchema, 404: errorSchema },
    },
    handler: peopleController.update,
  });

  app.delete("/people/:id", {
    schema: {
      tags: ["People"],
      summary: "Excluir pessoa",
      params: {
        type: "object",
        properties: { id: { type: "integer", description: "ID da pessoa" } },
        required: ["id"],
      },
      response: {
        204: { type: "null", description: "Pessoa excluída com sucesso" },
        404: errorSchema,
      },
    },
    handler: peopleController.delete,
  });
}
