import { CHATBOT_SYSTEM_PROMPT } from "@/lib/chatbot-prompt";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b";
/** Tried in order when the configured model is unavailable to the account. */
const FALLBACK_MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b", "llama-3.3-70b-versatile"];

export function getGroqConfig() {
  const rawKey = (process.env.GROQ_API_KEY || "").trim();
  const rawModel = (process.env.GROQ_MODEL || "").trim();

  const isPlaceholderKey =
    !rawKey ||
    rawKey === "your_groq_api_key_here" ||
    rawKey.startsWith("your_") ||
    rawKey === "gsk_placeholder";

  const model =
    !rawModel || rawModel === "your_groq_model_here"
      ? DEFAULT_GROQ_MODEL
      : rawModel;

  return {
    apiKey: isPlaceholderKey ? "" : rawKey,
    model,
  };
}

class GroqHttpError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
  ) {
    super(message);
  }
}

async function callGroq(apiKey: string, model: string, history: ChatMessage[]): Promise<string> {
  const payload: Record<string, unknown> = {
    model,
    messages: [{ role: "system", content: CHATBOT_SYSTEM_PROMPT }, ...history],
    temperature: 0.35,
    max_tokens: 1024,
  };
  if (model.startsWith("openai/gpt-oss")) payload.reasoning_effort = "low";

  const response = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  if (!response.ok) {
    let message = `Groq API request failed with status ${response.status}.`;
    let code: string | undefined;
    try {
      const errJson = await response.json();
      if (errJson?.error?.message) message = errJson.error.message;
      code = errJson?.error?.code;
    } catch {
      // Ignore JSON parse failure
    }
    throw new GroqHttpError(message, response.status, code);
  }

  const data = await response.json();
  const reply = data?.choices?.[0]?.message?.content;
  if (!reply || typeof reply !== "string") {
    throw new Error("Received an empty response from the AI model.");
  }
  // Strip any leaked reasoning blocks from models that emit them inline
  return reply
    .replace(/<think>[\s\S]*?<\/think>/g, "")
    .replace(/[\u2010\u2011\u2012]/g, "-")
    .replace(/[\u00a0\u202f\u2009]/g, " ")
    .trim();
}

export async function generateGroqChatCompletion(messages: ChatMessage[]): Promise<string> {
  const { apiKey, model } = getGroqConfig();

  if (!apiKey) {
    throw new Error(
      "GROQ_API_KEY is not configured yet. Please add your valid Groq API key to .env.local and restart the server.",
    );
  }

  const history = messages
    .slice(-12)
    .map((m) => ({
      role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
      content: String(m.content || "").trim().slice(0, 2000),
    }))
    .filter((m) => m.content.length > 0);

  const candidates = [model, ...FALLBACK_MODELS.filter((m) => m !== model)];
  let lastError: unknown;

  for (const candidate of candidates) {
    try {
      return await callGroq(apiKey, candidate, history);
    } catch (err) {
      lastError = err;
      const unavailable =
        err instanceof GroqHttpError && (err.code === "model_not_found" || err.status === 404);
      if (!unavailable) break;
    }
  }

  if (lastError instanceof GroqHttpError && lastError.status === 401) {
    throw new Error("The Groq API key was rejected. Please check GROQ_API_KEY in .env.local.");
  }
  if (lastError instanceof GroqHttpError && lastError.status === 429) {
    throw new Error("Rate limit reached. Please wait a moment and try again.");
  }
  throw lastError instanceof Error ? lastError : new Error("Unable to generate a response right now.");
}
