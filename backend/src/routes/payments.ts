import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";
import {
  createOrder,
  verifyMockPayment,
  verifyRazorpayPayment,
} from "../services/paymentService";

export const paymentsRouter = Router();

const asyncHandler =
  (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: (err?: unknown) => void) => {
    fn(req, res).catch(next);
  };

const orderSchema = z.object({ booking_id: z.string().uuid() });

// Either a real Razorpay callback, or a mock confirmation.
const verifySchema = z.union([
  z.object({
    razorpay_order_id: z.string().min(1),
    razorpay_payment_id: z.string().min(1),
    razorpay_signature: z.string().min(1),
  }),
  z.object({ mock_payment_id: z.string().uuid() }),
]);

// POST /payments/order — create a payment order for a booking.
paymentsRouter.post(
  "/order",
  requireAuth("user"),
  asyncHandler(async (req, res) => {
    const { booking_id } = orderSchema.parse(req.body);
    const order = await createOrder(booking_id, req.auth!.sub);
    res.status(201).json({ order });
  }),
);

// POST /payments/verify — confirm a payment (real signature or mock).
paymentsRouter.post(
  "/verify",
  requireAuth("user"),
  asyncHandler(async (req, res) => {
    const body = verifySchema.parse(req.body);
    const payment =
      "mock_payment_id" in body
        ? await verifyMockPayment(body.mock_payment_id, req.auth!.sub)
        : await verifyRazorpayPayment(body, req.auth!.sub);

    if (payment.status !== "paid") {
      throw new ApiError(500, "Payment did not settle");
    }
    res.json({ payment });
  }),
);
