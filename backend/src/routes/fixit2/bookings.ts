import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { pool, queryOne, query } from "../../db/pool";
import { ApiError } from "../../middleware/errorHandler";

// Mounted at /api in index.ts (routes below add their own /bookings.. and
// /technicians prefixes to match the FixIt-2 frontend's exact call sites).
export const fixit2BookingsRouter = Router();

const asyncHandler =
  (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: (err?: unknown) => void) => {
    fn(req, res).catch(next);
  };

type TechnicianRow = {
  id: number;
  name: string;
  skills: string;
  experience_years: number;
  certifications: string | null;
  rating: number;
  reviews_count: number;
  hourly_rate: number;
  is_verified: boolean;
  latitude: number;
  longitude: number;
  status: string;
};

type BookingRow = {
  id: number;
  user_id: number;
  technician_id: number | null;
  property_id: number | null;
  category: string;
  issue: string | null;
  status: string;
  scheduled_time: string | null;
  latitude: number | null;
  longitude: number | null;
  payment_status: string;
  payment_method: string;
  payment_amount: number;
  created_at: Date;
};

const DEFAULT_TECHNICIANS: Array<Omit<TechnicianRow, "id">> = [
  {
    name: "Rajesh Kumar",
    skills: "plumbing, pipe leakage, tap repair",
    experience_years: 8,
    certifications: "Master Plumber Certification",
    rating: 4.9,
    reviews_count: 42,
    hourly_rate: 500,
    is_verified: true,
    latitude: 12.9782,
    longitude: 77.5919,
    status: "available",
  },
  {
    name: "Amit Sharma",
    skills: "electrical, wiring, short circuit, socket",
    experience_years: 6,
    certifications: "Licensed High-Voltage Electrician",
    rating: 4.8,
    reviews_count: 28,
    hourly_rate: 450,
    is_verified: true,
    latitude: 12.9654,
    longitude: 77.6015,
    status: "available",
  },
  {
    name: "Priya Singh",
    skills: "appliance, HVAC, geyser, refrigerator",
    experience_years: 7,
    certifications: "Certified Electronics Repair Specialist",
    rating: 4.75,
    reviews_count: 35,
    hourly_rate: 550,
    is_verified: true,
    latitude: 12.9818,
    longitude: 77.611,
    status: "available",
  },
  {
    name: "Vikram Rao",
    skills: "handyman, wall mounting, lock repair, carpentry",
    experience_years: 10,
    certifications: "Standard General Assembly Certificate",
    rating: 4.6,
    reviews_count: 52,
    hourly_rate: 350,
    is_verified: true,
    latitude: 12.9592,
    longitude: 77.5841,
    status: "available",
  },
];

async function seedTechniciansIfNeeded(): Promise<void> {
  const [{ count }] = await query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM fx2_technicians`,
  );
  if (Number(count) > 0) return;

  for (const t of DEFAULT_TECHNICIANS) {
    await pool.query(
      `INSERT INTO fx2_technicians
        (name, skills, experience_years, certifications, rating, reviews_count,
         hourly_rate, is_verified, latitude, longitude, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [
        t.name, t.skills, t.experience_years, t.certifications, t.rating,
        t.reviews_count, t.hourly_rate, t.is_verified, t.latitude, t.longitude, t.status,
      ],
    );
  }
}

// Fallback sandbox user for un-authenticated (mock-auth) requests — the
// FixIt-2 frontend doesn't send an auth token for booking calls, so bookings
// are scoped to whichever email the client most recently registered/logged
// in as, tracked via a shared "sandbox" user when none is supplied.
async function resolveSandboxUserId(email?: string | null): Promise<number> {
  if (email) {
    const user = await queryOne<{ id: number }>(
      `SELECT id FROM fx2_users WHERE email = $1`,
      [email],
    );
    if (user) return user.id;
  }
  // No email given — fall back to (or create) a generic sandbox user so
  // the booking flow still works standalone.
  const existing = await queryOne<{ id: number }>(
    `SELECT id FROM fx2_users WHERE email = 'sandbox@fixit.local'`,
  );
  if (existing) return existing.id;
  const created = await queryOne<{ id: number }>(
    `INSERT INTO fx2_users (email, display_name, role) VALUES ('sandbox@fixit.local', 'Sandbox User', 'user') RETURNING id`,
  );
  return created!.id;
}

