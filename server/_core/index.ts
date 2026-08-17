import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { randomUUID } from "crypto";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerStorageProxy } from "./storageProxy";
import { RateLimiter, policiesFromEnv, rateLimitMiddleware } from "../production/rate-limit";
import { metrics, observabilityMiddleware } from "../production/observability";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  const limiter = new RateLimiter(policiesFromEnv());
  app.use((req, res, next) => { const requestId = req.header("x-request-id") || randomUUID(); res.setHeader("x-request-id", requestId); res.setHeader("x-content-type-options", "nosniff"); res.setHeader("x-frame-options", "SAMEORIGIN"); res.setHeader("referrer-policy", "no-referrer"); next(); });
  app.use(observabilityMiddleware);
  app.get("/metrics", (_req, res) => res.status(200).json(metrics.snapshot()));
  app.get("/healthz", (_req, res) => res.status(200).json({ ok: true, service: "cpq-control-tower", mode: process.env.NODE_ENV || "development", timestamp: new Date().toISOString() }));
  app.get("/readyz", (_req, res) => res.status(200).json({ ok: true, databaseConfigured: Boolean(process.env.DATABASE_URL), syntheticAdapter: true, optionalLlm: process.env.CPQ_ENABLE_LLM === "true" }));
  registerStorageProxy(app);
  registerOAuthRoutes(app);
  // tRPC API
  app.use("/api/trpc/cpq.assistant", rateLimitMiddleware(limiter, "ai"));
  app.use("/api/trpc/cpq.scenario", rateLimitMiddleware(limiter, "expensive"));
  app.use("/api/trpc", rateLimitMiddleware(limiter, "default"));
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
