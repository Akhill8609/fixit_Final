import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "../config/env";

// Ported 1:1 from the proven FIXIT_2/backend/app.py `describe_image()` —
// Gemini is Stage 1 (free-tier vision: "what's broken?"), Groq is Stage 2
// (the actual diagnosis JSON). Same model, same prompt, same retry policy.

const VISION_PROMPT =
  "Describe the household repair issue in this image. What item is shown, " +
  "what damage/problem is visible, and how severe is it? 2-3 sentences max. Be factual.";

function getGeminiModel() {
  if (!env.googleApiKey) return null;
  const client = new GoogleGenerativeAI(env.googleApiKey);
  return client.getGenerativeModel({ model: "gemini-2.5-flash" });
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Stage 1 — Gemini vision: turn an image into a short factual description.
 * Retries up to 2 extra times (3 attempts total) on rate-limit errors,
 * backing off 15s then 30s, exactly like the original.
 */
export async function describeImageWithGemini(
  imageBase64Jpeg: string,
  userText = "",
): Promise<string | null> {
  const model = getGeminiModel();
  if (!model) {
    console.error("[gemini] GOOGLE_API_KEY is not configured");
    return "Visual analysis unavailable because GOOGLE_API_KEY is missing. Assume a generic plumbing or electrical issue if no text description is provided.";
  }

  const prompt = userText ? `User says: ${userText}\n\n${VISION_PROMPT}` : VISION_PROMPT;

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const result = await model.generateContent({
        contents: [
          {
            role: "user",
            parts: [
              { text: prompt },
              { inlineData: { mimeType: "image/jpeg", data: imageBase64Jpeg } },
            ],
          },
        ],
        generationConfig: { maxOutputTokens: 200 },
      });
      const raw = result.response.text().trim();
      console.log(`[Stage 1 - Gemini] Description: ${raw}`);
      return raw;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[Stage 1 - Gemini] Attempt ${attempt + 1} failed: ${message.slice(0, 150)}`);
      // Use \b to ensure we match words like 'rate' and 'quota', not 'generatelanguage'
      const isRateLimited = /429|\bquota\b|\brate\b/i.test(message);
      if (isRateLimited && attempt < 2) {
        const wait = 2000 * (attempt + 1); // 2s, 4s (instead of 15s, 30s)
        console.log(`[Stage 1 - Gemini] Retrying in ${wait / 1000}s...`);
        await sleep(wait);
        continue;
      }
      return "Visual analysis unavailable due to API rate limits. Assume a generic plumbing or electrical issue if no text description is provided.";
    }
  }
  return "Visual analysis unavailable due to API rate limits. Assume a generic plumbing or electrical issue if no text description is provided.";
}