function matchTechnician(techs: TechnicianRow[], category: string): TechnicianRow | null {
  const cat = category.toLowerCase();
  for (const t of techs) {
    const skills = t.skills.toLowerCase().split(",").map((s) => s.trim());
    if (skills.some((s) => s.includes(cat) || cat.includes(s))) return t;
  }
  return techs[0] ?? null;
}

// GET /api/technicians and /api/bookings/technicians ?category=
const technicianListHandler = asyncHandler(async (req, res) => {
  await seedTechniciansIfNeeded();
  const category = typeof req.query.category === "string" ? req.query.category : undefined;
  const all = await query<TechnicianRow>(`SELECT * FROM fx2_technicians ORDER BY id`);
  if (!category) return void res.json(all);

  const catLower = category.toLowerCase();
  const filtered = all.filter((t) =>
    t.skills.toLowerCase().split(",").some((s) => {
      const skill = s.trim();
      return skill.includes(catLower) || catLower.includes(skill);
    }),
  );
  res.json(filtered.length > 0 ? filtered : all);
});
fixit2BookingsRouter.get("/technicians", technicianListHandler);
fixit2BookingsRouter.get("/bookings/technicians", technicianListHandler);

// GET /api/bookings — sandbox: returns all bookings (no per-user auth on this route).
fixit2BookingsRouter.get(
  "/bookings",
  asyncHandler(async (_req, res) => {
    const rows = await query<BookingRow>(`SELECT * FROM fx2_bookings ORDER BY id DESC`);
    res.json(rows);
  }),
);

const createBookingSchema = z.object({
  property_id: z.coerce.number().int().optional().nullable(),
  category: z.string().trim().min(1),
  issue: z.string().trim().optional(),
  issue_description: z.string().trim().optional(), // frontend sends this name
  scheduled_time: z.string().trim().optional(),
  technician_id: z.coerce.number().int().optional().nullable(),
  payment_amount: z.coerce.number().default(0),
  payment_method: z.string().trim().default("UPI"),
  email: z.string().email().optional(),
});

// POST /api/bookings/create — auto-matches (or honors a pre-selected)
// technician and creates the booking.
fixit2BookingsRouter.post(
  "/bookings/create",
  asyncHandler(async (req, res) => {
    const body = createBookingSchema.parse(req.body);
    await seedTechniciansIfNeeded();

    const userId = await resolveSandboxUserId(body.email);
    const available = await query<TechnicianRow>(
      `SELECT * FROM fx2_technicians WHERE status = 'available' ORDER BY id`,
    );

    let assigned: TechnicianRow | null = null;
    if (body.technician_id) {
      assigned = available.find((t) => t.id === body.technician_id) ?? null;
    }
    if (!assigned) {
      assigned = matchTechnician(available, body.category);
    }

    const issue = body.issue_description ?? body.issue ?? null;
    const status = assigned ? "accepted" : "pending";
    const lat = assigned ? assigned.latitude : 12.9716;
    const lng = assigned ? assigned.longitude : 77.5946;

    const booking = await queryOne<BookingRow>(
      `INSERT INTO fx2_bookings
        (user_id, technician_id, property_id, category, issue, status,
         scheduled_time, latitude, longitude, payment_status, payment_method, payment_amount)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       RETURNING *`,
      [
        userId,
        assigned?.id ?? null,
        body.property_id ?? null,
        body.category,
        issue,
        status,
        body.scheduled_time ?? "instant",
        lat,
        lng,
        body.payment_amount > 0 ? "paid" : "pending",
        body.payment_method,
        body.payment_amount,
      ],
    );

    if (assigned) {
      await pool.query(`UPDATE fx2_technicians SET status = 'busy' WHERE id = $1`, [assigned.id]);
    }

    res.json(booking);
  }),
);

// Bangalore city-center — the simulated tracking target, matching the
// original sandbox behaviour.
const TARGET_LAT = 12.9716;
const TARGET_LNG = 77.5946;
const TRACKING_DURATION_MIN = 5;

