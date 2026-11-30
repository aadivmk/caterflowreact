import cors from "cors";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import "./config.js";
import authRoutes from "./routes/auth.js";
import bookingRoutes from "./routes/bookings.js";
import customerRoutes from "./routes/customers.js";
import dataRoutes from "./routes/data.js";

const app = express();

// The browser app may live on another origin (for example a static host), so allow it to call the API.
app.use(cors());
// Bodies arrive as text and each route parses them with readJson(), so a malformed body is a
// handled "not JSON" case and never a framework error.
app.use(express.text({ type: () => true, limit: "5mb" }));

app.use("/api/auth", authRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/data", dataRoutes);
app.use("/api", (_req, res) => res.status(404).json({ error: "Not found." }));

// In production (npm run build, then npm start) the same server also serves the built React app.
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");
if (fs.existsSync(path.join(dist, "index.html"))) {
  app.use(express.static(dist));
  // Client-side routes (/dashboard/bookings, ...) all fall back to index.html.
  app.use((req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    res.sendFile(path.join(dist, "index.html"));
  });
}

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log(`CaterFlow server listening on http://localhost:${port}`);
});
