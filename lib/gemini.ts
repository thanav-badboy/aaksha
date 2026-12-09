import "server-only";
import { InvalidResponseError } from "./validation";

/**
 * Gemini via Google's official OpenAI-compatible endpoint:
 * https://ai.google.dev/gemini-api/docs/openai
 * The API key is sent as `Authorization: Bearer <GEMINI_API_KEY>` from the server only.
 */
export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";

/** An error that is safe to show to the user. Never contains secrets or image data. */
export class CoachError extends Error {
  constructor(public code: string, message: string, public status: number) {
    super(message);
  }
}

/** Non-2xx reply from Gemini. Carries the status and a short, image-free message only. */
class GeminiHttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

function getApiKey() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new CoachError(
      "missing_key",
      "The photography coach isn't configured yet: the server has no GEMINI_API_KEY. Add it to .env.local (or your Vercel project settings) and restart.",
      503,
    );
  }
  return apiKey;
}

export interface InlineImage {
  mimeType: string;
  data: Buffer;
}

interface ChatCompletion {
  choices?: { message?: { content?: string | null; refusal?: string | null }; finish_reason?: string | null }[];
}

async function callGemini(body: object, apiKey: string, signal: AbortSignal): Promise<ChatCompletion> {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
    body: JSON.stringify(body),
    signal,
  });
  const raw = await res.text();
  if (!res.ok) {
    // Errors arrive as {error:{...}} or [{error:{...}}].
    let message = raw.slice(0, 300);
    try {
      const parsed = JSON.parse(raw);
      const e = (Array.isArray(parsed) ? parsed[0] : parsed)?.error;
      if (e?.message) message = `${e.status ?? e.code ?? ""} ${e.message}`.trim();
    } catch {}
    throw new GeminiHttpError(res.status, message);
  }
  try {
    return JSON.parse(raw) as ChatCompletion;
  } catch {
    throw new InvalidResponseError("Response body was not JSON");
  }
}

/** Send images + prompt to Gemini, ask for JSON matching `schema`, then validate it. */
export async function generateStructured<T>(opts: {
  system: string;
  prompt: string;
  images: InlineImage[];
  schema: object;
  validate: (raw: unknown) => T;
}): Promise<T> {
  const apiKey = getApiKey();
  const body = {
    model: GEMINI_MODEL,
    messages: [
      { role: "system", content: opts.system },
      {
        role: "user",
        content: [
          ...opts.images.map((img) => ({
            type: "image_url",
            image_url: { url: `data:${img.mimeType};base64,${img.data.toString("base64")}` },
          })),
          { type: "text", text: opts.prompt },
        ],
      },
    ],
    // Structured output. No temperature/top_p: deprecated and ignored on Gemini 3.x models.
    response_format: { type: "json_schema", json_schema: { name: "aaksha_report", schema: opts.schema, strict: true } },
  };

  // One shared deadline keeps every attempt inside the route's 60 s maxDuration (Vercel).
  const deadline = Date.now() + 52_000;
  // Retry once for malformed JSON or a transient Gemini error (500/503/504), only if time remains.
  for (let attempt = 0; ; attempt++) {
    const remaining = deadline - Date.now();
    try {
      const res = await callGemini(body, apiKey, AbortSignal.timeout(remaining));
      const choice = res.choices?.[0];
      const text = choice?.message?.content;
      if (!text) {
        const reason = choice?.finish_reason ?? (choice?.message?.refusal ? "refusal" : undefined);
        if (reason && /content_filter|safety|block|prohibited|refusal/i.test(String(reason))) {
          throw new CoachError("blocked", "This photograph couldn't be analysed because it was flagged by the AI's safety filters. Please try a different photo.", 422);
        }
        throw new InvalidResponseError(`Empty response (${reason ?? "no reason"})`);
      }
      return opts.validate(JSON.parse(stripFences(text)));
    } catch (err) {
      const invalid = err instanceof InvalidResponseError || err instanceof SyntaxError;
      const transient = err instanceof GeminiHttpError && [500, 503, 504].includes(err.status);
      const canRetry = attempt === 0 && deadline - Date.now() > 20_000;
      if ((invalid || transient) && canRetry) {
        console.warn(`[aaksha] retrying after ${invalid ? "invalid structured response" : `Gemini status=${(err as GeminiHttpError).status}`}`);
        if (transient) await new Promise((r) => setTimeout(r, 1200));
        continue;
      }
      if (invalid) {
        console.warn(`[aaksha] invalid structured response: ${(err as Error).message}`);
        throw new CoachError("invalid_response", "The coach's reply came back incomplete. Please try again — this usually works on a second attempt.", 502);
      }
      throw toCoachError(err);
    }
  }
}

/** Tolerate a reply wrapped in ```json fences. */
function stripFences(text: string) {
  const m = text.trim().match(/^```(?:json)?\s*([\s\S]*?)\s*```$/);
  return m ? m[1] : text;
}

function toCoachError(err: unknown): CoachError {
  if (err instanceof CoachError) return err;
  if (err instanceof GeminiHttpError) {
    const s = err.status;
    // Log status and a short, image-free excerpt of Google's message — never the request or the key.
    console.error(`[aaksha] Gemini API error status=${s}: ${err.message.replace(/\s+/g, " ").slice(0, 160)}`);
    if (s === 429) return new CoachError("quota", "The coach is getting too many requests right now (API quota reached). Please wait a minute and try again.", 429);
    if (s === 400 && /api key/i.test(err.message)) return new CoachError("bad_key", "The server's Gemini API key was rejected. Please check GEMINI_API_KEY.", 503);
    if (s === 401 || s === 403) return new CoachError("bad_key", "The server's Gemini API key was rejected or lacks access. Please check GEMINI_API_KEY.", 503);
    if (s === 404) return new CoachError("model", `The configured AI model (${GEMINI_MODEL}) isn't available for this API key. Set GEMINI_MODEL to a supported vision model.`, 503);
    if (s === 400) return new CoachError("bad_request", "The AI couldn't read this photograph. Please try a different JPG or PNG.", 422);
    if (s >= 500) return new CoachError("upstream", "The AI service is having a temporary problem. Please try again in a moment.", 502);
  }
  const name = (err as Error)?.name;
  if (name === "TimeoutError" || name === "AbortError") {
    return new CoachError("timeout", "The analysis took too long. Please check your connection and try again.", 504);
  }
  console.error(`[aaksha] unexpected error: ${name ?? "unknown"}`);
  return new CoachError("network", "We couldn't reach the AI service. Please check your connection and try again.", 502);
}
