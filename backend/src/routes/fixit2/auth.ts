import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { pool, queryOne, query } from "../../db/pool";
import { ApiError } from "../../middleware/errorHandler";

// Mounted at /api/auth in index.ts. Mirrors the sandbox, email-keyed auth
// contract the FixIt-2 frontend's authStore.ts already speaks (no
// passwords — this is a demo/sandbox login used by the FixIt-2 UI).
export const fixit2AuthRouter = Router();

const asyncHandler =
  (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: (err?: unknown) => void) => {
    fn(req, res).catch(next);
  };

type PropertyRow = {
  id: number;
  name: string;
  address: string;
  property_type: string;
  owner_id: number;
};

type UserRow = {
  id: number;
  uid: string | null;
  email: string;
  display_name: string | null;
  photo_url: string | null;
  role: string;
  phone: string | null;
};

async function propertiesFor(userId: number): Promise<PropertyRow[]> {
  return query<PropertyRow>(
    `SELECT id, name, address, property_type, owner_id
     FROM fx2_properties WHERE owner_id = $1 ORDER BY id`,
    [userId],
  );
}

async function userOut(user: UserRow) {
  return { ...user, properties: await propertiesFor(user.id) };
}

const registerOrLoginSchema = z.object({
  email: z.string().trim().email(),
  display_name: z.string().trim().optional(),
  photo_url: z.string().trim().optional(),
  role: z.string().trim().default("user"),
  phone: z.string().trim().optional(),
  uid: z.string().trim().optional(),
});

// POST /api/auth/register-or-login — creates the sandbox user on first
// login (plus a default property for the 'user' role), otherwise no-ops.
fixit2AuthRouter.post(
  "/register-or-login",
  asyncHandler(async (req, res) => {
    const body = registerOrLoginSchema.parse(req.body);

    let user = await queryOne<UserRow>(
      `SELECT id, uid, email, display_name, photo_url, role, phone
       FROM fx2_users WHERE email = $1`,
      [body.email],
    );

    if (!user) {
      const displayName =
        body.display_name || body.email.split("@")[0].replace(/^./, (c) => c.toUpperCase());
      const photoUrl =
        body.photo_url ||
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150";

      user = await queryOne<UserRow>(
        `INSERT INTO fx2_users (email, uid, display_name, photo_url, role, phone)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, uid, email, display_name, photo_url, role, phone`,
        [body.email, body.uid ?? null, displayName, photoUrl, body.role, body.phone ?? null],
      );

      if (user && user.role === "user") {
        await pool.query(
          `INSERT INTO fx2_properties (name, address, property_type, owner_id)
           VALUES ($1, $2, $3, $4)`,
          ["Primary Home", "100 Main Street, Indiranagar, Bengaluru, KA", "Apartment", user.id],
        );
      }
    }

    res.json(await userOut(user!));
  }),
);

// GET /api/auth/profile?email=...
fixit2AuthRouter.get(
  "/profile",
  asyncHandler(async (req, res) => {
    const email = z.string().email().parse(req.query.email);
    const user = await queryOne<UserRow>(
      `SELECT id, uid, email, display_name, photo_url, role, phone
       FROM fx2_users WHERE email = $1`,
      [email],
    );
    if (!user) throw new ApiError(404, "User not found");
    res.json(await userOut(user));
  }),
);

const updateProfileSchema = z.object({
  display_name: z.string().trim().optional(),
  photo_url: z.string().trim().optional(),
  phone: z.string().trim().optional(),
  role: z.string().trim().optional(),
});

// PUT /api/auth/profile?email=...
fixit2AuthRouter.put(
  "/profile",
  asyncHandler(async (req, res) => {
    const email = z.string().email().parse(req.query.email);
    const body = updateProfileSchema.parse(req.body);

    const existing = await queryOne<UserRow>(
      `SELECT id FROM fx2_users WHERE email = $1`,
      [email],
    );
    if (!existing) throw new ApiError(404, "User not found");

    const user = await queryOne<UserRow>(
      `UPDATE fx2_users SET
         display_name = COALESCE($2, display_name),
         photo_url = COALESCE($3, photo_url),
         phone = COALESCE($4, phone),
         role = COALESCE($5, role)
       WHERE email = $1
       RETURNING id, uid, email, display_name, photo_url, role, phone`,
      [email, body.display_name ?? null, body.photo_url ?? null, body.phone ?? null, body.role ?? null],
    );
    res.json(await userOut(user!));
  }),
);

const createPropertySchema = z.object({
  name: z.string().trim().min(1),
  address: z.string().trim().min(1),
  property_type: z.string().trim().default("Apartment"),
});

// POST /api/auth/properties?email=...
fixit2AuthRouter.post(
  "/properties",
  asyncHandler(async (req, res) => {
    const email = z.string().email().parse(req.query.email);
    const body = createPropertySchema.parse(req.body);

    const user = await queryOne<UserRow>(`SELECT id FROM fx2_users WHERE email = $1`, [email]);
    if (!user) throw new ApiError(404, "User not found");

    const property = await queryOne<PropertyRow>(
      `INSERT INTO fx2_properties (name, address, property_type, owner_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, address, property_type, owner_id`,
      [body.name, body.address, body.property_type, user.id],
    );
    res.json(property);
  }),
);

// DELETE /api/auth/properties/:id?email=...
fixit2AuthRouter.delete(
  "/properties/:id",
  asyncHandler(async (req, res) => {
    const email = z.string().email().parse(req.query.email);
    const propertyId = z.coerce.number().int().parse(req.params.id);

    const user = await queryOne<UserRow>(`SELECT id FROM fx2_users WHERE email = $1`, [email]);
    if (!user) throw new ApiError(404, "User not found");

    const deleted = await queryOne(
      `DELETE FROM fx2_properties WHERE id = $1 AND owner_id = $2 RETURNING id`,
      [propertyId, user.id],
    );
    if (!deleted) throw new ApiError(404, "Property not found or access denied");

    res.json({ message: "Property successfully deleted" });
  }),
);
