import { FastifyRequest, FastifyReply } from "fastify";
import { peopleService } from "../services/people.service.js";

export const peopleController = {
  async list(request: FastifyRequest, reply: FastifyReply) {
    try {
      return peopleService.listAll();
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to list people" });
    }
  },

  async create(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { name, role, department, email } = request.body as {
        name: string;
        role?: string;
        department?: string;
        email?: string;
      };

      if (!name || typeof name !== "string" || name.trim().length === 0) {
        return reply.status(400).send({ error: "Name is required" });
      }

      const result = peopleService.create({ name, role, department, email });
      return reply.status(201).send(result);
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to create person" });
    }
  },

  async update(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const body = request.body as {
        name?: string;
        role?: string;
        department?: string;
        email?: string;
      };

      const result = peopleService.update(Number(id), body);
      if (!result) {
        return reply.status(404).send({ error: "Person not found" });
      }

      return result;
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to update person" });
    }
  },

  async delete(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };

      const deleted = peopleService.delete(Number(id));
      if (!deleted) {
        return reply.status(404).send({ error: "Person not found" });
      }

      return reply.status(204).send();
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to delete person" });
    }
  },
};
