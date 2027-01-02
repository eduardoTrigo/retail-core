import { createServer } from "node:http";
import { createApp } from "./app.js";
import { EnvironmentError, loadBackendEnv, parseEnv } from "./config/env.js";
import { createLogger } from "./config/logger.js";
import { checkDatabase, createPrismaClient } from "./lib/prisma.js";
import type { PrismaClient } from "./generated/prisma/client.js";
import type { Logger } from "pino";

let prisma: PrismaClient | undefined;
let logger = createLogger("info");

async function disconnectDatabase(client: PrismaClient, log: Logger) {
  try {
    await client.$disconnect();
    log.info("Database client disconnected");
  } catch {
    log.error("Database client disconnect failed");
    process.exitCode = 1;
  }
}

try {
  loadBackendEnv();
  const env = parseEnv();
  logger = createLogger(env.LOG_LEVEL);
  const client = createPrismaClient(env.DATABASE_URL);
  prisma = client;
  const server = createServer(createApp(logger, () => checkDatabase(client)));
  let shuttingDown = false;

  server.on("error", (error: NodeJS.ErrnoException) => {
    logger.error(
      { errorType: error.name, code: error.code },
      "HTTP server error",
    );
    process.exitCode = 1;
    shutdown("HTTP server error");
  });

  server.once("listening", () => {
    logger.info(
      { host: env.HOST, port: env.PORT, environment: env.NODE_ENV },
      "HTTP server started",
    );
  });

  function shutdown(signal: NodeJS.Signals | "HTTP server error") {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info({ signal }, "HTTP server shutting down");

    const timeout = setTimeout(() => {
      logger.warn("HTTP server shutdown timed out");
      process.exitCode = 1;
      server.closeAllConnections();
    }, 10_000).unref();

    server.close((error) => {
      clearTimeout(timeout);
      if (error && signal !== "HTTP server error") {
        logger.error({ errorType: error.name }, "HTTP server shutdown failed");
        process.exitCode = 1;
      }
      void disconnectDatabase(client, logger).then(() =>
        logger.info("HTTP server stopped"),
      );
    });
  }

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  server.listen(env.PORT, env.HOST);
} catch (error) {
  logger.fatal(
    {
      reason:
        error instanceof EnvironmentError
          ? error.message
          : "Unable to initialize backend",
    },
    "HTTP server startup failed",
  );
  process.exitCode = 1;
  if (prisma) await disconnectDatabase(prisma, logger);
}
