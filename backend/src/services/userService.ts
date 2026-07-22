import bcrypt from "bcryptjs";
import { query, queryOne } from "../db/pool";
import { ApiError } from "../middleware/errorHandler";

export interface UserRow {
  id: string;
  phone: string;
  name: string;
  password_hash: string;
  created_at: string;
}

/** Public shape — never leak password_hash to the client. */
export interface PublicUser {
  id: string;
  phone: string;
  name: string;
  created_at: string;
}

export function toPublicUser(row: UserRow): PublicUser {
  const { password_hash, ...rest } = row;
  void password_hash;
  return rest;
}

const SALT_ROUNDS = 10;

export async function createUser(input: {
  phone: string;
  name: string;
  password: string;
}): Promise<UserRow> {
  const existing = await queryOne<{ id: string }>(
    "SELECT id FROM users WHERE phone = $1",
    [input.phone],
  );
  if (existing) {
    throw new ApiError(409, "An account with this phone number already exists");
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  const rows = await query<UserRow>(
    `INSERT INTO users (phone, name, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, phone, name, password_hash, created_at`,
    [input.phone, input.name, passwordHash],
  );
  return rows[0];
}

export async function findUserByPhone(phone: string): Promise<UserRow | null> {
  return queryOne<UserRow>("SELECT * FROM users WHERE phone = $1", [phone]);
}

export async function findUserById(id: string): Promise<UserRow | null> {
  return queryOne<UserRow>("SELECT * FROM users WHERE id = $1", [id]);
}

export async function verifyPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}
