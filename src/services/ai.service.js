import { env } from "../config/env.js";
import { HttpError } from "../utils/errors.js";

const VALID_TONES = new Set([
  "sharp",
  "technical",
  "conversational",
  "announcement",
  "contrarian",
]);

const VALID_FORMATS = new Set([
  "single",
  "hook",
  "insight",
  "takeaway",
]);

export function getConfiguredAiProvider() {
  if (env.aiProvider === "gemini" && env.geminiApiKey) return "gemini";
  if (env.aiProvider === "openai" && env.openaiApiKey) return "openai";
  if (env.aiProvider === "auto") {
    if (env.geminiApiKey) return "gemini";
    if (env.openaiApiKey) return "openai";
  }
  return null;
}

function buildPrompt({ topic, tone, format, context, includeHashtags }) {
  return [
    "You are an expert writer for X (Twitter).",
    "Generate exactly 3 distinct post drafts based on the brief below.",
    "Rules:",
    "- Every draft MUST be 275 characters or fewer (strict X limit).",
    "- No clichés, no generic hype, no excessive emojis.",
    includeHashtags
      ? "- Include 1-2 relevant hashtags only where natural."
      : "- Do NOT include hashtags.",
    "- Return ONLY valid JSON matching this schema: {\"drafts\":[{\"angle\":\"...\",\"text\":\"...\"}]}",
    "",
    `Topic: ${topic}`,
    `Tone: ${tone}`,
    `Format: ${format}`,
    context ? `Additional context: ${context}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

function parseDraftsJson(rawText) {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  const parsed = JSON.parse(cleaned);
  if (!Array.isArray(parsed?.drafts) || parsed.drafts.length === 0) {
    throw new Error("AI response did not include drafts.");
  }

  return parsed.drafts
    .slice(0, 3)
    .map((item, idx) => ({
      angle: typeof item.angle === "string" && item.angle.trim() ? item.angle.trim() : `Draft ${idx + 1}`,
      text: typeof item.text === "string" ? item.text.trim().slice(0, 280) : "",
    }))
    .filter((item) => item.text.length > 0);
}

async function generateWithGemini(prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    env.geminiModel
  )}:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        responseMimeType: "application/json",
      },
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new HttpError(
      res.status >= 500 ? 502 : res.status,
      data.error?.message || "Gemini API request failed."
    );
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new HttpError(502, "Gemini returned an empty response.");
  }

  return {
    provider: "gemini",
    model: env.geminiModel,
    drafts: parseDraftsJson(text),
  };
}

async function generateWithOpenAI(prompt) {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.openaiApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: env.openaiModel,
      temperature: 0.7,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "You write concise, high-signal posts for X." },
        { role: "user", content: prompt },
      ],
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new HttpError(
      res.status >= 500 ? 502 : res.status,
      data.error?.message || "OpenAI API request failed."
    );
  }

  const text = data.choices?.[0]?.message?.content;
  if (!text) {
    throw new HttpError(502, "OpenAI returned an empty response.");
  }

  return {
    provider: "openai",
    model: env.openaiModel,
    drafts: parseDraftsJson(text),
  };
}

export async function generatePostDrafts(input) {
  const topic = typeof input?.topic === "string" ? input.topic.trim() : "";
  const context = typeof input?.context === "string" ? input.context.trim() : "";
  const tone = VALID_TONES.has(input?.tone) ? input.tone : "sharp";
  const format = VALID_FORMATS.has(input?.format) ? input.format : "single";
  const includeHashtags = Boolean(input?.includeHashtags);

  if (!topic || topic.length < 3) {
    throw new HttpError(400, "Enter a topic or brief (at least 3 characters) to generate drafts.");
  }
  if (topic.length > 500) {
    throw new HttpError(400, "Topic must be 500 characters or fewer.");
  }
  if (context.length > 800) {
    throw new HttpError(400, "Additional context must be 800 characters or fewer.");
  }

  const provider = getConfiguredAiProvider();
  if (!provider) {
    throw new HttpError(
      503,
      "AI post generation is not configured on the server. Add GEMINI_API_KEY or OPENAI_API_KEY to .env."
    );
  }

  const prompt = buildPrompt({ topic, tone, format, context, includeHashtags });

  try {
    if (provider === "gemini") {
      return await generateWithGemini(prompt);
    }
    return await generateWithOpenAI(prompt);
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(502, error.message || "Failed to parse AI drafts.");
  }
}
