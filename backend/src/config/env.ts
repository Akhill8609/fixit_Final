import dotenv from "dotenv";

// Standalone app — load the local .env (this file used to also load a
// monorepo-root .env two levels up; that root no longer exists here).
dotenv.config();

function required(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === "") {
    throw new Error(
      `Missing required env var ${name}. Copy .env.example to .env and fill it in.`,
    );
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.API_PORT ?? 4000),
  databaseUrl: required("DATABASE_URL"),
  jwtSecret: required("JWT_SECRET"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
  corsOrigins: (process.env.CORS_ORIGIN ?? "http://localhost:3000")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),

  // Public base URL the API is reachable at — used to build image_url links.
  publicUrl: process.env.API_PUBLIC_URL ?? "http://localhost:4000",

  // ─── Vision (Week 3-4) ───────────────────────────────────────────────────
  // Ollama runs locally and free; it's the primary vision engine.
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL ?? "http://localhost:11434",
  ollamaModel: process.env.OLLAMA_MODEL ?? "llava:7b",
  // Claude is the fallback, used only when Ollama is unreachable. Optional.
  anthropicApiKey: process.env.ANTHROPIC_API_KEY ?? "",
  anthropicModel: process.env.ANTHROPIC_MODEL ?? "claude-opus-4-8",

  // ─── Payments (Week 9-10) — Razorpay TEST mode ───────────────────────────
  razorpayKeyId: process.env.RAZORPAY_KEY_ID ?? "",
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET ?? "",

  // ─── FixIt-2 compat layer (/api/*) — Groq-powered diagnosis + sandbox ───
  // Vision + text diagnosis engine used by the FixIt-2 frontend's
  // Diagnose page and DiagnosisTool widget (routes/fixit2/diagnosis.ts).
  groqApiKey: process.env.GROQ_API_KEY ?? "",
  googleApiKey: process.env.GOOGLE_API_KEY ?? "",
  groqDiagnosisModel:
    process.env.GROQ_DIAGNOSIS_MODEL ?? "llama-3.3-70b-versatile",
};

// When no real test keys are set, payments run in mock mode so the full
// booking→pay loop still works locally without a Razorpay account.
export const paymentsMock =
  !env.razorpayKeyId ||
  env.razorpayKeyId.includes("xxxxx") ||
  !env.razorpayKeySecret;

export const isProd = env.nodeEnv === "production";
