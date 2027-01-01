import pino from "pino";
import type { Env } from "./env.js";

export function createLogger(level: Env["LOG_LEVEL"]) {
  return pino({ level });
}
