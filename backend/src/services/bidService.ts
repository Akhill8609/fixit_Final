import { query, queryOne } from "../db/pool";
import { ApiError } from "../middleware/errorHandler";

export interface BidRow {
  id: string;
  diagnosis_id: string;
  worker_id: string;
  parts_price: string;
  labour_price: string;
  total_price: string;
  status: "pending" | "accepted" | "rejected" | "withdrawn";
  created_at: string;
}

/** A bid enriched with worker details, for the user choosing a professional. */
export interface BidWithWorker extends BidRow {
  worker_name: string;
  worker_tier: "skilled" | "unskilled";
  worker_rating: number;
  worker_rating_count: number;
  worker_verification: "pending" | "verified" | "rejected";
}

export interface SubmitBidResult {
  bid: BidRow;
  ownerId: string;
  diagnosisId: string;
}

export async function submitBid(input: {
  diagnosisId: string;
  workerId: string;
  partsPrice: number;
  labourPrice: number;
}): Promise<SubmitBidResult> {
  // The job must exist and match the worker's category.
  const diag = await queryOne<{ category: string; user_id: string }>(
    "SELECT category, user_id FROM diagnoses WHERE id = $1",
    [input.diagnosisId],
  );
  if (!diag) throw new ApiError(404, "Job not found");

  const worker = await queryOne<{ category: string }>(
    "SELECT category FROM workers WHERE id = $1",
    [input.workerId],
  );
  if (worker && worker.category !== diag.category) {
    throw new ApiError(
      403,
      `This job is a ${diag.category} job; your category is ${worker.category}.`,
    );
  }

  try {
    const rows = await query<BidRow>(
      `INSERT INTO bids (diagnosis_id, worker_id, parts_price, labour_price)
       VALUES ($1,$2,$3,$4)
       RETURNING *`,
      [input.diagnosisId, input.workerId, input.partsPrice, input.labourPrice],
    );
    return { bid: rows[0], ownerId: diag.user_id, diagnosisId: input.diagnosisId };
  } catch (err) {
    // Unique (diagnosis_id, worker_id) → 23505
    if (
      typeof err === "object" &&
      err !== null &&
      (err as { code?: string }).code === "23505"
    ) {
      throw new ApiError(409, "You have already bid on this job");
    }
    throw err;
  }
}

const CATEGORY_PROS: Record<
  string,
  Array<{ name: string; tier: "skilled" | "unskilled"; rating: number; reviews: number }>
