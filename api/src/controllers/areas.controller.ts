import { FastifyRequest, FastifyReply } from "fastify";
import { areasService } from "../services/areas.service.js";

export const areasController = {
  async list(request: FastifyRequest, reply: FastifyReply) {
    try {
      return areasService.listAll();
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to list areas" });
    }
  },

  async getById(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const area = areasService.getById(Number(id));

      if (!area) {
        return reply.status(404).send({ error: "Area not found" });
      }
      return area;
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to get area" });
    }
  },

  async create(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { name, description } = request.body as {
        name: string;
        description?: string;
      };

      if (!name || typeof name !== "string" || name.trim().length === 0) {
        return reply.status(400).send({ error: "Name is required" });
      }

      const result = areasService.create({ name, description });
      return reply.status(201).send(result);
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to create area" });
    }
  },

  async update(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const body = request.body as {
        name?: string;
        description?: string;
      };

      const result = areasService.update(Number(id), body);
      if (!result) {
        return reply.status(404).send({ error: "Area not found" });
      }

      return result;
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to update area" });
    }
  },

  async delete(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };

      const deleted = areasService.delete(Number(id));
      if (!deleted) {
        return reply.status(404).send({ error: "Area not found" });
      }

      return reply.status(204).send();
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to delete area" });
    }
  },

  async getTree(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };

      const result = areasService.getTree(Number(id));
      if (!result) {
        return reply.status(404).send({ error: "Area not found" });
      }

      return result;
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to build area tree" });
    }
  },
};
