import { FastifyRequest, FastifyReply } from "fastify";
import { processesService } from "../services/processes.service.js";

function isError(result: any): result is { error: string; status?: number } {
  return result && typeof result === "object" && "error" in result;
}

export const processesController = {
  async list(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { areaId } = request.query as { areaId?: string };
      return processesService.listAll(areaId ? Number(areaId) : undefined);
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to list processes" });
    }
  },

  async getById(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const result = processesService.getById(Number(id));

      if (!result) {
        return reply.status(404).send({ error: "Process not found" });
      }

      return result;
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to get process" });
    }
  },

  async create(request: FastifyRequest, reply: FastifyReply) {
    try {
      const body = request.body as {
        areaId: number;
        parentId?: number;
        name: string;
        description?: string;
        type?: string;
        status?: string;
        sortOrder?: number;
      };

      if (!body.name || typeof body.name !== "string" || body.name.trim().length === 0) {
        return reply.status(400).send({ error: "Name is required" });
      }

      if (!body.areaId) {
        return reply.status(400).send({ error: "areaId is required" });
      }

      const result = processesService.create(body);
      if (isError(result)) {
        return reply.status(400).send({ error: result.error });
      }

      return reply.status(201).send(result);
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to create process" });
    }
  },

  async update(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const body = request.body as {
        areaId?: number;
        parentId?: number | null;
        name?: string;
        description?: string;
        type?: string;
        status?: string;
        sortOrder?: number;
      };

      const result = processesService.update(Number(id), body);
      if (isError(result)) {
        return reply.status(result.status || 400).send({ error: result.error });
      }

      return result;
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to update process" });
    }
  },

  async delete(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };

      const deleted = processesService.delete(Number(id));
      if (!deleted) {
        return reply.status(404).send({ error: "Process not found" });
      }

      return reply.status(204).send();
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to delete process" });
    }
  },

  async attachTool(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const { toolId } = request.body as { toolId: number };

      if (!toolId) {
        return reply.status(400).send({ error: "toolId is required" });
      }

      const result = processesService.attachTool(Number(id), Number(toolId));
      if (isError(result)) {
        return reply.status(result.status || 400).send({ error: result.error });
      }

      return reply.status(201).send(result);
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to attach tool" });
    }
  },

  async detachTool(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id, toolId } = request.params as { id: string; toolId: string };

      const result = processesService.detachTool(Number(id), Number(toolId));
      if (isError(result)) {
        return reply.status(result.status || 404).send({ error: result.error });
      }

      return reply.status(204).send();
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to detach tool" });
    }
  },

  async attachPerson(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const { personId, role } = request.body as { personId: number; role?: string };

      if (!personId) {
        return reply.status(400).send({ error: "personId is required" });
      }

      const result = processesService.attachPerson(Number(id), Number(personId), role);
      if (isError(result)) {
        return reply.status(result.status || 400).send({ error: result.error });
      }

      return reply.status(201).send(result);
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to attach person" });
    }
  },

  async detachPerson(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id, personId } = request.params as { id: string; personId: string };

      const result = processesService.detachPerson(Number(id), Number(personId));
      if (isError(result)) {
        return reply.status(result.status || 404).send({ error: result.error });
      }

      return reply.status(204).send();
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to detach person" });
    }
  },

  async attachDocument(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const { documentId } = request.body as { documentId: number };

      if (!documentId) {
        return reply.status(400).send({ error: "documentId is required" });
      }

      const result = processesService.attachDocument(Number(id), Number(documentId));
      if (isError(result)) {
        return reply.status(result.status || 400).send({ error: result.error });
      }

      return reply.status(201).send(result);
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to attach document" });
    }
  },

  async detachDocument(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id, documentId } = request.params as { id: string; documentId: string };

      const result = processesService.detachDocument(Number(id), Number(documentId));
      if (isError(result)) {
        return reply.status(result.status || 404).send({ error: result.error });
      }

      return reply.status(204).send();
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to detach document" });
    }
  },
};
