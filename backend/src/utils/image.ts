import { randomUUID } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { env } from "../config/env";
import { ApiError } from "../middleware/errorHandler";

// Uploaded images are written here and served statically at /uploads.
export const UPLOADS_DIR = path.resolve(process.cwd(), "uploads");

const MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
};

export interface ParsedImage {
  base64: string; // raw base64 (no data URL prefix)
  mediaType: string; // e.g. "image/png"
}

/**
 * Accepts either a data URL ("data:image/png;base64,....") or raw base64 with a
 * separate mediaType, and returns the raw base64 + a validated media type.
 */
export function parseImageInput(
  imageBase64: string,
  mediaTypeHint?: string,
): ParsedImage {
  const dataUrl = /^data:(?<mime>[\w/+.-]+);base64,(?<data>.+)$/s.exec(
    imageBase64,
  );
  const base64 = dataUrl?.groups?.data ?? imageBase64;
  const mediaType = dataUrl?.groups?.mime ?? mediaTypeHint ?? "image/jpeg";

  if (!MIME_EXT[mediaType]) {
    throw new ApiError(
      400,
      `Unsupported image type "${mediaType}". Use JPEG, PNG, GIF, or WebP.`,
    );
  }
  if (!base64 || base64.length < 16) {
    throw new ApiError(400, "Image data is empty or malformed.");
  }
  return { base64, mediaType };
}

/** Persists a base64 image to the uploads dir and returns its public URL. */
export function saveImage(base64: string, mediaType: string): string {
  mkdirSync(UPLOADS_DIR, { recursive: true });
  const filename = `${randomUUID()}.${MIME_EXT[mediaType]}`;
  writeFileSync(path.join(UPLOADS_DIR, filename), Buffer.from(base64, "base64"));
  return `${env.publicUrl}/uploads/${filename}`;
}