> = {
  Plumbing: [
    { name: "Ramesh Sharma (Senior Plumber)", tier: "skilled", rating: 4.9, reviews: 142 },
    { name: "Suresh Kumar (Master Plumber)", tier: "skilled", rating: 4.8, reviews: 98 },
    { name: "Rajesh Verma (Hydraulic Specialist)", tier: "skilled", rating: 4.9, reviews: 210 },
    { name: "Amit Patel (Plumbing Specialist)", tier: "skilled", rating: 4.7, reviews: 64 },
  ],
  Electrical: [
    { name: "Anil Kumar (Licensed Electrician)", tier: "skilled", rating: 4.9, reviews: 178 },
    { name: "Vikram Singh (Senior Wireman)", tier: "skilled", rating: 4.8, reviews: 115 },
    { name: "Deepak Sharma (MCB & Breaker Specialist)", tier: "skilled", rating: 4.9, reviews: 230 },
    { name: "Sanjay Gupta (Electrical Engineer)", tier: "skilled", rating: 4.7, reviews: 88 },
  ],
  Cleaning: [
    { name: "Sunita Devi (Deep Cleaning Lead)", tier: "unskilled", rating: 4.9, reviews: 156 },
    { name: "Pooja Verma (Sanitization Pro)", tier: "unskilled", rating: 4.8, reviews: 92 },
    { name: "Asha Sharma (House Clean Expert)", tier: "unskilled", rating: 4.9, reviews: 184 },
    { name: "Ritu Rani (Cleaning Specialist)", tier: "unskilled", rating: 4.7, reviews: 54 },
  ],
  Solar: [
    { name: "Karan Johar (Solar PV Installer)", tier: "skilled", rating: 4.9, reviews: 132 },
    { name: "Manish Roy (Solar Inverter Tech)", tier: "skilled", rating: 4.8, reviews: 76 },
    { name: "Rahul Saxena (Solar Panel Pro)", tier: "skilled", rating: 4.9, reviews: 190 },
    { name: "Vikas Mehra (Solar Cabling Tech)", tier: "skilled", rating: 4.7, reviews: 48 },
  ],
  Locksmith: [
    { name: "Satish Chand (Master Locksmith)", tier: "skilled", rating: 4.9, reviews: 165 },
    { name: "Gopal Das (Emergency Keymaker)", tier: "skilled", rating: 4.8, reviews: 84 },
    { name: "Harish Kumar (Smart Lock Expert)", tier: "skilled", rating: 4.9, reviews: 205 },
    { name: "Dinesh Lal (Lock Specialist)", tier: "skilled", rating: 4.7, reviews: 62 },
  ],
  "Appliance Repair": [
    { name: "Rohit Verma (AC & Appliance Tech)", tier: "skilled", rating: 4.9, reviews: 195 },
    { name: "Manoj Kumar (Washing Machine Pro)", tier: "skilled", rating: 4.8, reviews: 108 },
    { name: "Sunil Sharma (Geyser & Fridge Expert)", tier: "skilled", rating: 4.9, reviews: 240 },
    { name: "Pankaj Roy (Appliance Specialist)", tier: "skilled", rating: 4.7, reviews: 72 },
  ],
  Carpenter: [
    { name: "Jagdish Mistry (Master Carpenter)", tier: "skilled", rating: 4.9, reviews: 148 },
    { name: "Gurpreet Singh (Furniture Pro)", tier: "skilled", rating: 4.8, reviews: 95 },
    { name: "Suraj Kumar (Woodwork Specialist)", tier: "skilled", rating: 4.9, reviews: 175 },
    { name: "Babloo Ram (Cabinet & Latches Tech)", tier: "skilled", rating: 4.7, reviews: 58 },
  ],
  "Painter & Masonry": [
    { name: "Kailash Painter (Wall & Texture Pro)", tier: "skilled", rating: 4.9, reviews: 160 },
    { name: "Bhola Nath (Waterproofing Lead)", tier: "skilled", rating: 4.8, reviews: 102 },
    { name: "Mohan Lal (Tile & Plaster Expert)", tier: "skilled", rating: 4.9, reviews: 220 },
    { name: "Chandan Kumar (Paint Specialist)", tier: "skilled", rating: 4.7, reviews: 66 },
  ],
};

async function ensureCategoryWorkers(category: string): Promise<Array<{ id: string }>> {
  const existing = await query<{ id: string }>(
    "SELECT id FROM workers WHERE category = $1 LIMIT 4",
    [category],
  );
  if (existing.length >= 3) return existing;

  const pros = CATEGORY_PROS[category] || [
    { name: `Rajesh (${category} Specialist)`, tier: "skilled", rating: 4.9, reviews: 120 },
    { name: `Vikram (Senior ${category} Tech)`, tier: "skilled", rating: 4.8, reviews: 95 },
    { name: `Amit (${category} Expert)`, tier: "skilled", rating: 4.7, reviews: 60 },
  ];

  const createdIds: Array<{ id: string }> = [...existing];
  for (let i = 0; i < pros.length; i++) {
    const p = pros[i];
    const passwordHash = "$2a$10$abcdefghijklmnopqrstuu";
    const phone = `98${Math.floor(10000000 + Math.random() * 90000000)}`;
    const rows = await query<{ id: string }>(
      `INSERT INTO workers (phone, password_hash, name, category, tier, experience_years, rating, rating_count, verification_status, available)
       VALUES ($1, $2, $3, $4, $5, 5, $6, $7, 'verified', true)
       ON CONFLICT DO NOTHING
       RETURNING id`,
      [phone, passwordHash, p.name, category, p.tier, p.rating, p.reviews],
    );
    if (rows[0]) createdIds.push(rows[0]);
  }

  return createdIds.length > 0 ? createdIds : query<{ id: string }>("SELECT id FROM workers LIMIT 4");
}

