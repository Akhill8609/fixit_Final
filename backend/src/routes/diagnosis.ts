import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";
import { diagnoseImage } from "../services/aiDiagnosis";
import {
  createDiagnosis,
  getDiagnosisById,
  listDiagnosesForUser,
} from "../services/diagnosisService";
import { listBidsForDiagnosis } from "../services/bidService";
import { parseImageInput, saveImage } from "../utils/image";
import { notifyNewJob } from "../socket";

export const diagnosisRouter = Router();

const asyncHandler =
  (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: (err?: unknown) => void) => {
    fn(req, res).catch(next);
  };

const createSchema = z.object({
  category: z.string().trim().min(2).max(40),
  description: z.string().trim().max(2000).default(""),
  // data URL or raw base64
  image_base64: z.string().min(16, "An image is required"),
  media_type: z.string().optional(),
});

// POST /diagnose — run AI diagnosis on an uploaded photo and persist it.
diagnosisRouter.post(
  "/",
  requireAuth("user"),
  asyncHandler(async (req, res) => {
    const body = createSchema.parse(req.body);
    const { base64, mediaType } = parseImageInput(
      body.image_base64,
      body.media_type,
    );

    const result = await diagnoseImage({
      category: body.category,
      description: body.description,
      imageBase64: base64,
      mediaType,
    });

    const imageUrl = saveImage(base64, mediaType);
    const row = await createDiagnosis({
      userId: req.auth!.sub,
      category: body.category,
      imageUrl,
      result,
    });

    // Real-time: alert nearby workers in this category that a job was posted.
    notifyNewJob(row.category, {
      diagnosis_id: row.id,
      category: row.category,
      issue: row.issue,
      latitude: row.latitude,
      longitude: row.longitude,
    });

    res.status(201).json({ diagnosis: row, source: result.source });
  }),
);

// GET /diagnose — the current user's recent diagnoses.
diagnosisRouter.get(
  "/",
  requireAuth("user"),
  asyncHandler(async (req, res) => {
    const rows = await listDiagnosesForUser(req.auth!.sub);
    res.json({ diagnoses: rows });
  }),
);

// GET /diagnose/:id — a single diagnosis owned by the current user.
diagnosisRouter.get(
  "/:id",
  requireAuth("user"),
  asyncHandler(async (req, res) => {
    const row = await getDiagnosisById(req.params.id, req.auth!.sub);
    if (!row) throw new ApiError(404, "Diagnosis not found");
    res.json({ diagnosis: row });
  }),
);

// GET /diagnose/:id/bids — bids on the user's own diagnosis, sorted best-first.
diagnosisRouter.get(
  "/:id/bids",
  requireAuth("user"),
  asyncHandler(async (req, res) => {
    const row = await getDiagnosisById(req.params.id, req.auth!.sub);
    if (!row) throw new ApiError(404, "Diagnosis not found");
    const bids = await listBidsForDiagnosis(row.id);
    res.json({ bids });
  }),
);
