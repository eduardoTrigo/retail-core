import { describe, expect, it } from "vitest";
import { parseEnv } from "../src/config/env.js";

describe("parseEnv", () => {
  it("accepts development defaults", () => {
    expect(parseEnv({})).toEqual({
      NODE_ENV: "development",
      HOST: "127.0.0.1",
      PORT: 3000,
      LOG_LEVEL: "info",
    });
  });

  it("accepts valid explicit configuration", () => {
    expect(
      parseEnv({
        NODE_ENV: "production",
        HOST: "0.0.0.0",
        PORT: "65535",
        LOG_LEVEL: "warn",
      }),
    ).toEqual({
      NODE_ENV: "production",
      HOST: "0.0.0.0",
      PORT: 65535,
      LOG_LEVEL: "warn",
    });
  });

  it("accepts the minimum port and test environment", () => {
    expect(
      parseEnv({ NODE_ENV: "test", PORT: "1", LOG_LEVEL: "silent" }),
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
    expect(() => parseEnv({ PORT })).toThrow(/PORT/);
  });

  it.each(["staging", "", "Development"])(
    "rejects invalid NODE_ENV %j",
    (NODE_ENV) => {
      expect(() => parseEnv({ NODE_ENV })).toThrow(/NODE_ENV/);
    },
  );

  it.each(["verbose", "", "INFO"])(
    "rejects invalid log level %j",
    (LOG_LEVEL) => {
      expect(() => parseEnv({ LOG_LEVEL })).toThrow(/LOG_LEVEL/);
    },
  );

  it.each(["", "   "])("rejects an empty host", (HOST) => {
    expect(() => parseEnv({ HOST })).toThrow(/HOST/);
  });
});
