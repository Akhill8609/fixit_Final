import type { Server as HttpServer } from "node:http";
import { Server, type Socket } from "socket.io";
import { env } from "./config/env";
import { verifyToken, type JwtPayload } from "./utils/jwt";
import { findWorkerById } from "./services/workerService";

let io: Server | null = null;

// Room naming:
//   user:<id>          — a specific customer
//   worker:<id>        — a specific worker
//   workers:<category> — all workers in a trade (for broadcast job alerts)
const userRoom = (id: string) => `user:${id}`;
const workerRoom = (id: string) => `worker:${id}`;
const categoryRoom = (category: string) => `workers:${category}`;

export function initSocket(server: HttpServer): Server {
  io = new Server(server, {
    cors: { origin: env.corsOrigins, credentials: true },
  });

  // Authenticate every connection with the same JWT the REST API uses.
  io.use((socket: Socket, next) => {
    const token =
      (socket.handshake.auth?.token as string | undefined) ??
      socket.handshake.headers.authorization?.replace(/^Bearer\s+/i, "");
    if (!token) return next(new Error("Missing auth token"));
    try {
      socket.data.auth = verifyToken(token) satisfies JwtPayload;
      next();
    } catch {
      next(new Error("Invalid auth token"));
    }
  });

  io.on("connection", async (socket) => {
    const auth = socket.data.auth as JwtPayload;
    if (auth.role === "user") {
      socket.join(userRoom(auth.sub));
    } else {
      socket.join(workerRoom(auth.sub));
      // Join the category room so this worker hears new-job broadcasts.
      try {
        const worker = await findWorkerById(auth.sub);
        if (worker) socket.join(categoryRoom(worker.category));
      } catch {
        /* non-fatal: worker still gets personal-room events */
      }
    }
  });

  console.log("[socket] Socket.io ready");
  return io;
}

// ─── Emit helpers (no-ops if the server isn't initialised) ──────────────────

export function notifyNewJob(
  category: string,
  payload: {
    diagnosis_id: string;
    category: string;
    issue: string | null;
    latitude: number | null;
    longitude: number | null;
  },
) {
  io?.to(categoryRoom(category)).emit("new_job", payload);
}

export function notifyNewBid(
  userId: string,
  payload: { diagnosis_id: string; total_price: string },
) {
  io?.to(userRoom(userId)).emit("new_bid", payload);
}

export function notifyJobAssigned(
  workerId: string,
  payload: { booking_id: string; issue: string | null },
) {
  io?.to(workerRoom(workerId)).emit("job_assigned", payload);
}
