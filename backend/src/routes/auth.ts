import { Router, type Request, type Response } from "express";
import { z } from "zod";
import {
  createUser,
  findUserById,
  findUserByPhone,
  toPublicUser,
  verifyPassword,
} from "../services/userService";
import { signToken } from "../utils/jwt";
import { ApiError } from "../middleware/errorHandler";
import { requireAuth } from "../middleware/auth";

export const authRouter = Router();

// E.164-ish: optional +, 8–15 digits. Loose on purpose for the MVP.
const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[0-9]{8,15}$/, "Enter a valid phone number");

const registerSchema = z.object({
  phone: phoneSchema,
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
});

const loginSchema = z.object({
  phone: phoneSchema,
  password: z.string().min(1, "Password is required"),
});

// Wrap async handlers so thrown/rejected errors reach the error middleware.
const asyncHandler =
  (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: (err?: unknown) => void) => {
    fn(req, res).catch(next);
  };

// POST /auth/register — phone + password signup, returns a JWT.
authRouter.post(
  "/register",
  asyncHandler(async (req, res) => {
    const body = registerSchema.parse(req.body);
    const user = await createUser(body);
    const token = signToken({ sub: user.id, role: "user", phone: user.phone });
    res.status(201).json({ token, user: toPublicUser(user) });
  }),
);

// POST /auth/login — verify credentials, return a JWT.
authRouter.post(
  "/login",
  asyncHandler(async (req, res) => {
    const body = loginSchema.parse(req.body);
    const user = await findUserByPhone(body.phone);
    // Same error whether the phone or password is wrong (no user enumeration).
    if (!user || !(await verifyPassword(body.password, user.password_hash))) {
      throw new ApiError(401, "Invalid phone number or password");
    }
    const token = signToken({ sub: user.id, role: "user", phone: user.phone });
    res.json({ token, user: toPublicUser(user) });
  }),
);

// GET /auth/me — current user from the Bearer token.
authRouter.get(
  "/me",
  requireAuth("user"),
  asyncHandler(async (req, res) => {
    const user = await findUserById(req.auth!.sub);
    if (!user) throw new ApiError(404, "User not found");
    res.json({ user: toPublicUser(user) });
  }),
);
