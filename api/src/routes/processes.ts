import { FastifyInstance } from "fastify";
import { processesController } from "../controllers/processes.controller.js";

const processSchema = {
  type: "object" as const,
  properties: {
    id: { type: "integer" },
    areaId: { type: "integer" },
    parentId: { type: "integer", nullable: true },
    name: { type: "string" },
    description: { type: "string", nullable: true },
    type: { type: "string", nullable: true },
    status: { type: "string", nullable: true },
    sortOrder: { type: "integer" },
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

export async function processRoutes(app: FastifyInstance) {
  app.get("/processes", {
    schema: {
      tags: ["Processes"],
      summary: "Listar processos",
      querystring: {
        type: "object",
        properties: {
          areaId: { type: "integer", description: "Filtrar por área" },
        },
      },
      response: { 200: { type: "array", items: processSchema } },
    },
    handler: processesController.list,
  });

  app.get("/processes/:id", {
    schema: {
      tags: ["Processes"],
      summary: "Buscar processo por ID",
      params: {
        type: "object",
        properties: { id: { type: "integer", description: "ID do processo" } },
        required: ["id"],
      },
      response: { 200: processSchema, 404: errorSchema },
    },
    handler: processesController.getById,
  });

  app.post("/processes", {
    schema: {
      tags: ["Processes"],
      summary: "Criar novo processo",
      body: {
        type: "object",
        required: ["name", "areaId"],
        properties: {
          areaId: { type: "integer", description: "ID da área" },
          parentId: { type: "integer", description: "ID do processo pai (opcional)" },
          name: { type: "string", description: "Nome do processo" },
          description: { type: "string", description: "Descrição do processo" },
          type: { type: "string", description: "Tipo do processo" },
          status: { type: "string", description: "Status do processo" },
          sortOrder: { type: "integer", description: "Ordem de exibição" },
        },
      },
      response: { 201: processSchema, 400: errorSchema },
    },
    handler: processesController.create,
  });

  app.put("/processes/:id", {
    schema: {
      tags: ["Processes"],
      summary: "Atualizar processo",
      params: {
        type: "object",
        properties: { id: { type: "integer", description: "ID do processo" } },
        required: ["id"],
      },
      body: {
        type: "object",
        properties: {
          areaId: { type: "integer" },
          parentId: { type: "integer", nullable: true },
          name: { type: "string" },
          description: { type: "string" },
          type: { type: "string" },
          status: { type: "string" },
          sortOrder: { type: "integer" },
        },
      },
      response: { 200: processSchema, 400: errorSchema, 404: errorSchema },
    },
    handler: processesController.update,
  });

  app.delete("/processes/:id", {
    schema: {
      tags: ["Processes"],
      summary: "Excluir processo",
      params: {
        type: "object",
        properties: { id: { type: "integer", description: "ID do processo" } },
        required: ["id"],
      },
      response: {
        204: { type: "null", description: "Processo excluído com sucesso" },
        404: errorSchema,
      },
    },
    handler: processesController.delete,
  });

  // Tool attachments
  app.post("/processes/:id/tools", {
    schema: {
      tags: ["Processes"],
      summary: "Vincular ferramenta ao processo",
      params: {
        type: "object",
        properties: { id: { type: "integer", description: "ID do processo" } },
        required: ["id"],
      },
      body: {
        type: "object",
        required: ["toolId"],
        properties: {
          toolId: { type: "integer", description: "ID da ferramenta" },
        },
      },
      response: { 201: { type: "object", properties: { processId: { type: "integer" }, toolId: { type: "integer" } } }, 400: errorSchema },
    },
    handler: processesController.attachTool,
  });

  app.delete("/processes/:id/tools/:toolId", {
    schema: {
      tags: ["Processes"],
      summary: "Desvincular ferramenta do processo",
      params: {
        type: "object",
        properties: {
          id: { type: "integer", description: "ID do processo" },
          toolId: { type: "integer", description: "ID da ferramenta" },
        },
        required: ["id", "toolId"],
      },
      response: { 204: { type: "null", description: "Desvinculado com sucesso" }, 404: errorSchema },
    },
    handler: processesController.detachTool,
  });

  // Person attachments
  app.post("/processes/:id/people", {
    schema: {
      tags: ["Processes"],
      summary: "Vincular pessoa ao processo",
      params: {
        type: "object",
        properties: { id: { type: "integer", description: "ID do processo" } },
        required: ["id"],
      },
      body: {
        type: "object",
        required: ["personId"],
        properties: {
          personId: { type: "integer", description: "ID da pessoa" },
          role: { type: "string", description: "Papel da pessoa no processo" },
        },
      },
      response: { 201: { type: "object", properties: { processId: { type: "integer" }, personId: { type: "integer" }, role: { type: "string" } } }, 400: errorSchema },
    },
    handler: processesController.attachPerson,
  });

  app.delete("/processes/:id/people/:personId", {
    schema: {
      tags: ["Processes"],
      summary: "Desvincular pessoa do processo",
      params: {
        type: "object",
        properties: {
          id: { type: "integer", description: "ID do processo" },
          personId: { type: "integer", description: "ID da pessoa" },
        },
        required: ["id", "personId"],
      },
      response: { 204: { type: "null", description: "Desvinculado com sucesso" }, 404: errorSchema },
    },
    handler: processesController.detachPerson,
  });

  // Document attachments
  app.post("/processes/:id/documents", {
    schema: {
      tags: ["Processes"],
      summary: "Vincular documento ao processo",
      params: {
        type: "object",
        properties: { id: { type: "integer", description: "ID do processo" } },
        required: ["id"],
      },
      body: {
        type: "object",
        required: ["documentId"],
        properties: {
          documentId: { type: "integer", description: "ID do documento" },
        },
      },
      response: { 201: { type: "object", properties: { processId: { type: "integer" }, documentId: { type: "integer" } } }, 400: errorSchema },
    },
    handler: processesController.attachDocument,
  });

  app.delete("/processes/:id/documents/:documentId", {
    schema: {
      tags: ["Processes"],
      summary: "Desvincular documento do processo",
      params: {
        type: "object",
        properties: {
          id: { type: "integer", description: "ID do processo" },
          documentId: { type: "integer", description: "ID do documento" },
        },
        required: ["id", "documentId"],
      },
      response: { 204: { type: "null", description: "Desvinculado com sucesso" }, 404: errorSchema },
    },
    handler: processesController.detachDocument,
  });
}
