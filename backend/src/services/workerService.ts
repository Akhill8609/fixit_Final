import bcrypt from "bcryptjs";
import { query, queryOne } from "../db/pool";
import { ApiError } from "../middleware/errorHandler";

export interface WorkerRow {
  id: string;
  phone: string;
  name: string;
  password_hash: string;
  tier: "skilled" | "unskilled";
  category: string;
  experience_years: number;
  rating: string; // NUMERIC → string from pg
  rating_count: number;
  verification_status: "pending" | "verified" | "rejected";
  available: boolean;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
  updated_at: string;
}

export interface PublicWorker {
  id: string;
  phone: string;
  name: string;
  tier: WorkerRow["tier"];
  category: string;
  experience_years: number;
  rating: number;
  rating_count: number;
  verification_status: WorkerRow["verification_status"];
  available: boolean;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
}

export function toPublicWorker(row: WorkerRow): PublicWorker {
  return {
    id: row.id,
    phone: row.phone,
    name: row.name,
    tier: row.tier,
    category: row.category,
    experience_years: row.experience_years,
    rating: Number(row.rating),
    rating_count: row.rating_count,
    verification_status: row.verification_status,
    available: row.available,
    latitude: row.latitude,
    longitude: row.longitude,
    created_at: row.created_at,
  };
}

const SALT_ROUNDS = 10;

export async function createWorker(input: {
  phone: string;
  name: string;
  password: string;
  category: string;
  tier: "skilled" | "unskilled";
  experienceYears: number;
  latitude?: number | null;
  longitude?: number | null;
}): Promise<WorkerRow> {
  const existing = await queryOne<{ id: string }>(
    "SELECT id FROM workers WHERE phone = $1",
    [input.phone],
  );
  if (existing) {
    throw new ApiError(409, "A worker with this phone number already exists");
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  // MVP: auto-verify. A real flow would flag for manual admin review here.
  const rows = await query<WorkerRow>(
    `INSERT INTO workers
       (phone, name, password_hash, category, tier, experience_years,
        verification_status, latitude, longitude)
     VALUES ($1,$2,$3,$4,$5,$6,'verified',$7,$8)
     RETURNING *`,
    [
      input.phone,
      input.name,
      passwordHash,
      input.category,
      input.tier,
      input.experienceYears,
      input.latitude ?? null,
      input.longitude ?? null,
    ],
  );
  return rows[0];
}

export async function findWorkerByPhone(
  phone: string,
): Promise<WorkerRow | null> {
  return queryOne<WorkerRow>("SELECT * FROM workers WHERE phone = $1", [phone]);
}

export async function findWorkerById(id: string): Promise<WorkerRow | null> {
  return queryOne<WorkerRow>("SELECT * FROM workers WHERE id = $1", [id]);
}

export async function verifyWorkerPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

/** Partial profile update. Only provided fields are changed. */
export async function updateWorker(
  id: string,
  patch: {
    tier?: "skilled" | "unskilled";
    category?: string;
    experienceYears?: number;
    available?: boolean;
    latitude?: number;
    longitude?: number;
  },
): Promise<WorkerRow> {
  const sets: string[] = [];
  const params: unknown[] = [];
  const add = (col: string, val: unknown) => {
    params.push(val);
    sets.push(`${col} = $${params.length}`);
  };

  if (patch.tier !== undefined) add("tier", patch.tier);
  if (patch.category !== undefined) add("category", patch.category);
  if (patch.experienceYears !== undefined)
    add("experience_years", patch.experienceYears);
  if (patch.available !== undefined) add("available", patch.available);
  if (patch.latitude !== undefined) add("latitude", patch.latitude);
  if (patch.longitude !== undefined) add("longitude", patch.longitude);

  if (sets.length === 0) {
    const current = await findWorkerById(id);
    if (!current) throw new ApiError(404, "Worker not found");
    return current;
  }

  sets.push("updated_at = now()");
  params.push(id);
  const rows = await query<WorkerRow>(
    `UPDATE workers SET ${sets.join(", ")} WHERE id = $${params.length} RETURNING *`,
    params,
  );
  if (rows.length === 0) throw new ApiError(404, "Worker not found");
  return rows[0];
}
