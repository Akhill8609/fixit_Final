import { createHmac, randomUUID } from "node:crypto";
import { env, paymentsMock } from "../config/env";
import { query, queryOne } from "../db/pool";
import { ApiError } from "../middleware/errorHandler";

export interface PaymentRow {
  id: string;
  booking_id: string;
  amount: string;
  status: "created" | "paid" | "failed" | "refunded";
  payment_method: string | null;
  transaction_id: string | null;
  created_at: string;
}

/** Booking + its price, scoped to the owner. */
async function loadBookingForUser(bookingId: string, userId: string) {
  const row = await queryOne<{
    id: string;
    user_id: string;
    total_price: string;
    booking_status: string;
  }>(
    `SELECT bk.id, bk.user_id, b.total_price, bk.status AS booking_status
     FROM bookings bk JOIN bids b ON b.id = bk.bid_id
     WHERE bk.id = $1`,
    [bookingId],
  );
  if (!row) throw new ApiError(404, "Booking not found");
  if (row.user_id !== userId) throw new ApiError(403, "Not your booking");
  return row;
}

async function paidPaymentFor(bookingId: string): Promise<boolean> {
  const row = await queryOne(
    "SELECT 1 FROM payments WHERE booking_id = $1 AND status = 'paid'",
    [bookingId],
  );
  return row != null;
}

export interface OrderResult {
  mock: boolean;
  amount: number; // paise (what the gateway expects)
  currency: "INR";
  payment_db_id: string; // our payments.id
  key_id?: string; // real mode: Razorpay key for checkout
  order_id?: string; // real mode: Razorpay order id
}

/** Create a payment order for a booking (Razorpay test order, or a mock one). */
export async function createOrder(
  bookingId: string,
  userId: string,
): Promise<OrderResult> {
  const booking = await loadBookingForUser(bookingId, userId);
  if (await paidPaymentFor(bookingId)) {
    throw new ApiError(409, "This booking is already paid");
  }

  const rupees = Number(booking.total_price);
  const paise = Math.round(rupees * 100);

  if (paymentsMock) {
    const rows = await query<PaymentRow>(
      `INSERT INTO payments (booking_id, amount, status, transaction_id)
       VALUES ($1, $2, 'created', $3) RETURNING *`,
      [bookingId, rupees, `mock_order_${randomUUID()}`],
    );
    return {
      mock: true,
      amount: paise,
      currency: "INR",
      payment_db_id: rows[0].id,
    };
  }

  // Real Razorpay test-mode order via REST (no SDK dependency).
  const auth = Buffer.from(
    `${env.razorpayKeyId}:${env.razorpayKeySecret}`,
  ).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: paise,
      currency: "INR",
      receipt: `booking_${bookingId}`,
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    console.error("[payments] Razorpay order failed:", res.status, text);
    throw new ApiError(502, "Could not create a payment order with Razorpay");
  }
  const order = (await res.json()) as { id: string };

  const rows = await query<PaymentRow>(
    `INSERT INTO payments (booking_id, amount, status, transaction_id)
     VALUES ($1, $2, 'created', $3) RETURNING *`,
    [bookingId, rupees, order.id],
  );

  return {
    mock: false,
    amount: paise,
    currency: "INR",
    payment_db_id: rows[0].id,
    key_id: env.razorpayKeyId,
    order_id: order.id,
  };
}

/** Mark a mock payment paid (used when no Razorpay keys are configured). */
export async function verifyMockPayment(
  paymentDbId: string,
  userId: string,
): Promise<PaymentRow> {
  const payment = await queryOne<PaymentRow & { user_id: string }>(
    `SELECT p.*, bk.user_id FROM payments p
     JOIN bookings bk ON bk.id = p.booking_id
     WHERE p.id = $1`,
    [paymentDbId],
  );
  if (!payment) throw new ApiError(404, "Payment not found");
  if (payment.user_id !== userId) throw new ApiError(403, "Not your payment");

  const rows = await query<PaymentRow>(
    `UPDATE payments SET status = 'paid', payment_method = 'mock'
     WHERE id = $1 RETURNING *`,
    [paymentDbId],
  );
  return rows[0];
}

/** Verify a real Razorpay checkout callback and mark the payment paid. */
export async function verifyRazorpayPayment(
  input: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  },
  userId: string,
): Promise<PaymentRow> {
  const expected = createHmac("sha256", env.razorpayKeySecret)
    .update(`${input.razorpay_order_id}|${input.razorpay_payment_id}`)
    .digest("hex");
  if (expected !== input.razorpay_signature) {
    throw new ApiError(400, "Payment signature verification failed");
  }

  const payment = await queryOne<PaymentRow & { user_id: string }>(
    `SELECT p.*, bk.user_id FROM payments p
     JOIN bookings bk ON bk.id = p.booking_id
     WHERE p.transaction_id = $1`,
    [input.razorpay_order_id],
  );
  if (!payment) throw new ApiError(404, "Payment order not found");
  if (payment.user_id !== userId) throw new ApiError(403, "Not your payment");

  const rows = await query<PaymentRow>(
    `UPDATE payments
     SET status = 'paid', payment_method = 'razorpay', transaction_id = $2
     WHERE id = $1 RETURNING *`,
    [payment.id, input.razorpay_payment_id],
  );
  return rows[0];
}
