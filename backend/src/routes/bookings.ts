import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";
import {
  acceptBid,
  listBookingsForUser,
  updateBookingStatus,
} from "../services/bookingService";
import { notifyJobAssigned } from "../socket";

export const bookingsRouter = Router();

const asyncHandler =
  (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: (err?: unknown) => void) => {
    fn(req, res).catch(next);
  };

const acceptSchema = z.object({ bid_id: z.string().uuid() });

const statusSchema = z.object({
  status: z.enum([
    "en_route",
    "arrived",
    "in_progress",
    "completed",
    "cancelled",
  ]),
});

// POST /bookings — user accepts a bid, creating a booking.
bookingsRouter.post(
  "/",
  requireAuth("user"),
  asyncHandler(async (req, res) => {
    const { bid_id } = acceptSchema.parse(req.body);
    const booking = await acceptBid(req.auth!.sub, bid_id);
    // Real-time: tell the selected worker they've been assigned.
    notifyJobAssigned(booking.worker_id, {
      booking_id: booking.id,
      issue: null,
    });
    res.status(201).json({ booking });
  }),
);

// GET /bookings — the current user's bookings.
bookingsRouter.get(
  "/",
  requireAuth("user"),
  asyncHandler(async (req, res) => {
    const bookings = await listBookingsForUser(req.auth!.sub);
    res.json({ bookings });
  }),
);

// PATCH /bookings/:id/status — worker advances, or user cancels.
bookingsRouter.patch(
  "/:id/status",
  requireAuth("user", "worker"),
  asyncHandler(async (req, res) => {
    const { status } = statusSchema.parse(req.body);
    const booking = await updateBookingStatus(
      req.params.id,
      { role: req.auth!.role, id: req.auth!.sub },
      status,
    );
    res.json({ booking });
  }),
);
