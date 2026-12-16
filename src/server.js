import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { pathToFileURL } from "node:url";
import { env } from "./config/env.js";
import { attachUser } from "./middleware/auth.middleware.js";
import authRoutes from "./routes/auth.routes.js";
import xRoutes from "./routes/x.routes.js";
import linkedinRoutes from './routes/linkedin.route.js';

export function createApp() {
  const app = express();

  if (env.isProduction) {
    app.set("trust proxy", 1);
  }

  const allowedOrigins = env.frontendUrl
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error("Origin not allowed by CORS"));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: "256kb" }));
  app.use(cookieParser());
  app.use(attachUser);

  app.get("/health", (_req, res) => {
    res.json({ ok: true, service: "postx-api" });
  });

  app.use("/auth/x", xRoutes);
  app.use("/api/x", xRoutes);
  app.use('/api/linkedin', linkedinRoutes);
  app.use("/auth", authRoutes);

  app.use((_req, res) => {
    res.status(404).json({ error: "Endpoint not found." });
  });

  app.use((error, _req, res, _next) => {
    const status = Number.isInteger(error?.status) ? error.status : 500;
    if (status >= 500) {
      console.error("[PostX API Error]", error);
    }
    res.status(status).json({
      error: status >= 500 && env.isProduction
        ? "Internal server error."
        : error?.message || "Internal server error.",
    });
  });

  return app;
}

const isMain =
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`PostX API running at http://localhost:${env.port}`);
  });
}
