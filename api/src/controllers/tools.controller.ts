import { FastifyRequest, FastifyReply } from "fastify";
import { toolsService } from "../services/tools.service.js";

export const toolsController = {
  async list(request: FastifyRequest, reply: FastifyReply) {
    try {
      return toolsService.listAll();
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to list tools" });
    }
  },

  async create(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { name, description, category } = request.body as {
        name: string;
        description?: string;
        category?: string;
      };

      if (!name || typeof name !== "string" || name.trim().length === 0) {
        return reply.status(400).send({ error: "Name is required" });
      }

      const result = toolsService.create({ name, description, category });
      return reply.status(201).send(result);
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to create tool" });
    }
  },

  async update(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const body = request.body as {
        name?: string;
        description?: string;
        category?: string;
      };

      const result = toolsService.update(Number(id), body);
      if (!result) {
        return reply.status(404).send({ error: "Tool not found" });
      }

      return result;
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to update tool" });
    }
  },

  async delete(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };

      const deleted = toolsService.delete(Number(id));
      if (!deleted) {
        return reply.status(404).send({ error: "Tool not found" });
      }

      return reply.status(204).send();
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to delete tool" });
    }
  },
};
