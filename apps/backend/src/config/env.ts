import { existsSync } from "node:fs";
import { z } from "zod";

export class EnvironmentError extends Error {}

const databaseUrlSchema = z.string().refine((value) => {
  try {
    const url = new URL(value);
    const database = decodeURIComponent(url.pathname.slice(1));
    const user = decodeURIComponent(url.username);
    const password = decodeURIComponent(url.password);
    return (
      (url.protocol === "postgresql:" || url.protocol === "postgres:") &&
      !/\s|%(?![\da-f]{2})/i.test(value) &&
      !!url.hostname &&
      url.port !== "0" &&
      !!user &&
      !!database &&
      !database.includes("/") &&
      ![database, user, password].some((part) => part.includes("\0")) &&
      !url.hash &&
      !["host", "port", "database", "dbname", "user", "password"].some((key) =>
        url.searchParams.has(key),
      )
    );
  } catch {
    return false;
  }
}, "Must be a PostgreSQL URL with an explicit host, user and database");

export function loadBackendEnv() {
  const envFile = new URL("../../.env", import.meta.url);
  try {
    if (existsSync(envFile)) process.loadEnvFile(envFile);
  } catch {
    throw new EnvironmentError("Unable to load backend environment file");
  }
}

export function parseDatabaseUrl(
  value: string | undefined,
  variable = "DATABASE_URL",
): string {
  const result = databaseUrlSchema.safeParse(value);
  if (!result.success)
    throw new EnvironmentError(
      `Invalid or missing ${variable}: expected a PostgreSQL connection URL`,
    );
  return result.data;
}

export function parseTestDatabaseUrl(
  input: NodeJS.ProcessEnv = process.env,
): string {
  const value = parseDatabaseUrl(input.TEST_DATABASE_URL, "TEST_DATABASE_URL");
  const url = new URL(value);
  if (
    url.hostname !== "127.0.0.1" ||
    url.port !== "5433" ||
    url.pathname !== "/retailcore_test" ||
    url.username !== "retailcore_test" ||
    !url.password ||
    url.search
  ) {
    throw new EnvironmentError(
      "TEST_DATABASE_URL must target the local RetailCore test database and role at 127.0.0.1:5433, with no query parameters",
    );
  }
  return value;
}

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  HOST: z.string().trim().min(1).default("127.0.0.1"),
  PORT: z
    .string()
    .regex(/^\d+$/, "Must contain only decimal digits")
    .transform(Number)
    .pipe(z.number().int().min(1).max(65535))
    .default(3000),
  LOG_LEVEL: z
    .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
    .default("info"),
  DATABASE_URL: databaseUrlSchema,
  TEST_DATABASE_URL: databaseUrlSchema.optional(),
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(input: NodeJS.ProcessEnv = process.env): Env {
  const result = envSchema.safeParse(input);
  if (!result.success) {
    const issues = result.error.issues.map(
      (issue) => `${issue.path.join(".")}: ${issue.message}`,
    );
    throw new EnvironmentError(
      `Invalid environment configuration: ${issues.join("; ")}`,
    );
  }
  return result.data;
}
