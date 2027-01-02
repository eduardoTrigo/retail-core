import express, { Router } from "express";
import type { Logger } from "pino";
import { createLogger } from "./config/logger.js";
import { createErrorHandler, notFound } from "./middleware/errors.js";

export function createApp(
  logger: Logger = createLogger("info"),
  checkDatabase?: () => Promise<void>,
) {
  const app = express();
  app.disable("x-powered-by");

  app.use((req, res, next) => {
    const startedAt = performance.now();
    res.once("close", () => {
      logger.info(
        {
          method: req.method,
          statusCode: res.headersSent ? res.statusCode : undefined,
          durationMs: Math.round(performance.now() - startedAt),
          completed: res.writableFinished,
        },
        "HTTP request",
      );
    });
    next();
  });

  app.use(express.json({ limit: "100kb" }));

  const api = Router();
  api.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "retail-core-backend" });
  });
  api.get("/ready", async (_req, res) => {
    res.set("Cache-Control", "no-store");
    try {
      if (checkDatabase) {
        await checkDatabase();
        res.status(200).json({ status: "ready", database: "connected" });
        return;
      }
    } catch {
      logger.warn("Database readiness check failed");
    }
    res.status(503).json({ status: "not_ready", database: "unavailable" });
  });
  app.use("/api/v1", api);

  app.use(notFound);
  app.use(createErrorHandler(logger));
  return app;
}
