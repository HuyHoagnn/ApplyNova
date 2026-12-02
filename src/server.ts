import cors from "cors";
import express from "express";
import { pool } from "./config/db";
import { env } from "./config/env";
import { errorHandler } from "./middleware/errors";
import { authRoutes } from "./modules/auth/auth.routes";
import { connectionRoutes } from "./modules/connections/connection.routes";
import { cvRoutes } from "./modules/cvs/cv.routes";
import { marketplaceRoutes } from "./modules/marketplace/marketplace.routes";

const app = express();

app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: "2mb" }));

app.get("/health", async (_req, res, next) => {
  try {
    await pool.execute("SELECT 1");
    res.json({ ok: true, service: "cv-market-backend" });
  } catch (error) {
    next(error);
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/cvs", cvRoutes);
app.use("/api/marketplace", marketplaceRoutes);
app.use("/api/connections", connectionRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});
app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`Backend running on http://localhost:${env.PORT}`);
});
