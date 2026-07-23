import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { pool, queryOne, query } from "../../db/pool";
import { ApiError } from "../../middleware/errorHandler";

// Mounted at /api in index.ts.
export const fixit2HomeRouter = Router();

const asyncHandler =
  (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: (err?: unknown) => void) => {
    fn(req, res).catch(next);
  };

type ApplianceRow = {
  id: number;
  property_id: number;
  name: string;
  category: string;
  purchase_date: string | null;
  warranty_expiry: string | null;
  health_score: number;
  telemetry_status: string;
};

type TelemetryRow = {
  id: number;
  property_id: number;
  device_type: string;
  current_value: number;
  status: string;
  updated_at: Date;
};

async function firstPropertyId(): Promise<number | null> {
  const row = await queryOne<{ id: number }>(`SELECT id FROM fx2_properties ORDER BY id LIMIT 1`);
  return row?.id ?? null;
}

async function seedAppliancesIfNeeded(): Promise<void> {
  const [{ count }] = await query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM fx2_appliances`,
  );
  if (Number(count) > 0) return;

  let propertyId = await firstPropertyId();
  if (!propertyId) {
    // If no properties exist at all (e.g. testing in a fresh DB), create a fallback property first
    // to satisfy the foreign key constraint. owner_id = 1 is the default test user.
    const [{ id: fallbackId }] = await query<{ id: number }>(
      `INSERT INTO fx2_properties (name, address, property_type, owner_id) 
       VALUES ('Primary Residence', '123 Smart Home Blvd, Bangalore', 'Apartment', 1) RETURNING id`
    );
    propertyId = fallbackId;
  }

  const defaults: Array<Omit<ApplianceRow, "id" | "property_id">> = [
    {
      name: "LG Inverter Air Conditioner",
      category: "HVAC",
      purchase_date: "2024-03-15",
      warranty_expiry: "2027-03-15",
      health_score: 92,
      telemetry_status: "optimal",
    },
    {
      name: "Bosch Front-Load Washing Machine",
      category: "Laundry",
      purchase_date: "2023-08-10",
      warranty_expiry: "2025-08-10",
      health_score: 88,
      telemetry_status: "caution",
    },
    {
      name: "Havells 25L Water Geyser",
      category: "Plumbing",
      purchase_date: "2025-01-20",
      warranty_expiry: "2027-01-20",
      health_score: 98,
      telemetry_status: "optimal",
    },
  ];

  for (const a of defaults) {
    await pool.query(
      `INSERT INTO fx2_appliances
        (property_id, name, category, purchase_date, warranty_expiry, health_score, telemetry_status)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [propertyId, a.name, a.category, a.purchase_date, a.warranty_expiry, a.health_score, a.telemetry_status],
    );
  }
}

// GET /api/appliances
fixit2HomeRouter.get(
  "/appliances",
  asyncHandler(async (_req, res) => {
    await seedAppliancesIfNeeded();
    res.json(await query<ApplianceRow>(`SELECT * FROM fx2_appliances ORDER BY id`));
  }),
);

const createApplianceSchema = z.object({
  property_id: z.coerce.number().int(),
  name: z.string().trim().min(1),
  category: z.string().trim().min(1),
  purchase_date: z.string().trim().optional().nullable(),
  warranty_expiry: z.string().trim().optional().nullable(),
});

// POST /api/appliances
fixit2HomeRouter.post(
  "/appliances",
  asyncHandler(async (req, res) => {
    const body = createApplianceSchema.parse(req.body);
    const healthScore = 90 + Math.floor(Math.random() * 11); // 90-100

    const appliance = await queryOne<ApplianceRow>(
      `INSERT INTO fx2_appliances
        (property_id, name, category, purchase_date, warranty_expiry, health_score, telemetry_status)
       VALUES ($1,$2,$3,$4,$5,$6,'optimal')
       RETURNING *`,
      [body.property_id, body.name, body.category, body.purchase_date ?? null, body.warranty_expiry ?? null, healthScore],
    );
    res.json(appliance);
  }),
);

// DELETE /api/appliances/:id
fixit2HomeRouter.delete(
  "/appliances/:id",
  asyncHandler(async (req, res) => {
    const id = z.coerce.number().int().parse(req.params.id);
    const deleted = await queryOne(`DELETE FROM fx2_appliances WHERE id = $1 RETURNING id`, [id]);
    if (!deleted) throw new ApiError(404, "Appliance not found");
    res.json({ message: "Appliance deleted successfully" });
  }),
);

// GET /api/iot-telemetry — seeds default sensors for the first property,
// then fluctuates readings each call to simulate a live feed.
fixit2HomeRouter.get(
  "/iot-telemetry",
  asyncHandler(async (_req, res) => {
    const propertyId = await firstPropertyId();
    if (!propertyId) return void res.json([]);

    let records = await query<TelemetryRow>(
      `SELECT * FROM fx2_iot_telemetry WHERE property_id = $1 ORDER BY id`,
      [propertyId],
    );

    if (records.length === 0) {
      const defaults: Array<Pick<TelemetryRow, "device_type" | "current_value" | "status">> = [
        { device_type: "leak_detector", current_value: 0.0, status: "normal" },
        { device_type: "water_flow", current_value: 12.5, status: "normal" },
        { device_type: "energy_monitor", current_value: 1.45, status: "normal" },
      ];
      for (const d of defaults) {
        await pool.query(
          `INSERT INTO fx2_iot_telemetry (property_id, device_type, current_value, status)
           VALUES ($1,$2,$3,$4)`,
          [propertyId, d.device_type, d.current_value, d.status],
        );
      }
      records = await query<TelemetryRow>(
        `SELECT * FROM fx2_iot_telemetry WHERE property_id = $1 ORDER BY id`,
        [propertyId],
      );
    }

    for (const r of records) {
      if (r.device_type === "water_flow") {
        r.current_value = Math.round((8 + Math.random() * 10) * 100) / 100;
      } else if (r.device_type === "energy_monitor") {
        r.current_value = Math.round((0.8 + Math.random() * 1.7) * 100) / 100;
      } else if (r.device_type === "leak_detector") {
        // 5% chance of a simulated leak warning.
        if (Math.random() < 0.05) {
          r.current_value = 1.0;
          r.status = "leak_detected";
        } else {
          r.current_value = 0.0;
          r.status = "normal";
        }
      }
      await pool.query(
        `UPDATE fx2_iot_telemetry SET current_value = $2, status = $3, updated_at = now() WHERE id = $1`,
        [r.id, r.current_value, r.status],
      );
    }

    res.json(records);
  }),
);
