import { describe, expect, it } from "vitest";
import { parseEnv, parseTestDatabaseUrl } from "../src/config/env.js";

const databaseUrl =
  "postgresql://retailcore_dev:unit-test-placeholder@127.0.0.1:5433/retailcore_dev";
const testDatabaseUrl =
  "postgresql://retailcore_test:unit-test-placeholder@127.0.0.1:5433/retailcore_test";
const parse = (input: NodeJS.ProcessEnv = {}) =>
  parseEnv({ DATABASE_URL: databaseUrl, ...input });

describe("parseEnv", () => {
  it("accepts development defaults", () => {
    expect(parse()).toEqual({
      NODE_ENV: "development",
      HOST: "127.0.0.1",
      PORT: 3000,
      LOG_LEVEL: "info",
      DATABASE_URL: databaseUrl,
    });
  });

  it("accepts valid explicit configuration", () => {
    expect(
      parse({
        NODE_ENV: "production",
        HOST: "0.0.0.0",
        PORT: "65535",
        LOG_LEVEL: "warn",
        TEST_DATABASE_URL: testDatabaseUrl,
      }),
    ).toEqual({
      NODE_ENV: "production",
      HOST: "0.0.0.0",
      PORT: 65535,
      LOG_LEVEL: "warn",
      DATABASE_URL: databaseUrl,
      TEST_DATABASE_URL: testDatabaseUrl,
    });
  });

  it("accepts the minimum port and test environment", () => {
    expect(
      parse({ NODE_ENV: "test", PORT: "1", LOG_LEVEL: "silent" }),
    ).toMatchObject({
      NODE_ENV: "test",
      PORT: 1,
      LOG_LEVEL: "silent",
    });
  });

  it.each([
    "0",
    "65536",
    "-1",
    "3000.5",
    "abc",
    "",
    " ",
    "1e3",
    "0x10",
    "3000\n",
  ])("rejects invalid port %j", (PORT) => {
    expect(() => parse({ PORT })).toThrow(/PORT/);
  });

  it.each(["staging", "", "Development"])(
    "rejects invalid NODE_ENV %j",
    (NODE_ENV) => {
      expect(() => parse({ NODE_ENV })).toThrow(/NODE_ENV/);
    },
  );

  it.each(["verbose", "", "INFO"])(
    "rejects invalid log level %j",
    (LOG_LEVEL) => {
      expect(() => parse({ LOG_LEVEL })).toThrow(/LOG_LEVEL/);
    },
  );

  it.each(["", "   "])("rejects an empty host", (HOST) => {
    expect(() => parse({ HOST })).toThrow(/HOST/);
  });

  it("requires an explicit runtime database URL", () => {
    expect(() => parseEnv({})).toThrow(/DATABASE_URL/);
  });

  it("accepts the postgres alias and explicit database options", () => {
    const url =
      "postgres://unit-user:unit-password@localhost:5432/unit_database?sslmode=require";
    expect(parseEnv({ DATABASE_URL: url }).DATABASE_URL).toBe(url);
  });

  it.each([
    "",
    "not-a-url",
    "https://localhost/db",
    "postgresql:///retailcore_dev",
    "postgresql://localhost/retailcore_dev",
    "postgresql://user@localhost/",
    "postgresql://user@localhost:0/db",
    "postgresql://user@localhost:65536/db",
    "postgresql://user@localhost/db/other",
    "postgresql://user@localhost/db#fragment",
    "postgresql://user@localhost/db?host=external.example",
    "postgresql://user:bad%ZZ@localhost/db",
    "postgresql://user:private-secret@localhost/db\n",
  ])(
    "rejects an invalid database URL without exposing its value",
    (DATABASE_URL) => {
      expect(() => parseEnv({ DATABASE_URL })).toThrow(/DATABASE_URL/);
      expect(() => parseEnv({ DATABASE_URL })).not.toThrow(/private-secret/);
    },
  );

  it("validates TEST_DATABASE_URL when present", () => {
    expect(() =>
      parse({ TEST_DATABASE_URL: "https://external.example/db" }),
    ).toThrow(/TEST_DATABASE_URL/);
  });
});

describe("parseTestDatabaseUrl", () => {
  it("accepts the explicitly isolated local test URL", () => {
    expect(parseTestDatabaseUrl({ TEST_DATABASE_URL: testDatabaseUrl })).toBe(
      testDatabaseUrl,
    );
  });

  it("never falls back to DATABASE_URL", () => {
    expect(() =>
      parseTestDatabaseUrl({ DATABASE_URL: testDatabaseUrl }),
    ).toThrow(/TEST_DATABASE_URL/);
  });

  it.each([
    databaseUrl,
    "postgresql://retailcore_test:placeholder@external.example:5433/retailcore_test",
    "postgresql://retailcore_test:placeholder@127.0.0.1:5432/retailcore_test",
    "postgresql://retailcore_dev:placeholder@127.0.0.1:5433/retailcore_test",
    "postgresql://retailcore_test@127.0.0.1:5433/retailcore_test",
    "postgresql://retailcore_test:placeholder@127.0.0.1:5433/retailcore_test?host=external.example",
    "postgresql://retailcore_test:placeholder@127.0.0.1:5433/retailcore_test?sslmode=require",
  ])(
    "rejects targets outside the isolated test configuration",
    (TEST_DATABASE_URL) => {
      expect(() => parseTestDatabaseUrl({ TEST_DATABASE_URL })).toThrow(
        /TEST_DATABASE_URL/,
      );
    },
  );
});
