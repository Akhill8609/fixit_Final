import { createServer } from "node:http";
import express from "express";
import cors from "cors";
import { env } from "./config/env";
import { initSocket } from "./socket";
import { authRouter } from "./routes/auth";
import { diagnosisRouter } from "./routes/diagnosis";
import { workerRouter } from "./routes/worker";
import { bidsRouter } from "./routes/bids";
import { bookingsRouter } from "./routes/bookings";
import { paymentsRouter } from "./routes/payments";
import { fixit2AuthRouter } from "./routes/fixit2/auth";
import { fixit2BookingsRouter } from "./routes/fixit2/bookings";
import { fixit2HomeRouter } from "./routes/fixit2/home";
import { fixit2DiagnosisRouter } from "./routes/fixit2/diagnosis";
import { ensureFixit2Schema } from "./db/ensureFixit2Schema";
import { errorHandler, notFound } from "./middleware/errorHandler";
import { UPLOADS_DIR } from "./utils/image";

const app = express();

app.use(
  cors({
    origin: env.corsOrigins,
    credentials: true,
  }),
);
app.use(express.json({ limit: "10mb" })); // headroom for base64 images later

// Health check — used by Railway/Render and for a quick "is it up?" curl.
app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "fixit-api", env: env.nodeEnv });
});

app.use("/auth", authRouter);
app.use("/diagnose", diagnosisRouter);
app.use("/worker", workerRouter);
app.use("/bids", bidsRouter);
app.use("/bookings", bookingsRouter);
app.use("/payments", paymentsRouter);

// ─── FixIt-2 compat layer ─────────────────────────────────────────────────
// Everything the FixIt-2 frontend (apps built from FIXIT-2/frontend) calls
// lives under /api/*, so it never collides with the routes above.
app.use("/api/auth", fixit2AuthRouter);
app.use("/api", fixit2BookingsRouter);
app.use("/api", fixit2HomeRouter);
app.use("/api", fixit2DiagnosisRouter);

// Serve uploaded diagnosis images.
app.use("/uploads", express.static(UPLOADS_DIR));

// 404 + centralized error handler must be registered last.
app.use(notFound);
app.use(errorHandler);

// Wrap Express in an HTTP server so Socket.io can share the same port.
const server = createServer(app);
initSocket(server);

ensureFixit2Schema().finally(() => {
  server.listen(env.port, () => {
    console.log(`[api] FixIt API listening on http://localhost:${env.port}`);
    console.log(`[api] allowed origins: ${env.corsOrigins.join(", ")}`);
  });
});
