import { Router, type Request, type Response } from "express";
import multer from "multer";
import { z } from "zod";
import { ApiError } from "../../middleware/errorHandler";
import { extractJson, runGroqDiagnosis, runGroqChat } from "../../lib/groq";
import { describeImageWithGemini } from "../../lib/gemini";
import { resizeForDiagnosis } from "../../lib/imageResize";
import { ifixitGuideDetail, ifixitSearch } from "../../lib/ifixit";

// Mounted at /api in index.ts (POST /api/diagnose, POST /api/ai-chat) and
// also aliased at the bare /diagnose path for the DiagnosisTool widget.
//
// The diagnosis pipeline below (SYSTEM_PROMPT, VISION_PROMPT wording,
// resize-then-describe-then-diagnose flow, extract_json fence stripping)
// is ported 1:1 from the proven FIXIT_2/backend/app.py Flask reference —
// Gemini 2.5 Flash for Stage 1 (image -> description), Groq
// llama-3.3-70b-versatile for Stage 2 (description -> full diagnosis JSON).
// One deliberate addition: the reference backend hard-requires an image
// (400 if missing). The FixIt-2 frontend also allows a text-only
// description with no photo, so that path is kept here as a fallback that
// skips Stage 1 entirely rather than erroring — Stage 2's prompt and
// schema are untouched either way.
export const fixit2DiagnosisRouter = Router();

const asyncHandler =
  (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: (err?: unknown) => void) => {
    fn(req, res).catch(next);
  };

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB, matches the frontend's client-side cap
});

const SYSTEM_PROMPT = `You are FixIt's AI diagnosis agent. You will receive a detailed \
description of a household repair problem (from an image analysis). Use your \
reasoning to diagnose and quote the repair.

RULES:
- Do NOT output any thinking, reasoning, or explanation — ONLY the final JSON.
- Estimate highly competitive prices in Indian Rupees (round numbers). 
- Ensure labor costs aggressively undercut platforms like Urban Company (cap basic repair labor at ₹150 - ₹400 max, and major repairs under ₹900).
- For DIY: if iFixit guide data is provided and relevant, use it (set source to \
"ifixit"). Otherwise write your own DIY steps (set source to "ai_generated"). \
If not safe for DIY, set source to "not_applicable" with empty steps.
- For professional quote: labor + materials + 15% platform margin.

Return ONLY valid JSON matching this exact shape (no markdown fences, no prose):

{
  "category": string,
  "issue": string,
  "severity": "Low" | "Medium" | "High",
  "confidence": number,
  "root_cause": string,
  "diy_possible": boolean,
  "parts_required": [
    {"item": string, "qty": number, "unit_cost": number, "total_cost": number}
  ],
  "material_cost_total": number,
  "diy_guide": {
    "source": "ifixit" | "ai_generated" | "not_applicable",
    "guideid": number | null,
    "title": string | null,
    "difficulty": string | null,
    "time_required": string | null,
    "url": string | null,
    "steps": [string]
  },
  "professional_quote": {
    "labor_estimate": number,
    "material_cost": number,
    "platform_margin_pct": number,
    "estimated_total": string
  },
  "safety_warning": string
}`;

// POST /api/diagnose (aliased at /diagnose) — multipart form: image? + description
const diagnoseHandler = asyncHandler(async (req, res) => {
  const userText = z.string().trim().default("").parse(req.body?.description ?? "");
  const language = z.string().trim().default("en").parse(req.body?.language ?? "");
  const imageFile = (req as Request & { file?: Express.Multer.File }).file;

  if (!imageFile && !userText) {
    throw new ApiError(400, "No image uploaded");
  }

  let imageDescription: string | null = null;
  if (imageFile) {
    if (imageFile.size === 0) throw new ApiError(400, "Uploaded image is empty");
    const resized = await resizeForDiagnosis(imageFile.buffer);
    imageDescription = await describeImageWithGemini(resized.toString("base64"), userText);
    if (!imageDescription) {
      throw new ApiError(500, "Image analysis failed. Please try again.");
    }
  }

  const problemText = imageDescription
    ? userText
      ? `${imageDescription}\n\nUser's own description: ${userText}`
      : imageDescription
    : userText;

  const searchQuery = userText || (imageDescription ? imageDescription.slice(0, 80) : "");
  const guides = searchQuery ? await ifixitSearch(searchQuery) : [];
  let ifixitContext: string;
  if (guides.length > 0 && guides[0].guideid) {
    const detail = await ifixitGuideDetail(guides[0].guideid);
    ifixitContext = `iFixit search results for "${searchQuery}":\n${JSON.stringify(guides, null, 2)}\n\nTop guide details:\n${JSON.stringify(detail, null, 2)}`;
  } else {
    ifixitContext = `No iFixit guides found for "${searchQuery}". Generate your own DIY steps and set source to "ai_generated".`;
  }

  const userMessage = `Problem description:\n${problemText}\n\niFixit Guide Data:\n${ifixitContext}\n\nNow produce the full diagnosis JSON.`;

  let prompt = SYSTEM_PROMPT;
  if (language && language !== 'en' && language !== 'English') {
    prompt += `\n\nCRITICAL INSTRUCTION FOR TRANSLATION:\nTranslate all descriptive fields (issue, root_cause, safety_warning, steps, title, etc) into the following language: ${language}. Keep the exact JSON keys in English, only translate the values!`;
  }

  const raw = await runGroqDiagnosis(prompt, userMessage);
  let diagnosis: unknown;
  try {
    diagnosis = extractJson(raw);
  } catch (err) {
    throw new ApiError(502, "Model returned non-JSON output");
  }

  res.json(diagnosis);
});

fixit2DiagnosisRouter.post("/diagnose", upload.single("image"), diagnoseHandler);

const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]).default("user"),
  content: z.string().default(""),
});

const aiChatSchema = z.object({
  messages: z.array(chatMessageSchema).default([]),
  issue_context: z.string().trim().optional().default(""),
  language: z.string().trim().optional().default("en"),
});

// POST /api/ai-chat — follow-up Q&A on an existing diagnosis.
fixit2DiagnosisRouter.post(
  "/ai-chat",
  asyncHandler(async (req, res) => {
    const body = aiChatSchema.parse(req.body);
    let systemPrompt = body.issue_context
      ? `You are FixIt's friendly, expert AI home repair consultant. Answer the user's follow-up questions accurately, concisely, and with practical advice on home maintenance, safety, tools, or cost estimations.\n\nContext regarding current issue: ${body.issue_context}`
      : "You are FixIt's friendly, expert AI home repair consultant. Answer the user's follow-up questions accurately, concisely, and with practical advice on home maintenance, safety, tools, or cost estimations.";
    
    if (body.language && body.language !== 'en' && body.language !== 'English') {
      systemPrompt += `\n\nCRITICAL INSTRUCTION: You MUST reply entirely in the following language: ${body.language}.`;
    }

    const reply = await runGroqChat(
      systemPrompt,
      body.messages.map((m) => ({ role: m.role, content: m.content })),
    );
    res.json({ reply });
  }),
);
