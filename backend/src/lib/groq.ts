import { env } from "../config/env";
import { ApiError } from "../middleware/errorHandler";

const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content:
    | string
    | Array<
        | { type: "text"; text: string }
        | { type: "image_url"; image_url: { url: string } }
      >;
};

async function groqChatCompletion(opts: {
  model: string;
  messages: ChatMessage[];
  maxTokens?: number;
  temperature?: number;
}): Promise<string> {
  if (!env.groqApiKey) {
    throw new ApiError(500, "GROQ_API_KEY is not configured on the backend");
  }

  const res = await fetch(GROQ_CHAT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.groqApiKey}`,
    },
    body: JSON.stringify({
      model: opts.model,
      messages: opts.messages,
      max_tokens: opts.maxTokens ?? 1000,
      temperature: opts.temperature ?? 0.2,
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => res.statusText);
    throw new ApiError(502, `Groq API error (${res.status}): ${detail}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new ApiError(502, "Groq API returned an empty response");
  }
  return content;
}



/** Stage 2 — Groq LLM: full structured diagnosis JSON from problem text + context. */
export async function runGroqDiagnosis(
  systemPrompt: string,
  userMessage: string,
): Promise<string> {
  return groqChatCompletion({
    model: env.groqDiagnosisModel,
    maxTokens: 2000,
    temperature: 0.2,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ],
  });
}

/** Free-form follow-up chat, used by the AI Chat panel on the Diagnose page. */
export async function runGroqChat(
  systemPrompt: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>,
): Promise<string> {
  return groqChatCompletion({
    model: env.groqDiagnosisModel,
    maxTokens: 600,
    temperature: 0.4,
    messages: [{ role: "system", content: systemPrompt }, ...messages],
  });
}

/**
 * Ported 1:1 from the proven FIXIT_2/backend/app.py `extract_json()` —
 * strips a single pair of ``` fences (and a leading "json" language tag)
 * if the model added them, then parses.
 */
export function extractJson(text: string): unknown {
  let trimmed = text.trim();
  if (trimmed.startsWith("```")) {
    trimmed = trimmed.split("```")[1] ?? trimmed;
    if (trimmed.toLowerCase().startsWith("json")) {
      trimmed = trimmed.slice(4);
    }
    trimmed = trimmed.trim();
  }
  return JSON.parse(trimmed);
}
