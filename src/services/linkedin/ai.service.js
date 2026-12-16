import { env } from "../../config/env.js";
import { HttpError } from "../../utils/errors.js";

const TONES = new Set(["professional", "conversational", "thought_leadership", "technical", "storytelling", "educational"]);
const FORMATS = new Set(["standard", "story", "how_to", "opinion", "announcement", "lessons_learned"]);

function getProvider() {
  if (env.aiProvider === "gemini" && env.geminiApiKey) return "gemini";
  if (env.aiProvider === "openai" && env.openaiApiKey) return "openai";
  if (env.aiProvider === "auto") return env.geminiApiKey ? "gemini" : env.openaiApiKey ? "openai" : null;
  return null;
}

function buildLinkedInPrompt({ topic, tone, format, context, includeHashtags }) {
  return [
    "You are a senior LinkedIn content strategist and professional ghostwriter.",
    "The target platform is LinkedIn, not X, Twitter, Instagram, or a generic social network.",
    "Create exactly 3 meaningfully different LinkedIn post drafts for a real professional audience.",
    "Write with a clear point of view, useful substance, credible specifics, and a natural human voice.",
    "Use a strong first 1-2 lines that earn the 'see more' click. Then develop one coherent idea with short readable paragraphs.",
    "Avoid engagement bait, fake personal anecdotes, fabricated metrics, empty motivational language, corporate jargon, and generic AI-sounding openings.",
    "Do not force a question or call to action. Do not invent facts, achievements, quotes, or personal experience absent from the brief.",
    "Keep each draft comfortably readable (normally 700-1,300 characters unless the brief calls for shorter). Use line breaks deliberately.",
    "Use emojis sparingly and only if they fit the tone.",
    includeHashtags ? "Finish with 3-5 highly relevant LinkedIn hashtags, on a separate final line." : "Do not add hashtags.",
    "Each draft should have a distinct angle, not merely paraphrase the others.",
    "Return ONLY valid JSON: {\"drafts\":[{\"angle\":\"short description\",\"text\":\"full post\"}]}",
    `Platform: LinkedIn`, `Topic: ${topic}`, `Tone: ${tone}`, `Format: ${format}`,
    context ? `Additional context: ${context}` : "",
  ].filter(Boolean).join("\n");
}

function parseDrafts(raw) {
  const cleaned = raw.trim().replace(/^\`\`\`json\s*/i, "").replace(/^\`\`\`\s*/i, "").replace(/\`\`\`$/i, "").trim();
  const parsed = JSON.parse(cleaned);
  if (!Array.isArray(parsed?.drafts) || !parsed.drafts.length) throw new Error("AI response did not include drafts.");
  return parsed.drafts.slice(0, 3).map((draft, index) => ({
    angle: typeof draft.angle === "string" ? draft.angle.trim() : `Draft ${index + 1}`,
    text: typeof draft.text === "string" ? draft.text.trim() : "",
  })).filter((draft) => draft.text);
}

async function generate(prompt, provider) {
  if (provider === "gemini") {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.geminiModel)}:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`;
    const response = await fetch(url, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.75, responseMimeType: "application/json" } }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new HttpError(response.status >= 500 ? 502 : response.status, data.error?.message || "Gemini request failed.");
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) throw new HttpError(502, "Gemini returned an empty response.");
    return { provider, model: env.geminiModel, drafts: parseDrafts(raw) };
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.openaiApiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: env.openaiModel, temperature: 0.75, response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "You are an expert LinkedIn content strategist. Write platform-native LinkedIn posts, never X-style micro-posts." },
        { role: "user", content: prompt },
      ],
    }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new HttpError(response.status >= 500 ? 502 : response.status, data.error?.message || "OpenAI request failed.");
  const raw = data.choices?.[0]?.message?.content;
  if (!raw) throw new HttpError(502, "OpenAI returned an empty response.");
  return { provider, model: env.openaiModel, drafts: parseDrafts(raw) };
}

export async function generateLinkedInDrafts(input = {}) {
  const topic = typeof input.topic === "string" ? input.topic.trim() : "";
  const context = typeof input.context === "string" ? input.context.trim() : "";
  const tone = TONES.has(input.tone) ? input.tone : "professional";
  const format = FORMATS.has(input.format) ? input.format : "standard";
  if (topic.length < 3 || topic.length > 800) throw new HttpError(400, "Topic must be between 3 and 800 characters.");
  if (context.length > 2000) throw new HttpError(400, "Context must be 2,000 characters or fewer.");
  const provider = getProvider();
  if (!provider) throw new HttpError(503, "AI generation is not configured. Add GEMINI_API_KEY or OPENAI_API_KEY.");
  try {
    return await generate(buildLinkedInPrompt({ topic, tone, format, context, includeHashtags: Boolean(input.includeHashtags) }), provider);
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(502, error.message || "Failed to generate LinkedIn drafts.");
  }
}
