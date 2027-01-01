import type { ErrorRequestHandler, RequestHandler, Response } from "express";
import type { Logger } from "pino";

function sendError(
  res: Response,
  status: number,
  code: string,
  message: string,
) {
  res.status(status).json({ error: { code, message } });
}

export const notFound: RequestHandler = (_req, res) => {
  sendError(res, 404, "NOT_FOUND", "Route not found");
};

export function createErrorHandler(logger: Logger): ErrorRequestHandler {
  return (error: unknown, _req, res, next) => {
    if (res.headersSent) {
      next(error);
      return;
    }

    const type =
      typeof error === "object" && error !== null && "type" in error
        ? error.type
        : undefined;

    switch (type) {
      case "entity.parse.failed":
        return sendError(res, 400, "INVALID_JSON", "Invalid JSON request body");
      case "entity.too.large":
        return sendError(
          res,
          413,
          "PAYLOAD_TOO_LARGE",
          "Request body too large",
        );
      case "charset.unsupported":
      case "encoding.unsupported":
        return sendError(
          res,
          415,
          "UNSUPPORTED_MEDIA_TYPE",
          "Unsupported request encoding",
        );
      case "request.aborted":
      case "request.size.invalid":
        return sendError(res, 400, "INVALID_REQUEST", "Invalid request body");
      default: {
        // Log diagnostic frames without the error message or attached request data.
        const stack = error instanceof Error ? error.stack : undefined;
        const frames = stack
          ?.split("\n")
          .filter((line) => line.startsWith("    at "))
          .join("\n");
        logger.error(
          {
            errorType: error instanceof Error ? error.name : typeof error,
            stack: frames,
          },
          "Unexpected request error",
        );
        return sendError(
          res,
          500,
          "INTERNAL_SERVER_ERROR",
          "Internal server error",
        );
      }
    }
  };
}
