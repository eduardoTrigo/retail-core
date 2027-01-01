import { describe, expect, it } from "vitest";
import { apiUrl } from "@/lib/api";

describe("API URL resolution", () => {
  it.each([
    ["/api/v1/", "/health", "/api/v1/health"],
    ["/api//v1///", "health", "/api/v1/health"],
    [
      "https://example.test/api/v1/",
      "health",
      "https://example.test/api/v1/health",
    ],
    [" ", "health", "/api/v1/health"],
  ])("joins %s and %s", (base, path, expected) => {
    expect(apiUrl(path, base)).toBe(expected);
  });

  it.each([
    "//example.test/api",
    "ftp://example.test/api",
    "/api?token=x",
    "https://user:password@example.test/api",
  ])("rejects malformed base %s", (base) => {
    expect(() => apiUrl("health", base)).toThrow();
  });
});
