import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";

/** Roles are namespaced so a user token can't be used on worker-only routes. */
export type Role = "user" | "worker";

export interface JwtPayload {
  sub: string; // user or worker id
  role: Role;
  phone: string;
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  } as SignOptions);
}

export function verifyToken(token: string): JwtPayload {
  const decoded = jwt.verify(token, env.jwtSecret);
  if (typeof decoded === "string") {
    throw new Error("Malformed token");
  }
  return decoded as unknown as JwtPayload;
}
