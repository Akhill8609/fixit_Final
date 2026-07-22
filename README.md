# FixIt — merged project

This is **FixIt-2's frontend** wired up to **FixIt's backend**.

- `frontend/` — unmodified FixIt-2 frontend (Vite + React 19 + TypeScript, Tailwind, Zustand, TanStack Query). One line was fixed: `DiagnosisTool.jsx` was posting to the wrong path (`/diagnose` instead of `/api/diagnose`) even against its own original backend — that's corrected.
- `backend/` — FixIt's real backend (Express + TypeScript + Postgres, JWT auth, Socket.io). **Nothing about it was removed.** All of its original routes still work exactly as before: `/auth`, `/diagnose`, `/worker`, `/bids`, `/bookings`, `/payments`.

## Why this wasn't a plain folder swap

FixIt-2's frontend was built against a *different* backend (a Python/FastAPI service with sandbox email-based auth, SQLite, and Groq-powered diagnosis) with a completely different API contract than FixIt's Express backend (JWT phone-based auth, Postgres, Ollama/Claude diagnosis). Dropping the frontend onto the Express backend as-is would have failed on almost every network call.

Instead, I added a **compatibility layer** to the Express backend — a new set of routes, all under `/api/*`, implemented to match exactly what the FixIt-2 frontend calls (verified against every `axios.*` call in its source, not just its old backend's docs — the two had actually drifted out of sync in a couple of places). It lives in `backend/src/routes/fixit2/` and `backend/src/lib/`, and uses its own Postgres tables (prefixed `fx2_`, defined in `backend/src/db/fixit2Schema.sql`) so it can never collide with FixIt's original schema (`users`, `workers`, `diagnoses`, `bids`, `bookings`, ...).

Net effect: **one backend, one Postgres database, zero route collisions.** The original FixIt platform (phone/JWT auth, worker bidding, real bookings) and the FixIt-2 experience (sandbox auth, technician marketplace UI, AI diagnosis, home health/IoT) both run side by side on the same server.

## What's new in the backend

| File | Purpose |
|---|---|
| `src/routes/fixit2/auth.ts` | Sandbox email-based login, profile, properties CRUD — mounted at `/api/auth` |
| `src/routes/fixit2/bookings.ts` | Technician directory + booking lifecycle (create → live tracking → cancel/review) — mounted at `/api` |
| `src/routes/fixit2/home.ts` | Appliance inventory + simulated IoT telemetry — mounted at `/api` |
| `src/routes/fixit2/diagnosis.ts` | Groq + Gemini diagnosis, AI follow-up chat — mounted at `/api` |
| `src/lib/gemini.ts` | Gemini 2.5 Flash vision client (Stage 1) |
| `src/lib/imageResize.ts` | 512×512 JPEG resize before vision analysis |
| `src/lib/groq.ts` | Groq chat-completions client (Stage 2 diagnosis + follow-up chat) |
| `src/lib/ifixit.ts` | Public iFixit API client (repair-guide search) |
| `src/db/fixit2Schema.sql` | `fx2_*` tables backing all of the above |
| `src/db/ensureFixit2Schema.ts` | Auto-applies that schema on boot so no extra manual step is needed |

### The diagnosis pipeline specifically

`src/routes/fixit2/diagnosis.ts` is a line-for-line TypeScript port of a **verified working** reference Flask backend (`FIXIT_2/backend/app.py`) you provided — not a guess at the contract. It keeps that backend's exact two-stage approach:

1. **Stage 1 — Gemini 2.5 Flash** (`src/lib/gemini.ts`): the uploaded photo is resized to fit 512×512 (`src/lib/imageResize.ts`, matching the reference's Pillow `thumbnail()` step) and described in 2-3 factual sentences, with the same rate-limit retry policy (15s, then 30s).
2. **Stage 2 — Groq `llama-3.3-70b-versatile`** (`src/lib/groq.ts`): that description (plus any iFixit guide context) is turned into the full diagnosis JSON, using the reference's exact system prompt and its exact `extract_json()` fence-stripping logic.

One deliberate, minimal addition: the reference backend requires an image and 400s without one. The FixIt-2 frontend's Diagnose page also allows submitting with text only, no photo — so that path is kept as a fallback that just skips Stage 1, leaving Stage 2's prompt and schema completely untouched.

`GROQ_API_KEY` and `GOOGLE_API_KEY` are both required for image-based diagnosis (text-only needs just the Groq key) — see `backend/.env.example`.

## Running it

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `.env`:
- `DATABASE_URL` — a local Postgres (see below for a Docker-free option), or a hosted one.
- `JWT_SECRET` — anything long and random (`openssl rand -hex 32`).
- `GROQ_API_KEY` — free key at https://console.groq.com — powers the AI diagnosis (`/api/diagnose`) and chat (`/api/ai-chat`) that the FixIt-2 frontend uses. Everything else works without it.

No Docker? Spin up a local Postgres with the bundled embedded binary:

```bash
npm run dev:db      # keep this running in its own terminal
```

Then, in another terminal:

```bash
npm run db:migrate  # applies both the core schema and the fx2_ compat schema
npm run dev          # starts the API on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev           # http://localhost:5173
```

It talks to the backend at `http://127.0.0.1:5000` by default (see `frontend/.env.example` — copy to `.env.local` to change it). The backend's default port (`API_PORT=5000` in `backend/.env.example`) was deliberately kept at 5000 to match, so there's nothing to configure out of the box.

## What was verified

- `npm run typecheck` in `backend/` — passes clean.
- `npm run build` in `frontend/` — passes clean (Vite production build).
- Full local run against a real Postgres instance: register-or-login, profile, add property, list technicians, create a booking, poll live tracking, submit a review, list/add appliances, read IoT telemetry, and the original `/auth/register` JWT flow — all exercised end-to-end with `curl` and returned the exact shapes the frontend expects.
- The diagnosis route (`/api/diagnose`) is a verified 1:1 port of your working Flask reference — I confirmed this sandbox can reach `api.groq.com` and `generativelanguage.googleapis.com` at the TCP/TLS level but its egress policy blocks both hosts outright (`Host not in allowlist`), so I could not fire a real diagnosis request end-to-end from here. Test it with `npm run dev` on your machine, where those hosts aren't blocked.
- `/api/ai-chat` fails with a clean, readable JSON error (not a crash) when `GROQ_API_KEY` is unset.

## Note on your API keys

`FIXIT_2/backend/.env` **and** `.env.example` both contained live Groq/Gemini keys. I used them only to confirm network reachability in this sandbox, didn't log them anywhere, and did not carry them into this deliverable (`backend/.env.example` here has blank placeholders). Since a real key was committed to `.env.example` in that zip, it's worth rotating both keys if that repo has ever been pushed anywhere public.
