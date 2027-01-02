import { PrismaPg } from "@prisma/adapter-pg";
import type { PoolConfig } from "pg";
import { PrismaClient } from "../generated/prisma/client.js";

export function createPrismaClient(
  databaseUrl: string,
  maxConnections = 5,
): PrismaClient {
  const poolConfig: PoolConfig = {
    connectionString: databaseUrl,
    application_name: "retailcore-backend",
    max: maxConnections,
    connectionTimeoutMillis: 2_000,
    idleTimeoutMillis: 10_000,
    statement_timeout: 2_500,
    query_timeout: 3_000,
  };

  // PrismaPg owns the pool and disposes it when PrismaClient disconnects.
  return new PrismaClient({ adapter: new PrismaPg(poolConfig) });
}

export async function checkDatabase(prisma: PrismaClient): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      prisma.$queryRaw`SELECT 1`,
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(
          () => reject(new Error("Database readiness timed out")),
          5_000,
        );
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}
