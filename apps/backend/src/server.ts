import { existsSync } from "node:fs";
import { createServer } from "node:http";
import { createApp } from "./app.js";
import { parseEnv } from "./config/env.js";
import { createLogger } from "./config/logger.js";

try {
  if (existsSync(".env")) {
    process.loadEnvFile(".env");
  }

  const env = parseEnv();
  const logger = createLogger(env.LOG_LEVEL);
  const server = createServer(createApp(logger));
  let shuttingDown = false;

  server.on("error", (error: NodeJS.ErrnoException) => {
    logger.error(
      { errorType: error.name, code: error.code },
      "HTTP server error",
    );
    process.exitCode = 1;
  });

  server.once("listening", () => {
    logger.info(
      { host: env.HOST, port: env.PORT, environment: env.NODE_ENV },
      "HTTP server started",
    );
  });

  function shutdown(signal: NodeJS.Signals) {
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
      if (error) {
        logger.error({ errorType: error.name }, "HTTP server shutdown failed");
        process.exitCode = 1;
        return;
      }
      logger.info("HTTP server stopped");
    });
  }

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  server.listen(env.PORT, env.HOST);
} catch (error) {
  createLogger("info").fatal(
    { reason: error instanceof Error ? error.message : "Unknown error" },
    "HTTP server startup failed",
  );
  process.exitCode = 1;
}