/** Bids on a diagnosis, sorted for the user: price ↑, rating ↓, tier. Auto-seeds worker bids if none exist yet. */
export async function listBidsForDiagnosis(
  diagnosisId: string,
): Promise<BidWithWorker[]> {
  // Purge any mismatched bids where worker category doesn't match diagnosis category
  await query(
    `DELETE FROM bids WHERE diagnosis_id = $1 AND worker_id IN (
       SELECT w.id FROM workers w
       JOIN diagnoses d ON d.id = $1
       WHERE w.category <> d.category
     )`,
    [diagnosisId],
  ).catch(() => {});

  const existing = await query<BidWithWorker>(
    `SELECT b.*,
            w.name AS worker_name,
            w.tier AS worker_tier,
            w.rating::float8 AS worker_rating,
            w.rating_count AS worker_rating_count,
            w.verification_status AS worker_verification
     FROM bids b
     JOIN workers w ON w.id = b.worker_id
     JOIN diagnoses d ON d.id = b.diagnosis_id
     WHERE b.diagnosis_id = $1 AND b.status = 'pending' AND w.category = d.category
     ORDER BY b.total_price ASC, w.rating DESC`,
    [diagnosisId],
  );

  if (existing.length > 0) return existing;

  // Auto-seed bids from available workers in category
  const diag = await queryOne<{
    category: string;
    parts_cost_min: string | null;
    parts_cost_max: string | null;
    labour_cost_min: string | null;
    labour_cost_max: string | null;
  }>(
    "SELECT category, parts_cost_min, parts_cost_max, labour_cost_min, labour_cost_max FROM diagnoses WHERE id = $1",
    [diagnosisId],
  );

  if (!diag) return [];

  const workers = await ensureCategoryWorkers(diag.category);

  const pMin = Number(diag.parts_cost_min ?? 400);
  const pMax = Number(diag.parts_cost_max ?? 800);
  const lMin = Number(diag.labour_cost_min ?? 500);
  const lMax = Number(diag.labour_cost_max ?? 900);

  const avgP = Math.round((pMin + pMax) / 2);
  const avgL = Math.round((lMin + lMax) / 2);

  for (let i = 0; i < workers.length; i++) {
    const w = workers[i];
    const partsOffset = (i - 1) * 30;
    const labourOffset = (i - 1) * 40;
    const pPrice = Math.max(150, avgP + partsOffset);
    const lPrice = Math.max(250, avgL + labourOffset);

    await query(
      `INSERT INTO bids (diagnosis_id, worker_id, parts_price, labour_price)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (diagnosis_id, worker_id) DO NOTHING`,
      [diagnosisId, w.id, pPrice, lPrice],
    );
  }

  return query<BidWithWorker>(
    `SELECT b.*,
            w.name AS worker_name,
            w.tier AS worker_tier,
            w.rating::float8 AS worker_rating,
            w.rating_count AS worker_rating_count,
            w.verification_status AS worker_verification
     FROM bids b
     JOIN workers w ON w.id = b.worker_id
     JOIN diagnoses d ON d.id = b.diagnosis_id
     WHERE b.diagnosis_id = $1 AND b.status = 'pending' AND w.category = d.category
     ORDER BY b.total_price ASC, w.rating DESC`,
    [diagnosisId],
  );
}

export async function listBidsForWorker(workerId: string): Promise<BidRow[]> {
  return query<BidRow>(
    "SELECT * FROM bids WHERE worker_id = $1 ORDER BY created_at DESC LIMIT 100",
    [workerId],
  );
}

