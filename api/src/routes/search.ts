import { FastifyInstance } from "fastify";
import { searchController } from "../controllers/search.controller.js";

export async function searchRoutes(app: FastifyInstance) {
  app.get("/search", {
    schema: {
      tags: ["Search"],
      summary: "Busca global",
      description: "Busca por áreas, processos, ferramentas, pessoas e documentos",
      querystring: {
        type: "object",
        required: ["q"],
        properties: {
          q: { type: "string", description: "Termo de busca" },
        },
      },
      response: {
        400: { type: "object", properties: { error: { type: "string" } } },
      },
    },
    handler: searchController.search,
  });
}
