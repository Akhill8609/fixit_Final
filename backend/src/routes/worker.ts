import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";
import { signToken } from "../utils/jwt";
import {
  createWorker,
  findWorkerById,
  findWorkerByPhone,
  toPublicWorker,
  updateWorker,
  verifyWorkerPassword,
} from "../services/workerService";
import { listJobsForWorker } from "../services/jobMatcher";
import { listBidsForWorker } from "../services/bidService";
import { listBookingsForWorker } from "../services/bookingService";

export const workerRouter = Router();

const asyncHandler =
  (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: (err?: unknown) => void) => {
    fn(req, res).catch(next);
  };

const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[0-9]{8,15}$/, "Enter a valid phone number");

const registerSchema = z.object({
  phone: phoneSchema,
  name: z.string().trim().min(2).max(80),
  password: z.string().min(6).max(128),
  category: z.string().trim().min(2).max(40),
  tier: z.enum(["skilled", "unskilled"]).default("unskilled"),
  experience_years: z.coerce.number().int().min(0).max(70).default(0),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
});

const loginSchema = z.object({
  phone: phoneSchema,
  password: z.string().min(1),
});

const patchSchema = z.object({
  tier: z.enum(["skilled", "unskilled"]).optional(),
  category: z.string().trim().min(2).max(40).optional(),
  experience_years: z.coerce.number().int().min(0).max(70).optional(),
  available: z.boolean().optional(),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
});

// POST /worker/register
workerRouter.post(
  "/register",
  asyncHandler(async (req, res) => {
    const b = registerSchema.parse(req.body);
    const worker = await createWorker({
      phone: b.phone,
      name: b.name,
      password: b.password,
      category: b.category,
      tier: b.tier,
      experienceYears: b.experience_years,
      latitude: b.latitude,
      longitude: b.longitude,
    });
    const token = signToken({
      sub: worker.id,
      role: "worker",
      phone: worker.phone,
    });
    res.status(201).json({ token, worker: toPublicWorker(worker) });
  }),
);

// POST /worker/login
workerRouter.post(
  "/login",
  asyncHandler(async (req, res) => {
    const b = loginSchema.parse(req.body);
    const worker = await findWorkerByPhone(b.phone);
    if (!worker || !(await verifyWorkerPassword(b.password, worker.password_hash))) {
      throw new ApiError(401, "Invalid phone number or password");
    }
    const token = signToken({
      sub: worker.id,
      role: "worker",
      phone: worker.phone,
    });
    res.json({ token, worker: toPublicWorker(worker) });
  }),
);

// GET /worker/me
workerRouter.get(
  "/me",
  requireAuth("worker"),
  asyncHandler(async (req, res) => {
    const worker = await findWorkerById(req.auth!.sub);
    if (!worker) throw new ApiError(404, "Worker not found");
    res.json({ worker: toPublicWorker(worker) });
  }),
);

// PATCH /worker/me — update profile / availability / location
workerRouter.patch(
  "/me",
  requireAuth("worker"),
  asyncHandler(async (req, res) => {
    const b = patchSchema.parse(req.body);
    const worker = await updateWorker(req.auth!.sub, {
      tier: b.tier,
      category: b.category,
      experienceYears: b.experience_years,
      available: b.available,
      latitude: b.latitude,
      longitude: b.longitude,
    });
    res.json({ worker: toPublicWorker(worker) });
  }),
);

// GET /worker/jobs?radius=10 — jobs in the worker's category & radius
workerRouter.get(
  "/jobs",
  requireAuth("worker"),
  asyncHandler(async (req, res) => {
    const worker = await findWorkerById(req.auth!.sub);
    if (!worker) throw new ApiError(404, "Worker not found");
    const radius = Number(req.query.radius ?? 10);
    const jobs = await listJobsForWorker(
      worker,
      Number.isFinite(radius) && radius > 0 ? radius : 10,
    );
    res.json({ jobs });
  }),
);

// GET /worker/bids — the worker's own submitted bids
workerRouter.get(
  "/bids",
  requireAuth("worker"),
  asyncHandler(async (req, res) => {
    const bids = await listBidsForWorker(req.auth!.sub);
    res.json({ bids });
  }),
);

// GET /worker/bookings — jobs assigned to this worker
workerRouter.get(
  "/bookings",
  requireAuth("worker"),
  asyncHandler(async (req, res) => {
    const bookings = await listBookingsForWorker(req.auth!.sub);
    res.json({ bookings });
  }),
);