// GET /api/bookings/:id/tracking — deterministic time-based simulation:
// the technician's marker glides from their start coords to the target
// over TRACKING_DURATION_MIN minutes, and status advances accordingly.
fixit2BookingsRouter.get(
  "/bookings/:id/tracking",
  asyncHandler(async (req, res) => {
    const id = z.coerce.number().int().parse(req.params.id);
    const booking = await queryOne<BookingRow>(`SELECT * FROM fx2_bookings WHERE id = $1`, [id]);
    if (!booking) throw new ApiError(404, "Booking not found");

    if (booking.status === "cancelled" || booking.status === "completed") {
      return void res.json({
        status: booking.status,
        latitude: booking.latitude,
        longitude: booking.longitude,
        eta_minutes: 0,
      });
    }

    const startLat = booking.latitude ?? 12.9782;
    const startLng = booking.longitude ?? 77.5919;
    const elapsedMin =
      (Date.now() - new Date(booking.created_at).getTime()) / 60000;
    const progress = Math.min(1, Math.max(0, elapsedMin / TRACKING_DURATION_MIN));

    const currentLat = startLat + (TARGET_LAT - startLat) * progress;
    const currentLng = startLng + (TARGET_LNG - startLng) * progress;
    const etaMinutes = Math.max(0, Math.round(TRACKING_DURATION_MIN - elapsedMin));

    let status = booking.status;
    if (progress >= 1) status = "in_progress";
    else if (progress >= 0.66) status = "arrived";
    else if (progress >= 0.2) status = "en_route";

    if (status !== booking.status) {
      await pool.query(`UPDATE fx2_bookings SET status = $2 WHERE id = $1`, [id, status]);
    }

    res.json({ status, latitude: currentLat, longitude: currentLng, eta_minutes: etaMinutes });
  }),
);

// POST /api/bookings/:id/cancel
fixit2BookingsRouter.post(
  "/bookings/:id/cancel",
  asyncHandler(async (req, res) => {
    const id = z.coerce.number().int().parse(req.params.id);
    const booking = await queryOne<BookingRow>(`SELECT * FROM fx2_bookings WHERE id = $1`, [id]);
    if (!booking) throw new ApiError(404, "Booking not found");

    const updated = await queryOne<BookingRow>(
      `UPDATE fx2_bookings SET status = 'cancelled' WHERE id = $1 RETURNING *`,
      [id],
    );
    if (booking.technician_id) {
      await pool.query(`UPDATE fx2_technicians SET status = 'available' WHERE id = $1`, [
        booking.technician_id,
      ]);
    }
    res.json(updated);
  }),
);

const reviewSchema = z.object({
  rating: z.coerce.number().min(0).max(5),
  comment: z.string().trim().optional().default(""),
});

// POST /api/bookings/:id/review — marks completed and updates the
// technician's weighted rating average.
fixit2BookingsRouter.post(
  "/bookings/:id/review",
  asyncHandler(async (req, res) => {
    const id = z.coerce.number().int().parse(req.params.id);
    const body = reviewSchema.parse(req.body);

    const booking = await queryOne<BookingRow>(`SELECT * FROM fx2_bookings WHERE id = $1`, [id]);
    if (!booking) throw new ApiError(404, "Booking not found");

    await pool.query(`UPDATE fx2_bookings SET status = 'completed' WHERE id = $1`, [id]);

    if (booking.technician_id) {
      const tech = await queryOne<TechnicianRow>(
        `SELECT * FROM fx2_technicians WHERE id = $1`,
        [booking.technician_id],
      );
      if (tech) {
        const totalScore = tech.rating * tech.reviews_count + body.rating;
        const newReviewsCount = tech.reviews_count + 1;
        const newRating = Math.round((totalScore / newReviewsCount) * 100) / 100;
        await pool.query(
          `UPDATE fx2_technicians SET rating = $2, reviews_count = $3, status = 'available' WHERE id = $1`,
          [tech.id, newRating, newReviewsCount],
        );
      }
    }

    res.json({ message: "Feedback submitted successfully" });
  }),
);
