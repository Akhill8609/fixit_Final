import type { NextFunction, Request, Response } from "express";
import { verifyToken, type JwtPayload, type Role } from "../utils/jwt";
import { ApiError } from "./errorHandler";

// Augment Express's Request so `req.auth` is typed everywhere downstream.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      auth?: JwtPayload;
    }
  }
}

/** Requires a valid Bearer token. Optionally restricts to specific roles. */
export function requireAuth(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new ApiError(401, "Missing or malformed Authorization header");
    }
    const token = header.slice("Bearer ".length).trim();

    let payload: JwtPayload;
    try {
      payload = verifyToken(token);
    } catch {
      throw new ApiError(401, "Invalid or expired token");
    }

    if (roles.length > 0 && !roles.includes(payload.role)) {
      throw new ApiError(403, "Insufficient permissions");
    }

    req.auth = payload;
    next();
  };
}
