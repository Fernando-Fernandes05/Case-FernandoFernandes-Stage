import { FastifyInstance } from "fastify";
import { dashboardController } from "../controllers/dashboard.controller.js";

export async function dashboardRoutes(app: FastifyInstance) {
  app.get("/dashboard", {
    schema: {
      tags: ["Dashboard"],
      summary: "Obter métricas do dashboard",
      description: "Retorna contagens e estatísticas gerais do sistema",
    },
    handler: dashboardController.getMetrics,
  });
}
