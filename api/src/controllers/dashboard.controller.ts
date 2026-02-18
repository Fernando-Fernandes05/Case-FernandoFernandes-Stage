import { FastifyRequest, FastifyReply } from "fastify";
import { dashboardService } from "../services/dashboard.service.js";

export const dashboardController = {
  async getMetrics(request: FastifyRequest, reply: FastifyReply) {
    try {
      return dashboardService.getMetrics();
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to load dashboard" });
    }
  },
};
