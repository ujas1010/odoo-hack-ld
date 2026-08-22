import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { errorHandler } from "./middleware/error-handler.js";
import { notFoundHandler } from "./middleware/not-found.js";
import { apiRouter } from "./routes/index.js";

export function createApp() {
  const app = express();

  const allowedOrigins = env.CORS_ORIGIN.split(",").map((o) => o.trim());

  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow non-browser requests (curl, server-to-server, healthchecks) with no Origin
        if (!origin) return callback(null, true);

        // Allow wildcard '*'
        if (allowedOrigins.includes("*")) return callback(null, true);

        // Allow exact matches
        if (allowedOrigins.includes(origin)) return callback(null, true);

        // Allow localhost and 127.0.0.1 on any port
        if (
          /^https?:\/\/localhost(:\d+)?$/.test(origin) ||
          /^https?:\/\/127\.0\.0\.1(:\d+)?$/.test(origin)
        ) {
          return callback(null, true);
        }

        // Allow any Vercel deployment preview or production domain
        try {
          const hostname = new URL(origin).hostname;
          if (hostname.endsWith(".vercel.app")) {
            return callback(null, true);
          }
        } catch {
          // Ignore URL parse failures and fall through to rejection
        }

        logger.warn({ origin }, "CORS request rejected for origin");
        return callback(new Error(`Origin ${origin} not allowed by CORS`));
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: [
        "Content-Type",
        "Authorization",
        "X-Requested-With",
        "Accept",
      ],
    }),
  );

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );

  app.use(express.json());

  app.use((req, _res, next) => {
    logger.info(
      { method: req.method, url: req.originalUrl },
      "request received",
    );
    next();
  });

  app.use("/api/v1", apiRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
