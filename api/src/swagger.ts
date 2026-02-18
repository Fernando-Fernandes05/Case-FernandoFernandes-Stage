import type { FastifyInstance } from "fastify";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";

export async function registerSwagger(app: FastifyInstance) {
  await app.register(swagger, {
    openapi: {
      openapi: "3.0.0",
      info: {
        title: "Process Mapper API",
        description: "API REST para mapeamento de processos empresariais",
        version: "1.0.0",
      },
      servers: [
        {
          url: "http://localhost:3001",
          description: "Servidor de desenvolvimento",
        },
      ],
      tags: [
        { name: "Areas", description: "Gerenciamento de áreas" },
        { name: "Processes", description: "Gerenciamento de processos" },
        { name: "Tools", description: "Gerenciamento de ferramentas" },
        { name: "People", description: "Gerenciamento de pessoas" },
        { name: "Documents", description: "Gerenciamento de documentos" },
        { name: "Search", description: "Busca global" },
        { name: "Dashboard", description: "Métricas do dashboard" },
        { name: "Export", description: "Exportação de dados (PDF/Excel)" },
      ],
    },
  });

  await app.register(swaggerUi, {
    routePrefix: "/docs",
    uiConfig: {
      docExpansion: "list",
      deepLinking: true,
    },
  });
}
