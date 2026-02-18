import { FastifyRequest, FastifyReply } from "fastify";
import { searchService } from "../services/search.service.js";

export const searchController = {
  async search(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { q } = request.query as { q?: string };

      if (!q || typeof q !== "string" || q.trim().length === 0) {
        return reply.status(400).send({ error: "Query parameter 'q' is required" });
      }

      return searchService.search(q);
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Search failed" });
    }
  },
};
