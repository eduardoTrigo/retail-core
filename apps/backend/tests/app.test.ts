import express from "express";
import pino from "pino";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { createLogger } from "../src/config/logger.js";
import { createErrorHandler } from "../src/middleware/errors.js";

const app = createApp(createLogger("silent"));

describe("REST API", () => {
  it("returns the liveness response as JSON", async () => {
    const response = await request(app)
      .get("/api/v1/health")
      .expect(200)
      .expect("Content-Type", /json/);
    expect(response.body).toEqual({
      status: "ok",
      service: "retail-core-backend",
    });
    expect(response.headers).not.toHaveProperty("x-powered-by");
  });

  it.each(["/", "/api/v1/unknown", "/api/v2/health"])(
    "returns a JSON 404 for %s",
    async (path) => {
      const response = await request(app)
        .get(path)
        .expect(404)
        .expect("Content-Type", /json/);
      expect(response.body).toEqual({
        error: { code: "NOT_FOUND", message: "Route not found" },
      });
    },
  );

  it("returns a sanitized JSON 400 for malformed JSON", async () => {
    const response = await request(app)
      .post("/api/v1/health")
      .set("Content-Type", "application/json")
      .send('{"password":"sensitive-value",')
      .expect(400)
      .expect("Content-Type", /json/);
    expect(response.body).toEqual({
      error: { code: "INVALID_JSON", message: "Invalid JSON request body" },
    });
    expect(response.text).not.toContain("sensitive-value");
    expect(response.text).not.toContain("stack");
  });

  it("returns a JSON 413 when the body exceeds the limit", async () => {
    const response = await request(app)
      .post("/api/v1/health")
      .send({ data: "x".repeat(101 * 1024) })
      .expect(413)
      .expect("Content-Type", /json/);
    expect(response.body).toEqual({
      error: { code: "PAYLOAD_TOO_LARGE", message: "Request body too large" },
    });
  });

  it("logs requests without credentials, bodies or query parameters", async () => {
    const logs: string[] = [];
    const logger = pino(
      { level: "info" },
      { write: (message) => logs.push(message) },
    );
    const loggedApp = createApp(logger);
    await request(loggedApp)
      .post("/api/v1/health?token=query-secret")
      .set("Authorization", "Bearer header-secret")
      .set("Cookie", "session=cookie-secret")
      .send({ password: "body-secret" })
      .expect(404);
    expect(logs).toHaveLength(1);
    expect(JSON.parse(logs[0])).toMatchObject({
      method: "POST",
      statusCode: 404,
      completed: true,
      durationMs: expect.any(Number),
    });
    expect(logs.join("")).not.toMatch(
      /query-secret|header-secret|cookie-secret|body-secret/,
    );
  });
});

describe("database readiness", () => {
  it("returns HTTP 200 when the database query succeeds", async () => {
    const check = vi.fn(async () => {});
    const app = createApp(createLogger("silent"), check);
    const response = await request(app)
      .get("/api/v1/ready")
      .expect(200)
      .expect("Content-Type", /json/)
      .expect("Cache-Control", "no-store");
    expect(response.body).toEqual({ status: "ready", database: "connected" });
    expect(check).toHaveBeenCalledTimes(1);
  });

  it("returns a sanitized HTTP 503 when the database query fails", async () => {
    const logs: string[] = [];
    const logger = pino(
      { level: "info" },
      { write: (message) => logs.push(message) },
    );
    const check = vi.fn(async () => {
      throw new Error("postgresql://user:internal-secret@localhost/database");
    });
    const app = createApp(logger, check);
    const response = await request(app)
      .get("/api/v1/ready")
      .expect(503)
      .expect("Content-Type", /json/)
      .expect("Cache-Control", "no-store");
    expect(response.body).toEqual({
      status: "not_ready",
      database: "unavailable",
    });
    expect(response.text).not.toMatch(/internal-secret|postgresql:\/\/|stack/);
    expect(logs.join("")).not.toContain("internal-secret");
    expect(logs.join("")).toContain("Database readiness check failed");
    expect(check).toHaveBeenCalledTimes(1);
  });

  it("keeps liveness independent of a failing database", async () => {
    const check = vi.fn(async () => {
      throw new Error("database unavailable");
    });
    const app = createApp(createLogger("silent"), check);
    const response = await request(app).get("/api/v1/health").expect(200);
    expect(response.body).toEqual({
      status: "ok",
      service: "retail-core-backend",
    });
    expect(check).not.toHaveBeenCalled();
  });

  it("does not report readiness when no database check is configured", async () => {
    const response = await request(app).get("/api/v1/ready").expect(503);
    expect(response.body).toEqual({
      status: "not_ready",
      database: "unavailable",
    });
  });
});

describe("centralized error middleware", () => {
  it("delegates an error after response headers have been sent", async () => {
    const isolatedApp = express();
    const expectedError = new Error("stream failure");
    let delegated = false;
    isolatedApp.get("/started", (_req, res, next) => {
      res.write("started");
      next(expectedError);
    });
    isolatedApp.use(createErrorHandler(createLogger("silent")));
    isolatedApp.use(
      (
        error: unknown,
        _req: express.Request,
        res: express.Response,
        next: express.NextFunction,
      ) => {
        if (error !== expectedError) {
          next(error);
          return;
        }
        delegated = true;
        res.end();
      },
    );
    await request(isolatedApp).get("/started").expect(200, "started");
    expect(delegated).toBe(true);
  });

  it.each(["synchronous", "asynchronous"])(
    "sanitizes unexpected %s errors",
    async (kind) => {
      const logs: string[] = [];
      const logger = pino(
        { level: "error" },
        { write: (message) => logs.push(message) },
      );
      const isolatedApp = express();

      if (kind === "synchronous") {
        isolatedApp.get("/failure", () => {
          throw new Error("internal-secret");
        });
      } else {
        isolatedApp.get("/failure", async () => {
          throw new Error("internal-secret");
        });
      }
      isolatedApp.use(createErrorHandler(logger));

      const response = await request(isolatedApp)
        .get("/failure")
        .expect(500)
        .expect("Content-Type", /json/);
      expect(response.body).toEqual({
        error: {
          code: "INTERNAL_SERVER_ERROR",
          message: "Internal server error",
        },
      });
      expect(response.text).not.toMatch(/internal-secret|stack|\.ts:/);
      expect(logs).toHaveLength(1);
      expect(JSON.parse(logs[0])).toMatchObject({
        level: 50,
        errorType: "Error",
        msg: "Unexpected request error",
      });
      expect(logs.join("")).not.toContain("internal-secret");
    },
  );
});
