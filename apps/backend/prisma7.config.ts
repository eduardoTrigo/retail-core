import { defineConfig } from "prisma/config";
import { loadBackendEnv, parseDatabaseUrl } from "./src/config/env.js";

loadBackendEnv();

const databaseUrl = process.env.DATABASE_URL;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  ...(databaseUrl === undefined
    ? {}
    : { datasource: { url: parseDatabaseUrl(databaseUrl) } }),
});
