import { FastifyRequest, FastifyReply } from "fastify";
import { exportService } from "../services/export.service.js";

export const exportController = {
  async generatePdf(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { areaId } = request.query as { areaId?: string };

      const result = await exportService.generatePdf(areaId ? Number(areaId) : undefined);
      if (!result) {
        return reply.status(404).send({ error: "Area not found" });
      }

      reply.header("Content-Type", "application/pdf");
      reply.header(
        "Content-Disposition",
        `attachment; filename="processos-${areaId || "todos"}.pdf"`
      );

      return reply.send(result.buffer);
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to generate PDF" });
    }
  },

  async generateExcel(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { areaId } = request.query as { areaId?: string };

      const result = await exportService.generateExcel(areaId ? Number(areaId) : undefined);
      if (!result) {
        return reply.status(404).send({ error: "Area not found" });
      }

      reply.header(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );
      reply.header(
        "Content-Disposition",
        `attachment; filename="processos-${areaId || "todos"}.xlsx"`
      );

      return reply.send(result.buffer);
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: "Failed to generate Excel" });
    }
  },
};
