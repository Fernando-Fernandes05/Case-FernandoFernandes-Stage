import Fastify from "fastify";
import cors from "@fastify/cors";
import { registerSwagger } from "./swagger.js";
import { areaRoutes } from "./routes/areas.js";
import { processRoutes } from "./routes/processes.js";
import { toolRoutes } from "./routes/tools.js";
import { peopleRoutes } from "./routes/people.js";
import { documentRoutes } from "./routes/documents.js";
import { searchRoutes } from "./routes/search.js";
import { dashboardRoutes } from "./routes/dashboard.js";
import { exportRoutes } from "./routes/export.js";

export async function buildApp() {
  const app = Fastify({ logger: true });

  await app.register(cors, {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: "*",
  });

  await registerSwagger(app);

  await app.register(areaRoutes, { prefix: "/api" });
  await app.register(processRoutes, { prefix: "/api" });
  await app.register(toolRoutes, { prefix: "/api" });
  await app.register(peopleRoutes, { prefix: "/api" });
  await app.register(documentRoutes, { prefix: "/api" });
  await app.register(searchRoutes, { prefix: "/api" });
  await app.register(dashboardRoutes, { prefix: "/api" });
  await app.register(exportRoutes, { prefix: "/api" });

  return app;
}
