import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";
import { submitBid } from "../services/bidService";
import { notifyNewBid } from "../socket";

export const bidsRouter = Router();

const asyncHandler =
  (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: (err?: unknown) => void) => {
    fn(req, res).catch(next);
  };

const bidSchema = z.object({
  diagnosis_id: z.string().uuid(),
  parts_price: z.coerce.number().nonnegative().max(10_000_000),
  labour_price: z.coerce.number().nonnegative().max(10_000_000),
});

// POST /bids — a worker bids on a job.
bidsRouter.post(
  "/",
  requireAuth("worker"),
  asyncHandler(async (req, res) => {
    const b = bidSchema.parse(req.body);
    const { bid, ownerId } = await submitBid({
      diagnosisId: b.diagnosis_id,
      workerId: req.auth!.sub,
      partsPrice: b.parts_price,
      labourPrice: b.labour_price,
    });
    // Real-time: tell the job owner a new bid arrived.
    notifyNewBid(ownerId, {
      diagnosis_id: bid.diagnosis_id,
      total_price: bid.total_price,
    });
    res.status(201).json({ bid });
  }),
);
