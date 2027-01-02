import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { loadBackendEnv, parseTestDatabaseUrl } from "../src/config/env.js";
import { createLogger } from "../src/config/logger.js";
import { checkDatabase, createPrismaClient } from "../src/lib/prisma.js";
import type { PrismaClient } from "../src/generated/prisma/client.js";

describe("isolated PostgreSQL persistence", () => {
  let prisma: PrismaClient;
  let testUrl: string;

  beforeAll(async () => {
    loadBackendEnv();
    testUrl = parseTestDatabaseUrl();
    // A single pooled connection keeps temporary tables within the test session.
    prisma = createPrismaClient(testUrl, 1);
    const identity = await prisma.$queryRaw<
      {
        database: string;
        role: string;
        can_connect_dev: boolean;
        privileged: boolean;
      }[]
    >`SELECT current_database() AS database, current_user AS role,
      has_database_privilege(current_user, 'retailcore_dev', 'CONNECT') AS can_connect_dev,
      (SELECT rolsuper OR rolcreatedb OR rolcreaterole FROM pg_roles WHERE rolname = current_user) AS privileged`;
    expect(identity).toEqual([
      {
        database: "retailcore_test",
        role: "retailcore_test",
        can_connect_dev: false,
        privileged: false,
      },
    ]);
  });

  afterAll(async () => {
    if (prisma) await prisma.$disconnect();
  });

  it("executes SELECT 1 against the test database through Prisma", async () => {
    expect(await prisma.$queryRaw`SELECT 1 AS value`).toEqual([{ value: 1 }]);
    expect(
      await prisma.$queryRaw`SELECT current_database() AS database`,
    ).toEqual([{ database: "retailcore_test" }]);
  });

  it("reports HTTP readiness using the real database", async () => {
    const app = createApp(createLogger("silent"), () => checkDatabase(prisma));
    const response = await request(app).get("/api/v1/ready").expect(200);
    expect(response.body).toEqual({ status: "ready", database: "connected" });
  });

  it("commits a transaction in a temporary table", async () => {
    await prisma.$executeRaw`CREATE TEMP TABLE retailcore_commit_probe (value integer NOT NULL)`;
    await prisma.$transaction(async (transaction) => {
      await transaction.$executeRaw`INSERT INTO retailcore_commit_probe (value) VALUES (${42})`;
    });
    expect(
      await prisma.$queryRaw`SELECT value FROM retailcore_commit_probe`,
    ).toEqual([{ value: 42 }]);
  });

  it("rolls back a transaction in a temporary table", async () => {
    await prisma.$executeRaw`CREATE TEMP TABLE retailcore_rollback_probe (value integer NOT NULL)`;
    const rollback = new Error("Rollback integration probe");
    await expect(
      prisma.$transaction(async (transaction) => {
        await transaction.$executeRaw`INSERT INTO retailcore_rollback_probe (value) VALUES (${99})`;
        throw rollback;
      }),
    ).rejects.toThrow("Rollback integration probe");
    expect(
      await prisma.$queryRaw`SELECT value FROM retailcore_rollback_probe`,
    ).toEqual([]);
  });

  it("closes the actual connection when an isolated client disconnects", async () => {
    const isolated = createPrismaClient(testUrl, 1);
    let pid: number;
    try {
      const rows = await isolated.$queryRaw<
        { pid: number }[]
      >`SELECT pg_backend_pid() AS pid`;
      expect(rows).toHaveLength(1);
      pid = rows[0].pid;
    } finally {
      await isolated.$disconnect();
    }
    await expect
      .poll(async () => {
        const rows = await prisma.$queryRaw<
          { connected: boolean }[]
        >`SELECT EXISTS (SELECT 1 FROM pg_stat_activity WHERE pid = ${pid}) AS connected`;
        return rows[0].connected;
      })
      .toBe(false);
  });
});
