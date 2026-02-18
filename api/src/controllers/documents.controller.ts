import { FastifyRequest, FastifyReply } from "fastify";
import { documentsService } from "../services/documents.service.js";

export const documentsController = {
  async list(request: FastifyRequest, reply: FastifyReply) {
    try {
      return documentsService.listAll();
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to list documents" });
    }
  },

  async create(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { title, description, url, type } = request.body as {
        title: string;
        description?: string;
        url?: string;
        type?: string;
      };

      if (!title || typeof title !== "string" || title.trim().length === 0) {
        return reply.status(400).send({ error: "Title is required" });
      }

      const result = documentsService.create({ title, description, url, type });
      return reply.status(201).send(result);
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to create document" });
    }
  },

  async update(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const body = request.body as {
        title?: string;
        description?: string;
        url?: string;
        type?: string;
      };

      const result = documentsService.update(Number(id), body);
      if (!result) {
        return reply.status(404).send({ error: "Document not found" });
      }

      return result;
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to update document" });
    }
  },

  async delete(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };

      const deleted = documentsService.delete(Number(id));
      if (!deleted) {
        return reply.status(404).send({ error: "Document not found" });
      }

      return reply.status(204).send();
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to delete document" });
    }
  },
};
